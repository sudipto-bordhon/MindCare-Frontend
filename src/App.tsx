import React, { useState, useEffect, useLayoutEffect } from 'react';
import { io } from 'socket.io-client';
import { 
  User, 
  Language, 
  Theme, 
  ConsentSettings, 
  CheckIn, 
  JournalEntry, 
  ScreeningAttempt 
} from './types';
import { DEFAULT_CONSENT } from './data/initialData';
import { translations } from './data/translations';
import { apiUrl } from './utils/api';
import { getDhakaCheckInDate } from './utils/checkInDate';
import {
  applySiteTheme,
  normalizeSiteTheme,
  readCachedSiteTheme,
  SiteTheme,
} from './utils/siteTheme';

// Components
import { Navbar } from './components/Navbar';
import { CrisisModal } from './components/CrisisModal';
import { AuthModal } from './components/AuthModal';
import { ProtectedFeatureCard } from './components/ProtectedFeatureCard';

// Views
import { LandingView } from './features/landing/LandingView';
import { DashboardView } from './features/dashboard/DashboardView';
import { MindStatusAssessmentView } from './features/assessment/MindStatusAssessmentView';
import { ScreeningToolsView } from './features/assessment/ScreeningToolsView';
import { AIAssistantView } from './features/ai-assistant/AIAssistantView';
import { StressAnalysisView } from './features/stress-analysis/StressAnalysisView';
import { JournalView } from './features/journal/JournalView';
import { MindCareActivitiesView } from './features/activities/MindCareActivitiesView';
import { WellnessProgressReportView } from './features/wellness/WellnessProgressReportView';
import { ProfessionalDirectoryView } from './features/professionals/ProfessionalDirectoryView';
import { SettingsView } from './features/settings/SettingsView';
import { AdminPanelView } from './features/admin/AdminPanelView';
import { EducationView } from './features/education/EducationView';
import { AboutView } from './features/about/AboutView';
import { SupportChatWidget } from './features/support/SupportChatWidget';

import { Heart, ShieldCheck, PhoneCall, Globe } from 'lucide-react';

export default function App() {
  // App state with defensive local persistence
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('mindcare_user');
      const user = saved ? JSON.parse(saved) as User : null;
      return user?.userToken ? user : null;
    } catch {
      return null;
    }
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      return (localStorage.getItem('mindcare_lang') as Language) || 'bn';
    } catch {
      return 'bn';
    }
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return (localStorage.getItem('mindcare_theme') as Theme) || 'light';
    } catch {
      return 'light';
    }
  });
  const [siteTheme, setSiteTheme] = useState<SiteTheme>(readCachedSiteTheme);

  const [currentTab, setCurrentTab] = useState<string>(() => {
    try {
      const savedUser = localStorage.getItem('mindcare_user');
      const savedTab = localStorage.getItem('mindcare_current_tab');
      if (!savedUser) {
        return savedTab === 'professionals' || savedTab === 'about' ? savedTab : 'home';
      }

      const validTabs = [
        'home',
        'dashboard',
        'assessment',
        'screenings',
        'ai-assistant',
        'stress-analysis',
        'journal',
        'activities',
        'education',
        'reports',
        'professionals',
        'settings',
        'admin',
        'about',
      ];
      return savedTab && validTabs.includes(savedTab) ? savedTab : 'dashboard';
    } catch {
      return 'home';
    }
  });
  const [consent, setConsent] = useState<ConsentSettings>(() => {
    try {
      const savedUser = localStorage.getItem('mindcare_user');
      const userId = savedUser ? (JSON.parse(savedUser) as User)?.id : null;
      const saved = (userId ? localStorage.getItem(`mindcare_consent_${userId}`) : null)
        || localStorage.getItem('mindcare_consent');
      return saved ? JSON.parse(saved) : DEFAULT_CONSENT;
    } catch {
      return DEFAULT_CONSENT;
    }
  });

  // Calculate streak based strictly on real consecutive check-in dates
  const calculateStreak = (entries: CheckIn[]): number => {
    if (!entries || entries.length === 0) return 0;
    const uniqueDates = Array.from(new Set(entries.map(c => c.date))).sort().reverse();
    if (uniqueDates.length === 0) return 0;

    const today = getDhakaCheckInDate();
    const yesterdayDate = new Date(`${today}T00:00:00.000Z`);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);

    // Streak is only active if the latest check-in is today or yesterday
    if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
      return 0;
    }

    let streak = 1;
    let currDate = new Date(uniqueDates[0]);

    for (let i = 1; i < uniqueDates.length; i++) {
      const prevDate = new Date(uniqueDates[i]);
      const diffTime = currDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
      if (diffDays === 1) {
        streak++;
        currDate = prevDate;
      } else {
        break;
      }
    }
    return streak;
  };

  // State initialized clean (empty array for logged in users until they check in or create entries)
  const [checkIns, setCheckIns] = useState<CheckIn[]>(() => {
    try {
      const savedUserStr = localStorage.getItem('mindcare_user');
      const uId = savedUserStr ? JSON.parse(savedUserStr)?.id : null;
      if (uId) {
        const saved = localStorage.getItem(`mindcare_checkins_${uId}`);
        return saved ? JSON.parse(saved) : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    try {
      const savedUserStr = localStorage.getItem('mindcare_user');
      const uId = savedUserStr ? JSON.parse(savedUserStr)?.id : null;
      if (uId) {
        const saved = localStorage.getItem(`mindcare_journal_${uId}`);
        return saved ? JSON.parse(saved) : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const [screenings, setScreenings] = useState<ScreeningAttempt[]>(() => {
    try {
      const savedUserStr = localStorage.getItem('mindcare_user');
      const uId = savedUserStr ? JSON.parse(savedUserStr)?.id : null;
      if (uId) {
        const saved = localStorage.getItem(`mindcare_screenings_${uId}`);
        return saved ? JSON.parse(saved) : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(() => {
    try {
      const saved = localStorage.getItem('mindcare_user');
      return Boolean(saved && !(JSON.parse(saved) as User)?.userToken);
    } catch {
      return false;
    }
  });
  const [dataLoadedUserId, setDataLoadedUserId] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [supportUnreadCount, setSupportUnreadCount] = useState(0);
  const [supportRealtimeVersion, setSupportRealtimeVersion] = useState(0);
  const [supportChatOpen, setSupportChatOpen] = useState(false);

  useEffect(() => {
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
    const token = isAdmin ? currentUser?.adminToken : currentUser?.userToken;
    if (!token) {
      setSupportUnreadCount(0);
      return;
    }

    let active = true;
    let requestInProgress = false;
    let refreshRequested = false;
    const controller = new AbortController();
    const loadUnreadCount = async () => {
      if (requestInProgress) {
        refreshRequested = true;
        return;
      }
      requestInProgress = true;
      try {
        do {
          refreshRequested = false;
          const response = await fetch(
            isAdmin
              ? apiUrl('/api/support-chat/admin/unread-count?poll=1')
              : apiUrl('/api/support-chat/messages'),
            {
              headers: isAdmin
                ? { 'x-admin-token': token }
                : { 'x-user-token': token },
              signal: controller.signal,
            }
          );
          const data = await response.json() as { error?: string; unreadCount?: number };
          if (!response.ok) throw new Error(data.error || 'Unread support messages could not be loaded.');
          if (active) setSupportUnreadCount(data.unreadCount || 0);
        } while (active && refreshRequested);
      } catch (error) {
        if (active && !(error instanceof Error && error.name === 'AbortError')) {
          console.error('Support unread notification load error:', error);
        }
      } finally {
        requestInProgress = false;
      }
    };

    const socket = io(apiUrl('/'), {
      auth: isAdmin ? { adminToken: token } : { userToken: token },
    });
    const handleSupportMessage = () => {
      setSupportRealtimeVersion(version => version + 1);
      void loadUnreadCount();
    };
    const handleUnreadCount = (data: { unreadCount?: number }) => {
      if (active) setSupportUnreadCount(data.unreadCount || 0);
    };

    socket.on('support:message', handleSupportMessage);
    socket.on('support:unread-count', handleUnreadCount);
    socket.on('connect', () => void loadUnreadCount());
    socket.on('connect_error', error => {
      console.error('Support realtime connection error:', error);
    });

    void loadUnreadCount();
    const intervalId = window.setInterval(() => void loadUnreadCount(), 30000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(intervalId);
      socket.disconnect();
    };
  }, [currentUser?.adminToken, currentUser?.role, currentUser?.userToken]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [currentTab]);

  // Sync theme
  useEffect(() => {
    localStorage.setItem('mindcare_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    applySiteTheme(siteTheme, theme === 'dark');
    try {
      localStorage.setItem('mindcare_site_theme', JSON.stringify(siteTheme));
    } catch (error) {
      console.warn('Unable to cache the site color theme in this browser:', error);
    }
  }, [siteTheme, theme]);

  useEffect(() => {
    const controller = new AbortController();
    const loadSiteTheme = async () => {
      try {
        const response = await fetch(apiUrl('/api/site-theme'), {
          signal: controller.signal,
        });
        const data = await response.json() as { error?: string; theme?: unknown };
        if (!response.ok) throw new Error(data.error || 'Unable to load site theme.');
        const savedTheme = normalizeSiteTheme(data.theme);
        if (!savedTheme) throw new Error('The saved site theme response is invalid.');
        setSiteTheme(savedTheme);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        console.warn('Unable to load the saved site theme; using the last cached theme:', error);
      }
    };

    void loadSiteTheme();
    return () => controller.abort();
  }, []);

  // Sync language
  useEffect(() => {
    localStorage.setItem('mindcare_lang', language);
    if (language === 'bn') {
      document.body.classList.add('lang-bn');
    } else {
      document.body.classList.remove('lang-bn');
    }
  }, [language]);

  // Load account-owned records from MongoDB; import legacy browser records once.
  useEffect(() => {
    if (!currentUser?.id || !currentUser.userToken) {
      localStorage.removeItem('mindcare_user');
      setCheckIns([]);
      setJournalEntries([]);
      setScreenings([]);
      setDataLoadedUserId(null);
      return;
    }

    let active = true;
    const userId = currentUser.id;
    const userToken = currentUser.userToken;
    setDataLoadedUserId(null);
    localStorage.setItem('mindcare_user', JSON.stringify(currentUser));

    const readLocalRecords = <T,>(key: string): T[] => {
      try {
        const value = localStorage.getItem(`mindcare_${key}_${userId}`);
        const parsed = value ? JSON.parse(value) : [];
        return Array.isArray(parsed) ? parsed as T[] : [];
      } catch {
        return [];
      }
    };

    const loadData = async () => {
      try {
        const headers = { 'x-user-token': userToken };
        const loadResponse = await fetch(apiUrl('/api/user-data'), { headers });
        if (loadResponse.status === 401) {
          setCurrentUser(null);
          setIsAuthModalOpen(true);
          return;
        }
        const data = await loadResponse.json() as {
          error?: string;
          checkIns?: CheckIn[];
          screenings?: ScreeningAttempt[];
          journalEntries?: JournalEntry[];
          preferences?: {
            name?: string;
            email?: string;
            phone?: string;
            ageBand?: User['ageBand'];
            preferredLanguage?: Language;
            theme?: Theme;
            settingsUpdatedAt?: string;
            consent?: Partial<ConsentSettings>;
            moodOptions?: string[];
          };
        };
        if (!loadResponse.ok) throw new Error(data.error || 'Unable to load account records.');

        let loaded = {
          checkIns: data.checkIns || [],
          screenings: data.screenings || [],
          journalEntries: data.journalEntries || []
        };
        const legacy = {
          checkIns: readLocalRecords<CheckIn>(`checkins`),
          screenings: readLocalRecords<ScreeningAttempt>('screenings'),
          journalEntries: readLocalRecords<JournalEntry>('journal')
        };

        const migrationKey = `mindcare_data_migrated_${userId}`;
        if (
          localStorage.getItem(migrationKey) !== 'true'
          && (legacy.checkIns.length > 0 || legacy.screenings.length > 0 || legacy.journalEntries.length > 0)
        ) {
          const migrateResponse = await fetch(apiUrl('/api/user-data/migrate-local'), {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(legacy)
          });
          if (!migrateResponse.ok && migrateResponse.status !== 409) {
            const migrationError = await migrateResponse.json() as { error?: string };
            throw new Error(migrationError.error || 'Unable to move existing records to the database.');
          }
          const refreshedResponse = await fetch(apiUrl('/api/user-data'), { headers });
          const refreshed = await refreshedResponse.json() as typeof data;
          if (!refreshedResponse.ok) throw new Error(refreshed.error || 'Unable to load migrated records.');
          localStorage.setItem(migrationKey, 'true');
          loaded = {
            checkIns: refreshed.checkIns || [],
            screenings: refreshed.screenings || [],
            journalEntries: refreshed.journalEntries || []
          };
        }

        if (!active) return;
        setCheckIns(loaded.checkIns);
        setScreenings(loaded.screenings);
        setJournalEntries(loaded.journalEntries);
        setDataLoadedUserId(userId);
        setDataError(null);
        if (data.preferences) {
          setCurrentUser(previous => previous?.id === userId
            ? {
              ...previous,
              name: data.preferences?.name || previous.name,
              email: data.preferences?.email || previous.email,
              phone: data.preferences?.phone || '',
              ageBand: data.preferences?.ageBand || previous.ageBand,
              preferredLanguage: data.preferences?.preferredLanguage || previous.preferredLanguage,
              theme: data.preferences?.theme || previous.theme,
              moodOptions: data.preferences?.moodOptions || previous.moodOptions,
              streakDays: calculateStreak(loaded.checkIns),
            }
            : previous);
          if (data.preferences.settingsUpdatedAt) {
            if (data.preferences.preferredLanguage) setLanguage(data.preferences.preferredLanguage);
            if (data.preferences.theme) setTheme(data.preferences.theme);
            if (data.preferences.consent) {
              setConsent(previous => ({
                ...previous,
                ...data.preferences?.consent,
                lastUpdated: data.preferences?.consent?.lastUpdated || previous.lastUpdated,
              }));
            }
          } else {
            const legacyUser = (() => {
              try {
                const saved = localStorage.getItem('mindcare_user');
                return saved ? JSON.parse(saved) as User : null;
              } catch {
                return null;
              }
            })();
            const legacyConsent = (() => {
              try {
                const scopedConsent = localStorage.getItem(`mindcare_consent_${userId}`);
                const saved = scopedConsent
                  || (localStorage.getItem('mindcare_legacy_consent_migrated') === 'true'
                    ? null
                    : localStorage.getItem('mindcare_consent'));
                const parsed = saved ? JSON.parse(saved) as Partial<ConsentSettings> : null;
                return parsed
                  && typeof parsed.aiMemoryConsent === 'boolean'
                  && typeof parsed.analyticsConsent === 'boolean'
                  ? {
                    aiMemoryConsent: parsed.aiMemoryConsent,
                    analyticsConsent: parsed.analyticsConsent,
                    lastUpdated: typeof parsed.lastUpdated === 'string'
                      ? parsed.lastUpdated
                      : new Date().toISOString(),
                  }
                  : null;
              } catch {
                return null;
              }
            })();
            const migratedPreferences = {
              ...(legacyUser?.preferredLanguage === 'bn' || legacyUser?.preferredLanguage === 'en'
                ? { preferredLanguage: legacyUser.preferredLanguage }
                : {}),
              ...(legacyUser?.theme === 'light' || legacyUser?.theme === 'dark'
                ? { theme: legacyUser.theme }
                : {}),
              ...(legacyConsent ? { consent: legacyConsent } : {}),
            };
            if (Object.keys(migratedPreferences).length) {
              const migrationResponse = await fetch(apiUrl('/api/user-data/profile'), {
                method: 'PATCH',
                headers: { ...headers, 'Content-Type': 'application/json' },
                body: JSON.stringify(migratedPreferences),
              });
              const migrationData = await migrationResponse.json() as { error?: string };
              if (!migrationResponse.ok) throw new Error(migrationData.error || 'Unable to save existing account preferences.');
              if (legacyUser?.preferredLanguage === 'bn' || legacyUser?.preferredLanguage === 'en') {
                setLanguage(legacyUser.preferredLanguage);
              }
              if (legacyUser?.theme === 'light' || legacyUser?.theme === 'dark') setTheme(legacyUser.theme);
              if (legacyConsent) setConsent(legacyConsent);
            }
          }
          if (localStorage.getItem('mindcare_legacy_consent_migrated') !== 'true') {
            localStorage.setItem('mindcare_legacy_consent_migrated', 'true');
          }
        }
        const realStreak = calculateStreak(loaded.checkIns);
        setCurrentUser(previous => previous?.id === userId
          ? { ...previous, streakDays: realStreak }
          : previous);
      } catch (error) {
        if (!active) return;
        console.error('Unable to load user records:', error);
        setDataError(error instanceof Error ? error.message : 'Account records could not be loaded.');
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [currentUser?.id, currentUser?.userToken]);

  useEffect(() => {
    if (currentUser?.id) {
      if (dataLoadedUserId === currentUser.id) {
        localStorage.setItem(`mindcare_consent_${currentUser.id}`, JSON.stringify(consent));
      }
      return;
    }
    localStorage.setItem('mindcare_consent', JSON.stringify(consent));
  }, [consent, currentUser?.id, dataLoadedUserId]);

  useEffect(() => {
    if (currentUser?.userToken) {
      localStorage.setItem('mindcare_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('mindcare_current_tab', currentTab);
  }, [currentTab]);

  // Persist data under user-specific storage keys
  useEffect(() => {
    if (currentUser?.id && dataLoadedUserId === currentUser.id) {
      localStorage.setItem(`mindcare_checkins_${currentUser.id}`, JSON.stringify(checkIns));
    }
  }, [checkIns, currentUser?.id, dataLoadedUserId]);

  useEffect(() => {
    if (currentUser?.id && dataLoadedUserId === currentUser.id) {
      localStorage.setItem(`mindcare_journal_${currentUser.id}`, JSON.stringify(journalEntries));
    }
  }, [journalEntries, currentUser?.id, dataLoadedUserId]);

  useEffect(() => {
    if (currentUser?.id && dataLoadedUserId === currentUser.id) {
      localStorage.setItem(`mindcare_screenings_${currentUser.id}`, JSON.stringify(screenings));
    }
  }, [screenings, currentUser?.id, dataLoadedUserId]);

  // Toggle helpers
  const handleToggleLanguage = () => {
    const updated: Language = language === 'bn' ? 'en' : 'bn';
    const savePreference = async () => {
      if (currentUser?.userToken) {
        try {
          const response = await fetch(apiUrl('/api/user-data/profile'), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'x-user-token': currentUser.userToken },
            body: JSON.stringify({ preferredLanguage: updated }),
          });
          const data = await response.json() as { error?: string; user?: Partial<User> };
          if (!response.ok) throw new Error(data.error || 'Language preference could not be saved.');
          const updatedUser = { ...currentUser, ...data.user, preferredLanguage: updated };
          setCurrentUser(updatedUser);
          localStorage.setItem('mindcare_user', JSON.stringify(updatedUser));
          setDataError(null);
        } catch (error) {
          setDataError(error instanceof Error ? error.message : 'Language preference could not be saved.');
          return;
        }
      }
      setLanguage(updated);
    };
    void savePreference();
  };

  const handleToggleTheme = () => {
    const updated: Theme = theme === 'light' ? 'dark' : 'light';
    const savePreference = async () => {
      if (currentUser?.userToken) {
        try {
          const response = await fetch(apiUrl('/api/user-data/profile'), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'x-user-token': currentUser.userToken },
            body: JSON.stringify({ theme: updated }),
          });
          const data = await response.json() as { error?: string; user?: Partial<User> };
          if (!response.ok) throw new Error(data.error || 'Theme preference could not be saved.');
          const updatedUser = { ...currentUser, ...data.user, theme: updated };
          setCurrentUser(updatedUser);
          localStorage.setItem('mindcare_user', JSON.stringify(updatedUser));
          setDataError(null);
        } catch (error) {
          setDataError(error instanceof Error ? error.message : 'Theme preference could not be saved.');
          return;
        }
      }
      setTheme(updated);
    };
    void savePreference();
  };

  const handleLoginSuccess = (user: User) => {
    setDataError(null);
    try {
      const savedConsent = localStorage.getItem(`mindcare_consent_${user.id}`);
      setConsent(savedConsent ? JSON.parse(savedConsent) as ConsentSettings : DEFAULT_CONSENT);
    } catch {
      setConsent(DEFAULT_CONSENT);
    }
    setLanguage(user.preferredLanguage);
    setTheme(user.theme);
    setDataLoadedUserId(null);
    const uId = user.id;
    let userChk: CheckIn[] = [];
    try {
      const savedChk = localStorage.getItem(`mindcare_checkins_${uId}`);
      userChk = savedChk ? JSON.parse(savedChk) : [];
    } catch {
      userChk = [];
    }
    const realStreak = calculateStreak(userChk);
    const updatedUser = { ...user, streakDays: realStreak };

    setCurrentUser(updatedUser);
    setCheckIns(userChk);
    try {
      const savedJrn = localStorage.getItem(`mindcare_journal_${uId}`);
      setJournalEntries(savedJrn ? JSON.parse(savedJrn) : []);
      const savedScr = localStorage.getItem(`mindcare_screenings_${uId}`);
      setScreenings(savedScr ? JSON.parse(savedScr) : []);
    } catch {
      setJournalEntries([]);
      setScreenings([]);
    }

    const isAdmin = user.role === 'admin' || user.role === 'super_admin';
    const destination = currentTab === 'home' || (currentTab === 'admin' && !isAdmin)
      ? (isAdmin ? 'admin' : 'dashboard')
      : currentTab;
    setCurrentTab(destination);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setConsent(DEFAULT_CONSENT);
    setDataLoadedUserId(null);
    setDataError(null);
    setCheckIns([]);
    setJournalEntries([]);
    setScreenings([]);
    setCurrentTab('home');
  };

  // Check-in save handler - updates streak dynamically based on real dates
  const handleSaveCheckIn = async (newChk: Omit<CheckIn, 'id'>) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in to save a check-in.');
    }
    const response = await fetch(apiUrl('/api/user-data/check-ins'), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-token': currentUser.userToken || ''
      },
      body: JSON.stringify(newChk)
    });
    const data = await response.json() as { error?: string; checkIn?: CheckIn };
    if (!response.ok || !data.checkIn) {
      throw new Error(data.error || 'Check-in could not be saved.');
    }
    const savedCheckIn = data.checkIn;
    const updated = checkIns.some(checkIn => checkIn.id === savedCheckIn.id)
      ? checkIns.map(checkIn => checkIn.id === savedCheckIn.id ? savedCheckIn : checkIn)
      : [...checkIns, savedCheckIn];
    setCheckIns(updated);
    const updatedUser = { ...currentUser, streakDays: calculateStreak(updated) };
    setCurrentUser(updatedUser);
    localStorage.setItem('mindcare_user', JSON.stringify(updatedUser));
  };

  // Journal handlers
  const handleSaveJournalEntry = async (
    newEntry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<JournalEntry> => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in to save a journal entry.');
    }
    if (journalEntries.length >= 2000) throw new Error('The journal entry limit has been reached.');
    const response = await fetch(apiUrl('/api/user-data/journal'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-token': currentUser.userToken || ''
      },
      body: JSON.stringify(newEntry)
    });
    const data = await response.json() as { error?: string; entry?: JournalEntry };
    if (!response.ok || !data.entry) {
      throw new Error(data.error || 'Journal entry could not be saved.');
    }
    const created = data.entry;
    setJournalEntries(prev => [created, ...prev]);
    return created;
  };

  const handleDeleteJournalEntry = async (id: string) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const response = await fetch(apiUrl(`/api/user-data/journal/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      headers: { 'x-user-token': currentUser.userToken || '' }
    });
    const data = await response.json() as { error?: string };
    if (!response.ok) throw new Error(data.error || 'Journal entry could not be deleted.');
    setJournalEntries(prev => prev.filter(j => j.id !== id));
  };

  const handleUpdateJournalEntry = async (updated: JournalEntry): Promise<JournalEntry> => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in to update a journal entry.');
    }
    const response = await fetch(apiUrl(`/api/user-data/journal/${encodeURIComponent(updated.id)}`), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-token': currentUser.userToken || ''
      },
      body: JSON.stringify(updated)
    });
    const data = await response.json() as { error?: string; entry?: JournalEntry };
    const savedEntry = data.entry;
    if (!response.ok || !savedEntry) throw new Error(data.error || 'Journal entry could not be updated.');
    setJournalEntries(prev => prev.map(entry => entry.id === updated.id ? savedEntry : entry));
    return savedEntry;
  };

  // Screening handler
  const handleSaveScreening = async (attempt: ScreeningAttempt): Promise<ScreeningAttempt> => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in to save a screening result.');
    }
    const response = await fetch(apiUrl('/api/user-data/screenings'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-token': currentUser.userToken || ''
      },
      body: JSON.stringify(attempt)
    });
    const data = await response.json() as { error?: string; screening?: ScreeningAttempt };
    const savedScreening = data.screening;
    if (!response.ok || !savedScreening) {
      throw new Error(data.error || 'Screening result could not be saved.');
    }
    setScreenings(previous => [savedScreening, ...previous]);
    return savedScreening;
  };

  // Consent update
  const handleUpdateConsent = async (updated: Partial<ConsentSettings>) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      const response = await fetch(apiUrl('/api/user-data/profile'), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-user-token': currentUser.userToken || '' },
        body: JSON.stringify({ consent: updated }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Consent preferences could not be saved.');
      setConsent(previous => ({ ...previous, ...updated, lastUpdated: new Date().toISOString() }));
      setDataError(null);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Consent preferences could not be saved.');
    }
  };

  // User profile update
  const handleUpdateUser = async (updatedUser: Partial<User>) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in before changing profile settings.');
    }
    try {
      const response = await fetch(apiUrl('/api/user-data/profile'), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-user-token': currentUser.userToken || '' },
        body: JSON.stringify(updatedUser),
      });
      const data = await response.json() as { error?: string; user?: Partial<User> };
      if (!response.ok) throw new Error(data.error || 'Profile settings could not be saved.');
      const updated = { ...currentUser, ...data.user, ...updatedUser };
      setCurrentUser(updated);
      localStorage.setItem('mindcare_user', JSON.stringify(updated));
      setDataError(null);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Profile settings could not be saved.');
      throw error;
    }
  };

  // Delete account and all account-owned database records.
  const handleDeleteAccount = async (password: string) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Please sign in before deleting the account.');
    }
    const response = await fetch(apiUrl('/api/user-data/account'), {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-token': currentUser.userToken || '' },
      body: JSON.stringify({ password }),
    });
    const data = await response.json() as { error?: string };
    if (!response.ok) throw new Error(data.error || 'Account data could not be deleted.');
    [
      'mindcare_user',
      `mindcare_chat_${currentUser.id}`,
      `mindcare_chat_sessions_${currentUser.id}`,
      `mindcare_checkins_${currentUser.id}`,
      `mindcare_journal_${currentUser.id}`,
      `mindcare_screenings_${currentUser.id}`,
      `mindcare_moods_${currentUser.id}`,
      `mindcare_consent_${currentUser.id}`,
      `mindcare_data_migrated_${currentUser.id}`,
    ].forEach(key => localStorage.removeItem(key));
    setCurrentUser(null);
    setDataLoadedUserId(null);
    setDataError(null);
    setCheckIns([]);
    setJournalEntries([]);
    setScreenings([]);
    setCurrentTab('home');
  };

  // Export full archive
  const handleExportAllData = async () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    let chatSessions: unknown[] = [];
    let accountPreferences: unknown = null;
    try {
      const headers = { 'x-user-token': currentUser.userToken || '' };
      const [chatResponse, profileResponse] = await Promise.all([
        fetch(apiUrl('/api/user-data/chat-sessions'), { headers }),
        fetch(apiUrl('/api/user-data/profile'), { headers }),
      ]);
      const chatData = await chatResponse.json() as { error?: string; sessions?: unknown[] };
      const profileData = await profileResponse.json() as { error?: string; preferences?: unknown };
      if (!chatResponse.ok) throw new Error(chatData.error || 'Private chat history could not be exported.');
      if (!profileResponse.ok) throw new Error(profileData.error || 'Account preferences could not be exported.');
      chatSessions = chatData.sessions || [];
      accountPreferences = profileData.preferences || null;
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Private chat history could not be exported.');
      return;
    }
    const fullBackup = {
      user: currentUser,
      accountPreferences,
      consent,
      checkIns,
      journalEntries,
      screenings,
      chatSessions,
      exportDate: new Date().toISOString(),
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `mindcare-complete-backup-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const t = translations[language];
  const isBn = language === 'bn';

  return (
    <div className="min-h-screen bg-[var(--mc-page-bg)] dark:bg-[var(--mc-page-bg-dark)] text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        currentUser={currentUser}
        supportUnreadCount={supportUnreadCount}
        onOpenSupportChat={() => setSupportChatOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenCrisis={() => setIsCrisisModalOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {dataError && currentUser && (
          <div role="alert" className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {isBn
              ? `ডাটাবেস থেকে আপনার তথ্য লোড করা যায়নি: ${dataError}`
              : `Your records could not be loaded from the database: ${dataError}`}
          </div>
        )}
        {!currentUser && currentTab !== 'home' && currentTab !== 'professionals' && currentTab !== 'about' && currentTab !== 'admin' && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-emerald-900 dark:text-emerald-200">
              {isBn
                ? 'আপনি গেস্ট হিসেবে ব্রাউজ করছেন। ব্যক্তিগত তথ্য সংরক্ষণ করতে লগইন করুন।'
                : 'You are browsing as a guest. Sign in to save personal data.'}
            </p>
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
            >
              {isBn ? 'লগইন / সাইন আপ' : 'Sign in / Sign up'}
            </button>
          </div>
        )}
        {/* Public Route: Home */}
        {currentTab === 'home' && (
          <LandingView
            currentUser={currentUser}
            language={language}
            supportUnreadCount={supportUnreadCount}
            onSupportUnreadCountChange={setSupportUnreadCount}
            supportRealtimeVersion={supportRealtimeVersion}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onGetStarted={() => {
              if (currentUser) {
                setCurrentTab('dashboard');
              } else {
                setIsAuthModalOpen(true);
              }
            }}
            onExploreFeature={(tab) => {
              setCurrentTab(tab);
            }}
            onOpenCrisis={() => setIsCrisisModalOpen(true)}
          />
        )}

        {/* Public Route: Professionals & Helplines */}
        {currentTab === 'professionals' && (
          <ProfessionalDirectoryView
            language={language}
            onOpenCrisis={() => setIsCrisisModalOpen(true)}
          />
        )}

        {currentTab === 'about' && <AboutView language={language} />}

        {/* Only the administrative console requires authentication just to view it. */}
        {!currentUser && currentTab === 'admin' && (
          <ProtectedFeatureCard
            featureName={isBn ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Administrative Console'}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            language={language}
          />
        )}

        {/* Wellness views are readable without an account; submit actions require sign-in. */}
        {currentTab === 'dashboard' && (
          <DashboardView
            currentUser={currentUser}
            checkIns={checkIns}
            screenings={screenings}
            onNavigate={setCurrentTab}
            onRefreshScreenings={() => setCurrentTab('screenings')}
            language={language}
          />
        )}

        {currentTab === 'assessment' && (
          <MindStatusAssessmentView
            checkIns={checkIns}
            onSaveCheckIn={handleSaveCheckIn}
            language={language}
            userId={currentUser?.id || 'guest'}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'screenings' && (
          <ScreeningToolsView
            screenings={screenings}
            currentUser={currentUser}
            onSaveScreening={handleSaveScreening}
            onOpenCrisis={() => setIsCrisisModalOpen(true)}
            language={language}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'ai-assistant' && (
          <AIAssistantView
            key={currentUser?.id || 'guest'}
            currentUser={currentUser}
            consent={consent}
            onUpdateConsent={handleUpdateConsent}
            language={language}
            onOpenCrisis={() => setIsCrisisModalOpen(true)}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'stress-analysis' && (
          <StressAnalysisView
            checkIns={checkIns}
            screenings={screenings}
            language={language}
            onNavigate={setCurrentTab}
            onOpenCrisis={() => setIsCrisisModalOpen(true)}
          />
        )}

        {currentTab === 'journal' && (
          <JournalView
            entries={journalEntries}
            currentUser={currentUser}
            onSaveEntry={handleSaveJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
            onUpdateEntry={handleUpdateJournalEntry}
            language={language}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentTab === 'activities' && (
          <MindCareActivitiesView
            language={language}
          />
        )}

        {currentTab === 'education' && (
          <EducationView
            language={language}
          />
        )}

        {currentTab === 'reports' && (
          <WellnessProgressReportView
            checkIns={checkIns}
            screenings={screenings}
            currentUser={currentUser}
            language={language}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            currentUser={currentUser}
            consent={consent}
            onUpdateConsent={handleUpdateConsent}
            onUpdateUser={handleUpdateUser}
            onDeleteAccount={handleDeleteAccount}
            onExportAllData={handleExportAllData}
            language={language}
            onRequireAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentUser && (currentUser.role === 'admin' || currentUser.role === 'super_admin') && currentTab === 'admin' && (
          <AdminPanelView
            currentUser={currentUser}
            language={language}
            supportRealtimeVersion={supportRealtimeVersion}
            supportUnreadCount={supportUnreadCount}
            onSupportUnreadCountChange={setSupportUnreadCount}
            siteTheme={siteTheme}
            onSiteThemeApplied={setSiteTheme}
          />
        )}
      </main>

      {/* Footer (Master prompt Section 20) */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                <Heart className="w-4 h-4 fill-white/20" />
              </div>
              <div>
                <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                  MindCare
                </span>
                <span className="text-slate-400 mx-1.5">•</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.subTagline}
                </span>
              </div>
            </div>

            <div className="text-center text-slate-500 max-w-md">
              {isBn 
                ? 'মাইন্ডকেয়ার একটি সুস্থতা ও সেলফ-কেয়ার সহায়তা প্ল্যাটফর্ম, এটি কোনো ডাক্তারি প্রেসক্রিপশন বা ইমার্জেন্সি সার্ভিস নয়।'
                : 'MindCare is an evidence-informed self-care companion. Non-diagnostic wellness support.'}
            </div>

            <div className="flex items-center gap-4 text-slate-500 font-medium">
              <button onClick={() => setCurrentTab('professionals')} className="hover:text-emerald-600">
                {isBn ? 'জরুরি হেল্পলাইন: ১৬১২২' : 'Helpline: 16122'}
              </button>
              <span>•</span>
              <button onClick={() => setCurrentTab('about')} className="hover:text-emerald-600">
                {isBn ? 'আমাদের সম্পর্কে' : 'About'}
              </button>
              <span>•</span>
              <button onClick={() => setCurrentTab('settings')} className="hover:text-emerald-600">
                {t.nav.settings}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <SupportChatWidget
        currentUser={currentUser}
        language={language}
        unreadCount={supportUnreadCount}
        realtimeVersion={supportRealtimeVersion}
        open={supportChatOpen}
        onOpenChange={setSupportChatOpen}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onUnreadCountChange={setSupportUnreadCount}
      />

      {/* Crisis Emergency Modal */}
      <CrisisModal
        isOpen={isCrisisModalOpen}
        onClose={() => setIsCrisisModalOpen(false)}
        language={language}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        language={language}
      />
    </div>
  );
}
