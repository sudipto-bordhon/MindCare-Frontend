import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { 
  Shield, 
  ShieldAlert,
  Users, 
  Activity, 
  Bot, 
  FileText, 
  Lock, 
  CheckCircle, 
  AlertTriangle, 
  Database, 
  Sliders, 
  Clock,
  EyeOff,
  ClipboardCheck,
  Search,
  RefreshCw,
  UserCheck,
  DatabaseZap,
  TrendingUp,
  ShieldCheck,
  MessageSquare,
  LineChart,
  Trash2,
  Eye,
  EyeOff as EyeOffIcon,
  BookOpen,
  Sparkles,
  Plus,
  Stethoscope,
  Building2,
  X,
  ChevronDown,
  Pencil,
  RotateCcw,
  KeyRound,
  Heart,
  Palette
} from 'lucide-react';
import { User, JournalEntry, Language, MentalWellnessKnowledge, WellnessActivity, AmbientSoundscape, CheckIn, ScreeningAttempt, ScreeningInstrument } from '../../types';
import { INITIAL_AMBIENT_SOUNDSCAPES, mergeAmbientSoundscapes, SCREENING_INSTRUMENTS, WELLNESS_ACTIVITIES } from '../../data/initialData';
import { translations } from '../../data/translations';
import { apiUrl } from '../../utils/api';
import type { SiteTheme } from '../../utils/siteTheme';
import { AIKeysPanel } from './AIKeysPanel';
import { AdminSupportPanels } from './AdminSupportPanels';
import { DonationSettingsPanel } from './DonationSettingsPanel';
import { SupportInboxPanel } from './SupportInboxPanel';
import { SiteThemePanel } from './SiteThemePanel';

const AdminWebsiteProjectReport = lazy(() => import('./AdminWebsiteProjectReport')
  .then(module => ({ default: module.AdminWebsiteProjectReport })));
const AdminWebsiteQuickSummary = lazy(() => import('./AdminWebsiteQuickSummary')
  .then(module => ({ default: module.AdminWebsiteQuickSummary })));
const AdminWebsiteFeatures = lazy(() => import('./AdminWebsiteFeatures')
  .then(module => ({ default: module.AdminWebsiteFeatures })));

interface AdminPanelViewProps {
  currentUser: User | null;
  language: Language;
  supportUnreadCount: number;
  supportRealtimeVersion: number;
  onSupportUnreadCountChange: (count: number) => void;
  siteTheme: SiteTheme;
  onSiteThemeApplied: (theme: SiteTheme) => void;
}

const AUDIO_CONTENT_TYPES: Record<string, string> = {
  aac: 'audio/aac',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  oga: 'audio/ogg',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'audio/webm',
};

const DEFAULT_ADMIN_PROMPT = `You are MindCare's wellness chatbot, an empathetic, supportive, and non-judgmental wellness companion.
Clinical boundaries:
1. NOT a doctor or clinician. Never diagnose or prescribe medication.
2. Low-risk evidence-based relaxation guidance only.
3. Prompt escalation to 16122 / 999 on self-harm indicators.`;

interface AdminAuditRecord {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  targetId: string;
  details?: Record<string, unknown>;
  timestamp: string;
}

interface AdminChatUser {
  userId: string;
  name: string;
  email: string;
  sessionCount: number;
  latestUpdatedAt: number;
}

interface AdminChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isCrisis?: boolean;
  source?: string;
}

interface AdminChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: AdminChatMessage[];
}

interface AdminContentResult {
  knowledgeCards?: MentalWellnessKnowledge[];
  activities?: WellnessActivity[];
  screeningInstruments?: ScreeningInstrument[];
  safetyPrompt?: string;
  contentInitialized?: boolean;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  currentUser,
  language,
  supportUnreadCount,
  supportRealtimeVersion,
  onSupportUnreadCountChange,
  siteTheme,
  onSiteThemeApplied,
}) => {
  const t = translations[language];
  const isBn = language === 'bn';

  const [activeTab, setActiveTab] = useState<'metrics' | 'users' | 'journal' | 'stress' | 'chats' | 'support-inbox' | 'knowledge' | 'activities' | 'instruments' | 'audit' | 'about-team' | 'crisis-helplines' | 'ai-keys' | 'donations' | 'website-colors' | 'website-guide' | 'website-summary' | 'website-features'>('metrics');
  const [futureFeatureNotice, setFutureFeatureNotice] = useState<'specialists' | 'clinics' | null>(null);
  const [allJournalEntries, setAllJournalEntries] = useState<JournalEntry[]>([]);
  const [allCheckIns, setAllCheckIns] = useState<CheckIn[]>([]);
  const [allScreenings, setAllScreenings] = useState<ScreeningAttempt[]>([]);
  const [auditEvents, setAuditEvents] = useState<AdminAuditRecord[]>([]);
  const [chatUsers, setChatUsers] = useState<AdminChatUser[]>([]);
  const [chatUsersPage, setChatUsersPage] = useState(1);
  const [chatUsersTotal, setChatUsersTotal] = useState(0);
  const [chatUsersLoading, setChatUsersLoading] = useState(false);
  const [chatHistoryError, setChatHistoryError] = useState<string | null>(null);
  const [selectedChatUser, setSelectedChatUser] = useState<AdminChatUser | null>(null);
  const [chatHistoryUser, setChatHistoryUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [chatSessions, setChatSessions] = useState<AdminChatSession[]>([]);
  const [chatSessionsPage, setChatSessionsPage] = useState(1);
  const [chatSessionsTotal, setChatSessionsTotal] = useState(0);
  const [chatSessionsLoading, setChatSessionsLoading] = useState(false);
  const [selectedDataUser, setSelectedDataUser] = useState<string>('all');
  const [userLoadError, setUserLoadError] = useState<string | null>(null);
  const [activityLoadError, setActivityLoadError] = useState<string | null>(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [adminContentError, setAdminContentError] = useState<string | null>(null);
  const [supportTargetUserId, setSupportTargetUserId] = useState<string | null>(null);
  const [journalContentVisible, setJournalContentVisible] = useState(true);
  const [managedUsers, setManagedUsers] = useState<User[]>([]);
  const [activityItems, setActivityItems] = useState<WellnessActivity[]>(() => {
    try {
      const saved = localStorage.getItem('mindcare_custom_activities');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activityForm, setActivityForm] = useState({
    titleEn: '', titleBn: '', descriptionEn: '', descriptionBn: '', durationMinutes: '5', category: 'mindfulness',
  });
  const [activityTouched, setActivityTouched] = useState({ titleEn: false, descriptionEn: false, durationMinutes: false });
  const [activityPublishing, setActivityPublishing] = useState(false);
  const [activityPublishError, setActivityPublishError] = useState('');
  const [activityPublishSuccess, setActivityPublishSuccess] = useState(false);
  const activityDuration = Number(activityForm.durationMinutes);
  const isActivityFormValid = Boolean(activityForm.titleEn.trim())
    && Boolean(activityForm.descriptionEn.trim())
    && Number.isInteger(activityDuration)
    && activityDuration >= 1;
  const updateActivityField = (field: keyof typeof activityForm, value: string) => {
    setActivityForm(previous => ({ ...previous, [field]: value }));
    setActivityPublishError('');
    setActivityPublishSuccess(false);
  };
  const titleEnError = activityTouched.titleEn && !activityForm.titleEn.trim();
  const descriptionEnError = activityTouched.descriptionEn && !activityForm.descriptionEn.trim();
  const durationMinutesError = activityTouched.durationMinutes
    && (!Number.isInteger(activityDuration) || activityDuration < 1);
  const [ambientSoundscapes, setAmbientSoundscapes] = useState<AmbientSoundscape[]>(() => {
    return INITIAL_AMBIENT_SOUNDSCAPES;
  });
  const [soundscapeForm, setSoundscapeForm] = useState({ titleEn: '', titleBn: '' });
  const [soundscapeFile, setSoundscapeFile] = useState<File | null>(null);
  const [soundscapeFormError, setSoundscapeFormError] = useState<string | null>(null);
  const [soundscapeUploading, setSoundscapeUploading] = useState(false);
  const [editingSoundscapeId, setEditingSoundscapeId] = useState<string | null>(null);
  const [knowledgeCards, setKnowledgeCards] = useState<MentalWellnessKnowledge[]>(() => {
    try {
      const saved = localStorage.getItem('mindcare_wellness_knowledge');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [knowledgeForm, setKnowledgeForm] = useState({
    titleEn: '',
    titleBn: '',
    contentEn: '',
    contentBn: '',
    category: 'Self-care',
  });
  const [knowledgeFormError, setKnowledgeFormError] = useState<string | null>(null);
  const [editingKnowledgeId, setEditingKnowledgeId] = useState<string | null>(null);
  const [instrumentDrafts, setInstrumentDrafts] = useState<ScreeningInstrument[]>(() => {
    try {
      const saved = localStorage.getItem('mindcare_screening_instruments');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length ? parsed : SCREENING_INSTRUMENTS;
    } catch {
      return SCREENING_INSTRUMENTS;
    }
  });
  const [selectedInstrumentId, setSelectedInstrumentId] = useState<ScreeningInstrument['id']>('phq9');

  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-admin-token': currentUser?.adminToken || '',
  };

  const updateAdminContent = useCallback(async (patch: AdminContentResult): Promise<AdminContentResult> => {
    const response = await fetch(apiUrl('/api/admin/content'), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': currentUser?.adminToken || '',
      },
      body: JSON.stringify(patch),
    });
    const data = await response.json() as AdminContentResult & { error?: string };
    if (!response.ok) throw new Error(data.error || 'Admin content could not be saved.');
    return data;
  }, [currentUser?.adminToken]);

  const loadUserActivity = async () => {
    setActivityLoading(true);
    try {
      const response = await fetch(apiUrl('/api/admin/user-activity'), {
        headers: adminHeaders
      });
      const data = await response.json() as {
        error?: string;
        checkIns?: CheckIn[];
        screenings?: ScreeningAttempt[];
        journalEntries?: JournalEntry[];
      };
      if (!response.ok) throw new Error(data.error || 'Unable to load user activity.');
      setAllCheckIns(data.checkIns || []);
      setAllScreenings(data.screenings || []);
      setAllJournalEntries(data.journalEntries || []);
      setActivityLoadError(null);
    } catch (error) {
      setActivityLoadError(error instanceof Error
        ? error.message
        : (isBn ? 'ব্যবহারকারীর ডেটা লোড করা যায়নি।' : 'Unable to load user records.'));
    } finally {
      setActivityLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin' || currentUser?.role === 'super_admin') {
      void loadUserActivity();
    }
  }, [currentUser?.role, currentUser?.adminToken]);

  useEffect(() => {
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') return;

    const loadSoundscapes = async () => {
      try {
        const response = await fetch(apiUrl('/api/admin/soundscapes'), { headers: adminHeaders });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load sound library.');
        const saved = Array.isArray(data.soundscapes) ? data.soundscapes as AmbientSoundscape[] : [];
        setAmbientSoundscapes(mergeAmbientSoundscapes(saved));
        setSoundscapeFormError(null);
      } catch {
        setSoundscapeFormError(isBn
          ? 'সাউন্ড লাইব্রেরি লোড করা যায়নি। সার্ভার/ডাটাবেস সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
          : 'Unable to load the sound library. Check the server/database connection and try again.');
      }
    };

    void loadSoundscapes();
  }, [currentUser?.role, currentUser?.adminToken, isBn]);

  const loadManagedUsers = async () => {
    try {
      const response = await fetch(apiUrl('/api/admin/users'), { headers: adminHeaders });
      if (!response.ok) throw new Error('Unable to load users');
      const data = await response.json();
      setManagedUsers(Array.isArray(data.users) ? data.users : []);
      setUserLoadError(null);
    } catch {
      setUserLoadError(isBn ? 'ব্যবহারকারীর তালিকা লোড করা যায়নি। আবার চেষ্টা করুন।' : 'Unable to load the live user list. Please try again.');
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'admin' || currentUser?.role === 'super_admin') loadManagedUsers();
  }, [currentUser?.role]);

  useEffect(() => {
    if (
      activeTab === 'journal'
      && (currentUser?.role === 'admin' || currentUser?.role === 'super_admin')
    ) {
      void Promise.all([loadManagedUsers(), loadUserActivity()]);
    }
  }, [activeTab, currentUser?.role, currentUser?.adminToken]);

  const [aiSystemPrompt, setAiSystemPrompt] = useState(DEFAULT_ADMIN_PROMPT);
  const [promptSaved, setPromptSaved] = useState(false);
  const [instrumentSaveMessage, setInstrumentSaveMessage] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') return;
    let active = true;
    const loadContent = async () => {
      try {
        const response = await fetch(apiUrl('/api/admin/content'), { headers: adminHeaders });
        const data = await response.json() as AdminContentResult & { error?: string };
        if (!response.ok) throw new Error(data.error || 'Admin content could not be loaded.');
        if (!active) return;

        const storedKnowledge = (() => {
          try { return JSON.parse(localStorage.getItem('mindcare_wellness_knowledge') || '[]') as MentalWellnessKnowledge[]; }
          catch { return []; }
        })();
        const storedActivities = (() => {
          try { return JSON.parse(localStorage.getItem('mindcare_custom_activities') || '[]') as WellnessActivity[]; }
          catch { return []; }
        })();
        const storedInstruments = (() => {
          try {
            const parsed = JSON.parse(localStorage.getItem('mindcare_screening_instruments') || 'null');
            return Array.isArray(parsed) && parsed.length ? parsed as ScreeningInstrument[] : SCREENING_INSTRUMENTS;
          } catch { return SCREENING_INSTRUMENTS; }
        })();
        const migration: AdminContentResult = {};

        const knowledge = data.contentInitialized ? data.knowledgeCards || [] : storedKnowledge;
        const activities = data.contentInitialized ? data.activities || [] : storedActivities;
        const instruments = data.contentInitialized
          ? data.screeningInstruments || []
          : storedInstruments;
        if (!data.contentInitialized && storedKnowledge.length) migration.knowledgeCards = storedKnowledge;
        if (!data.contentInitialized && storedActivities.length) migration.activities = storedActivities;
        if (!data.contentInitialized) migration.screeningInstruments = instruments;

        setKnowledgeCards(knowledge);
        setActivityItems(activities);
        setInstrumentDrafts(instruments);
        localStorage.setItem('mindcare_wellness_knowledge', JSON.stringify(knowledge));
        localStorage.setItem('mindcare_custom_activities', JSON.stringify(activities));
        localStorage.setItem('mindcare_screening_instruments', JSON.stringify(instruments));
        if (data.safetyPrompt) setAiSystemPrompt(data.safetyPrompt);
        else migration.safetyPrompt = DEFAULT_ADMIN_PROMPT;

        if (Object.keys(migration).length) await updateAdminContent(migration);
        if (active) setAdminContentError(null);
      } catch (error) {
        if (active) setAdminContentError(error instanceof Error ? error.message : 'Admin content could not be loaded.');
      }
    };
    void loadContent();
    return () => { active = false; };
  }, [currentUser?.role, currentUser?.adminToken, updateAdminContent]);

  useEffect(() => {
    if (activeTab !== 'audit' || (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin')) return;
    let active = true;
    const loadAudit = async () => {
      try {
        const response = await fetch(apiUrl('/api/admin/audit-log'), { headers: adminHeaders });
        const data = await response.json() as { error?: string; events?: AdminAuditRecord[] };
        if (!response.ok) throw new Error(data.error || 'Audit log could not be loaded.');
        if (active) setAuditEvents(data.events || []);
      } catch (error) {
        if (active) setAdminContentError(error instanceof Error ? error.message : 'Audit log could not be loaded.');
      }
    };
    void loadAudit();
    return () => { active = false; };
  }, [activeTab, currentUser?.role, currentUser?.adminToken]);

  useEffect(() => {
    if (activeTab !== 'chats' || (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin')) return;
    let active = true;
    const loadChatUsers = async () => {
      setChatUsersLoading(true);
      setChatHistoryError(null);
      try {
        const response = await fetch(apiUrl(`/api/admin/chats?page=${chatUsersPage}`), { headers: adminHeaders });
        const data = await response.json() as { error?: string; users?: AdminChatUser[]; total?: number };
        if (!response.ok) throw new Error(data.error || 'Chat users could not be loaded.');
        if (active) {
          setChatUsers(data.users || []);
          setChatUsersTotal(data.total || 0);
        }
      } catch (error) {
        if (active) setChatHistoryError(error instanceof Error ? error.message : 'Chat users could not be loaded.');
      } finally {
        if (active) setChatUsersLoading(false);
      }
    };
    void loadChatUsers();
    return () => { active = false; };
  }, [activeTab, chatUsersPage, currentUser?.role, currentUser?.adminToken]);

  useEffect(() => {
    if (activeTab !== 'chats' || !selectedChatUser
      || (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin')) return;
    let active = true;
    const loadChatHistory = async () => {
      setChatSessionsLoading(true);
      setChatHistoryError(null);
      try {
        const response = await fetch(
          apiUrl(`/api/admin/chats/${encodeURIComponent(selectedChatUser.userId)}?page=${chatSessionsPage}`),
          { headers: adminHeaders }
        );
        const data = await response.json() as {
          error?: string;
          user?: { id: string; name: string; email: string };
          sessions?: AdminChatSession[];
          total?: number;
        };
        if (!response.ok) throw new Error(data.error || 'Chat history could not be loaded.');
        if (active) {
          setChatHistoryUser(data.user || null);
          setChatSessions(data.sessions || []);
          setChatSessionsTotal(data.total || 0);
        }
      } catch (error) {
        if (active) setChatHistoryError(error instanceof Error ? error.message : 'Chat history could not be loaded.');
      } finally {
        if (active) setChatSessionsLoading(false);
      }
    };
    void loadChatHistory();
    return () => { active = false; };
  }, [activeTab, chatSessionsPage, currentUser?.role, currentUser?.adminToken, selectedChatUser?.userId]);

  const adminStats = useMemo(() => {
    return {
      users: managedUsers.length,
      checkIns: allCheckIns.length,
      screenings: allScreenings.length,
      journals: allJournalEntries.length,
    };
  }, [allCheckIns.length, allJournalEntries.length, allScreenings.length, managedUsers.length]);

  const getUserRecordCount = (prefix: string, userId: string): number => {
    if (prefix === 'checkins') return allCheckIns.filter(entry => entry.userId === userId).length;
    if (prefix === 'screenings') return allScreenings.filter(entry => entry.userId === userId).length;
    if (prefix === 'journal') return allJournalEntries.filter(entry => entry.userId === userId).length;
    return 0;
  };

  const visibleUsers = managedUsers.filter(user => {
    const query = userSearch.trim().toLowerCase();
    return !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
  });
  const searchUserIds = new Set(visibleUsers.map(user => user.id));
  const matchesDataUser = (userId: string) => {
    if (userSearch.trim()) return searchUserIds.has(userId);
    return selectedDataUser === 'all' || userId === selectedDataUser;
  };
  const visibleJournalEntries = allJournalEntries.filter(entry => matchesDataUser(entry.userId));
  const visibleCheckIns = allCheckIns.filter(entry => matchesDataUser(entry.userId));
  const visibleScreenings = allScreenings.filter(entry => matchesDataUser(entry.userId));
  const visibleDataUsers = managedUsers.filter(user =>
    user.role !== 'super_admin' && matchesDataUser(user.id)
  );

  const getWeeklyStats = (userId: string) => {
    const records = allCheckIns
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7);
    if (!records.length) return { count: 0, stress: null, mood: null, sleep: null };
    return {
      count: records.length,
      stress: Number((records.reduce((sum, entry) => sum + entry.stressLevel, 0) / records.length).toFixed(1)),
      mood: Number((records.reduce((sum, entry) => sum + entry.mood, 0) / records.length).toFixed(1)),
      sleep: Number((records.reduce((sum, entry) => sum + entry.sleepHours, 0) / records.length).toFixed(1)),
    };
  };

  const refreshAdminData = async () => {
    setLastUpdated(new Date());
    window.dispatchEvent(new Event('storage'));
    await Promise.all([loadManagedUsers(), loadUserActivity()]);
  };

  const handleSavePrompt = async () => {
    try {
      await updateAdminContent({ safetyPrompt: aiSystemPrompt });
      setPromptSaved(true);
      setTimeout(() => setPromptSaved(false), 2500);
      setAdminContentError(null);
    } catch (error) {
      setAdminContentError(error instanceof Error ? error.message : 'Safety guidance could not be saved.');
    }
  };

  const handleAddKnowledge = async (event: React.FormEvent) => {
    event.preventDefault();
    setKnowledgeFormError(null);
    const titleEn = knowledgeForm.titleEn.trim();
    const titleBn = knowledgeForm.titleBn.trim();
    const contentEn = knowledgeForm.contentEn.trim();
    const contentBn = knowledgeForm.contentBn.trim();

    if ((!titleEn && !titleBn) || (!contentEn && !contentBn)) {
      setKnowledgeFormError(isBn
        ? 'কমপক্ষে একটি শিরোনাম এবং একটি wellness guidance লিখুন।'
        : 'Enter at least one title and one wellness guidance.');
      return;
    }

    const card: MentalWellnessKnowledge = {
      id: editingKnowledgeId || `knowledge_${Date.now()}`,
      titleEn: titleEn || titleBn,
      titleBn: titleBn || titleEn,
      contentEn: contentEn || contentBn,
      contentBn: contentBn || contentEn,
      category: knowledgeForm.category.trim() || 'Self-care',
      createdAt: editingKnowledgeId
        ? knowledgeCards.find(item => item.id === editingKnowledgeId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
    };

    const updated = editingKnowledgeId
      ? knowledgeCards.map(item => item.id === editingKnowledgeId ? card : item)
      : [card, ...knowledgeCards];

    try {
      const saved = await updateAdminContent({ knowledgeCards: updated });
      const savedCards = saved.knowledgeCards || updated;
      localStorage.setItem('mindcare_wellness_knowledge', JSON.stringify(savedCards));
      setKnowledgeCards(savedCards);
      window.dispatchEvent(new Event('mindcare-library-updated'));
      setKnowledgeForm({ titleEn: '', titleBn: '', contentEn: '', contentBn: '', category: 'Self-care' });
      setEditingKnowledgeId(null);
      setAdminContentError(null);
    } catch {
      setKnowledgeFormError(isBn
        ? 'Card সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
        : 'The card could not be saved. Please try again.');
    }
  };

  const handleDeleteKnowledge = async (id: string) => {
    const updated = knowledgeCards.filter(card => card.id !== id);
    try {
      const saved = await updateAdminContent({ knowledgeCards: updated });
      const savedCards = saved.knowledgeCards || updated;
      setKnowledgeCards(savedCards);
      localStorage.setItem('mindcare_wellness_knowledge', JSON.stringify(savedCards));
      window.dispatchEvent(new Event('mindcare-library-updated'));
    } catch (error) {
      setAdminContentError(error instanceof Error ? error.message : 'The card could not be deleted.');
    }
  };

  const startKnowledgeEdit = (card: MentalWellnessKnowledge) => {
    setEditingKnowledgeId(card.id);
    setKnowledgeForm({
      titleEn: card.titleEn,
      titleBn: card.titleBn,
      contentEn: card.contentEn,
      contentBn: card.contentBn,
      category: card.category,
    });
  };

  const handleRoleChange = async (user: User, role: User['role']) => {
    const response = await fetch(apiUrl(`/api/admin/users/${user.id}`), {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ role }),
    });
    if (!response.ok) return;
    await loadManagedUsers();
  };

  const handleDeleteUser = async (user: User) => {
    if (user.id === currentUser?.id || !window.confirm(isBn ? `${user.name}-এর account মুছে ফেলবেন?` : `Delete ${user.name}'s account?`)) return;
    const response = await fetch(apiUrl(`/api/admin/users/${user.id}`), { method: 'DELETE', headers: adminHeaders });
    if (response.ok) {
      ['checkins', 'journal', 'screenings', 'moods'].forEach(type => localStorage.removeItem(`mindcare_${type}_${user.id}`));
      await Promise.all([loadManagedUsers(), loadUserActivity()]);
    }
  };

  const handleAddActivity = async (event: React.FormEvent) => {
    event.preventDefault();
    if (activityPublishing) return;
    if (!isActivityFormValid) {
      setActivityTouched({ titleEn: true, descriptionEn: true, durationMinutes: true });
      return;
    }

    setActivityPublishing(true);
    setActivityPublishError('');
    setActivityPublishSuccess(false);
    const activity: WellnessActivity = {
      id: `custom_activity_${Date.now()}`,
      titleEn: activityForm.titleEn.trim(),
      titleBn: activityForm.titleBn.trim() || activityForm.titleEn.trim(),
      descriptionEn: activityForm.descriptionEn.trim(),
      descriptionBn: activityForm.descriptionBn.trim() || activityForm.descriptionEn.trim(),
      category: activityForm.category as WellnessActivity['category'],
      durationMinutes: activityDuration,
      instructionsEn: ['Find a comfortable position.', 'Practice this activity at your own pace.'],
      instructionsBn: ['আরামদায়ক অবস্থান নিন।', 'নিজের গতিতে অনুশীলন করুন।'],
    };
    const updated = [activity, ...activityItems];
    try {
      const saved = await updateAdminContent({ activities: updated });
      const savedActivities = saved.activities || updated;
      localStorage.setItem('mindcare_custom_activities', JSON.stringify(savedActivities));
      window.dispatchEvent(new Event('mindcare-library-updated'));
      setActivityItems(savedActivities);
      setActivityForm({ titleEn: '', titleBn: '', descriptionEn: '', descriptionBn: '', durationMinutes: '5', category: 'mindfulness' });
      setActivityTouched({ titleEn: false, descriptionEn: false, durationMinutes: false });
      setActivityPublishSuccess(true);
      setAdminContentError(null);
    } catch (error) {
      setActivityPublishError(isBn
        ? `Activity প্রকাশ করা যায়নি। ${error instanceof Error ? error.message : 'আবার চেষ্টা করুন।'}`
        : `Could not publish the activity. ${error instanceof Error ? error.message : 'Please try again.'}`);
    } finally {
      setActivityPublishing(false);
    }
  };

  const handleDeleteActivity = async (id: string) => {
    const updated = activityItems.filter(activity => activity.id !== id);
    try {
      const saved = await updateAdminContent({ activities: updated });
      const savedActivities = saved.activities || updated;
      setActivityItems(savedActivities);
      localStorage.setItem('mindcare_custom_activities', JSON.stringify(savedActivities));
      window.dispatchEvent(new Event('mindcare-library-updated'));
    } catch (error) {
      setAdminContentError(error instanceof Error ? error.message : 'The activity could not be deleted.');
    }
  };

  const handleAddSoundscape = async (event: React.FormEvent) => {
    event.preventDefault();
    setSoundscapeFormError(null);
    const titleEn = soundscapeForm.titleEn.trim();
    const titleBn = soundscapeForm.titleBn.trim();
    const file = soundscapeFile;
    const isEditing = editingSoundscapeId !== null;
    if ((!titleEn && !titleBn) || (!isEditing && !file)) {
      setSoundscapeFormError(isBn
        ? (isEditing ? 'কমপক্ষে একটি নাম দিন।' : 'কমপক্ষে একটি নাম দিন এবং আপনার ডিভাইস থেকে একটি অডিও ফাইল বেছে নিন।')
        : (isEditing ? 'Enter a title in at least one language.' : 'Enter at least one title and choose an audio file from your device.'));
      return;
    }

    let contentType = '';
    if (file) {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      contentType = file.type.startsWith('audio/')
        ? file.type
        : AUDIO_CONTENT_TYPES[extension];
      if (!contentType) {
        setSoundscapeFormError(isBn
          ? 'একটি বৈধ অডিও ফাইল বেছে নিন।'
          : 'Choose a valid audio file.');
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        setSoundscapeFormError(isBn
          ? 'অডিও ফাইল সর্বোচ্চ ৩ MB হতে পারবে।'
          : 'Audio files must be 3 MB or smaller.');
        return;
      }
    }

    setSoundscapeUploading(true);
    try {
      let audioBase64: string | undefined;
      if (file) {
        const fileDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Unable to read the selected audio file.'));
          reader.onerror = () => reject(new Error('Unable to read the selected audio file.'));
          reader.readAsDataURL(file);
        });
        audioBase64 = fileDataUrl.split(',')[1];
        if (!audioBase64) throw new Error('The selected audio file is invalid.');
      }

      const response = await fetch(apiUrl('/api/admin/soundscapes'), {
        method: isEditing ? 'PATCH' : 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          ...(editingSoundscapeId ? { id: editingSoundscapeId } : {}),
          titleEn,
          titleBn,
          ...(file ? {
            fileName: file.name,
            contentType,
            audioBase64,
          } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || (isEditing ? 'Unable to update the soundscape.' : 'Unable to save the soundscape.'));
      if (isEditing) {
        setAmbientSoundscapes(previous => previous.map(soundscape => (
          soundscape.id === editingSoundscapeId ? data.soundscape as AmbientSoundscape : soundscape
        )));
      } else {
        setAmbientSoundscapes(previous => [data.soundscape as AmbientSoundscape, ...previous]);
      }
      setEditingSoundscapeId(null);
      setSoundscapeForm({ titleEn: '', titleBn: '' });
      setSoundscapeFile(null);
      const fileInput = document.getElementById('soundscape-audio-file');
      if (fileInput instanceof HTMLInputElement) fileInput.value = '';
      window.dispatchEvent(new Event('mindcare-library-updated'));
    } catch (error) {
      setSoundscapeFormError(error instanceof Error
        ? error.message
        : (isBn
          ? (isEditing ? 'সাউন্ডস্কেপ আপডেট করা যায়নি। আবার চেষ্টা করুন।' : 'সাউন্ডস্কেপ সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।')
          : (isEditing ? 'The soundscape could not be updated. Please try again.' : 'The soundscape could not be saved. Please try again.')));
    } finally {
      setSoundscapeUploading(false);
    }
  };

  const startSoundscapeEdit = (soundscape: AmbientSoundscape) => {
    setEditingSoundscapeId(soundscape.id);
    setSoundscapeForm({ titleEn: soundscape.titleEn, titleBn: soundscape.titleBn });
    setSoundscapeFile(null);
    setSoundscapeFormError(null);
    const fileInput = document.getElementById('soundscape-audio-file');
    if (fileInput instanceof HTMLInputElement) fileInput.value = '';
    document.getElementById('soundscape-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('soundscape-title-en')?.focus();
  };

  const cancelSoundscapeEdit = () => {
    setEditingSoundscapeId(null);
    setSoundscapeForm({ titleEn: '', titleBn: '' });
    setSoundscapeFile(null);
    setSoundscapeFormError(null);
    const fileInput = document.getElementById('soundscape-audio-file');
    if (fileInput instanceof HTMLInputElement) fileInput.value = '';
  };

  const handleDeleteSoundscape = async (id: string) => {
    setSoundscapeFormError(null);
    try {
      const response = await fetch(apiUrl('/api/admin/soundscapes'), {
        method: 'DELETE',
        headers: adminHeaders,
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to remove the soundscape.');
      const builtIn = INITIAL_AMBIENT_SOUNDSCAPES.find(soundscape => soundscape.id === id);
      setAmbientSoundscapes(previous => {
        const remaining = previous.filter(soundscape => soundscape.id !== id);
        return builtIn ? mergeAmbientSoundscapes(remaining) : remaining;
      });
      window.dispatchEvent(new Event('mindcare-library-updated'));
    } catch (error) {
      setSoundscapeFormError(error instanceof Error
        ? error.message
        : (isBn ? 'সাউন্ডস্কেপ মুছে ফেলা যায়নি। আবার চেষ্টা করুন।' : 'The soundscape could not be removed. Please try again.'));
    }
  };

  const updateInstrumentQuestion = (
    instrumentId: ScreeningInstrument['id'],
    questionId: number,
    field: 'textEn' | 'textBn',
    value: string
  ) => {
    setInstrumentDrafts(previous => previous.map(instrument => instrument.id !== instrumentId ? instrument : {
      ...instrument,
      questions: instrument.questions.map(question => question.id === questionId ? { ...question, [field]: value } : question),
    }));
  };

  const addInstrumentQuestion = (instrumentId: ScreeningInstrument['id']) => {
    setInstrumentDrafts(previous => previous.map(instrument => {
      if (instrument.id !== instrumentId) return instrument;
      const nextId = Math.max(0, ...instrument.questions.map(question => question.id)) + 1;
      return {
        ...instrument,
        questions: [...instrument.questions, { id: nextId, textEn: 'New reflection question', textBn: 'নতুন প্রতিফলনমূলক প্রশ্ন' }],
      };
    }));
  };

  const deleteInstrumentQuestion = (instrumentId: ScreeningInstrument['id'], questionId: number) => {
    setInstrumentDrafts(previous => previous.map(instrument => instrument.id !== instrumentId ? instrument : {
      ...instrument,
      questions: instrument.questions.filter(question => question.id !== questionId),
    }));
  };

  const saveInstrumentDrafts = async () => {
    setInstrumentSaveMessage('');
    try {
      const saved = await updateAdminContent({ screeningInstruments: instrumentDrafts });
      const instruments = saved.screeningInstruments || instrumentDrafts;
      setInstrumentDrafts(instruments);
      localStorage.setItem('mindcare_screening_instruments', JSON.stringify(instruments));
      window.dispatchEvent(new Event('mindcare-screening-instruments-updated'));
      setInstrumentSaveMessage(isBn ? 'Database-এ সংরক্ষিত হয়েছে।' : 'Saved to the database.');
    } catch (error) {
      setInstrumentSaveMessage(error instanceof Error ? error.message : 'Screening tools could not be saved.');
    }
  };

  const handleDeleteJournalEntry = async (entry: JournalEntry) => {
    if (!window.confirm(isBn
      ? 'এই journal entry স্থায়ীভাবে মুছে ফেলবেন?'
      : 'Permanently delete this journal entry?')) return;
    try {
      const response = await fetch(apiUrl(`/api/admin/journal/${encodeURIComponent(entry.id)}`), {
        method: 'DELETE',
        headers: adminHeaders
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Unable to delete journal entry.');
      setAllJournalEntries(items => items.filter(item => item.id !== entry.id));
    } catch (error) {
      setActivityLoadError(error instanceof Error
        ? error.message
        : (isBn ? 'জার্নাল মোছা যায়নি।' : 'Journal entry could not be deleted.'));
    }
  };

  const adminNavItems = [
    { id: 'metrics' as const, label: isBn ? 'ওভারভিউ' : 'Overview', icon: TrendingUp, description: isBn ? 'সিস্টেম মেট্রিক্স' : 'System metrics' },
    { id: 'users' as const, label: isBn ? 'ব্যবহারকারী' : 'Users', icon: Users, description: isBn ? 'অ্যাকাউন্ট পরিচালনা' : 'Account management' },
    { id: 'specialists' as const, label: isBn ? 'বিশেষজ্ঞ' : 'Specialists', icon: Stethoscope, description: isBn ? 'ভবিষ্যৎ ফিচার' : 'Future feature' },
    { id: 'clinics' as const, label: isBn ? 'ক্লিনিক' : 'Clinics', icon: Building2, description: isBn ? 'ভবিষ্যৎ ফিচার' : 'Future feature' },
    { id: 'journal' as const, label: isBn ? 'জার্নাল' : 'Journal', icon: FileText, description: isBn ? 'গোপনীয় ডেটা' : 'Private data' },
    { id: 'stress' as const, label: isBn ? 'স্ট্রেস রিপোর্ট' : 'Stress reports', icon: Activity, description: isBn ? 'সাপ্তাহিক ট্রেন্ড' : 'Weekly trends' },
    { id: 'chats' as const, label: isBn ? 'চ্যাটবট চ্যাট' : 'Chatbot chats', icon: MessageSquare, description: isBn ? 'কথোপকথন' : 'Conversations' },
    { id: 'support-inbox' as const, label: isBn ? 'ব্যবহারকারীর বার্তা' : 'User feedback', icon: MessageSquare, description: isBn ? 'সমস্যা ও পরামর্শ' : 'Issues and suggestions' },
    { id: 'knowledge' as const, label: isBn ? 'জ্ঞান কার্ড' : 'Knowledge', icon: BookOpen, description: isBn ? 'লাইব্রেরি কনটেন্ট' : 'Library content' },
    { id: 'activities' as const, label: isBn ? 'অ্যাক্টিভিটি' : 'Activities', icon: Sparkles, description: isBn ? 'সেল্ফ-কেয়ার' : 'Self-care tools' },
    { id: 'ai-keys' as const, label: isBn ? 'AI API Keys' : 'AI API keys', icon: KeyRound, description: isBn ? 'AI provider keys পরিচালনা' : 'Manage AI provider keys' },
    { id: 'crisis-helplines' as const, label: isBn ? 'জরুরি হেল্পলাইন' : 'Crisis helplines', icon: ShieldAlert, description: isBn ? 'সহায়তা নম্বর পরিচালনা' : 'Manage support contacts' },
    { id: 'donations' as const, label: isBn ? 'ডোনেশন' : 'Donations', icon: Heart, description: isBn ? 'bKash নম্বর ও বাটন' : 'Manage bKash number and button' },
    { id: 'website-colors' as const, label: isBn ? 'ওয়েবসাইটের রং' : 'Website colors', icon: Palette, description: isBn ? 'Global theme পরিচালনা' : 'Manage global theme' },
    { id: 'about-team' as const, label: isBn ? 'About টিম' : 'About team', icon: Users, description: isBn ? '৩টি প্রোফাইল পরিচালনা' : 'Manage three profiles' },
    { id: 'instruments' as const, label: isBn ? 'টেস্ট' : 'Tests', icon: ClipboardCheck, description: isBn ? 'স্ক্রিনিং টুলস' : 'Screening tools' },
    { id: 'audit' as const, label: isBn ? 'অডিট লগ' : 'Audit logs', icon: ShieldCheck, description: isBn ? 'নিরাপত্তা রেকর্ড' : 'Security records' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {adminContentError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          {adminContentError}
        </div>
      )}
      {futureFeatureNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="future-feature-title">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-800">
            <div className="bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 px-6 pb-10 pt-7 text-white">
              <button type="button" onClick={() => setFutureFeatureNotice(null)} className="absolute right-4 top-4 rounded-full bg-white/20 p-2 transition hover:bg-white/30" aria-label={isBn ? 'বন্ধ করুন' : 'Close'}>
                <X className="h-4 w-4" />
              </button>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
                {futureFeatureNotice === 'specialists' ? <Stethoscope className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">{isBn ? 'ভবিষ্যৎ বিল্ড' : 'Future build'}</p>
              <h2 id="future-feature-title" className="mt-1 text-2xl font-black">
                {futureFeatureNotice === 'specialists'
                  ? (isBn ? 'বিশেষজ্ঞ নেটওয়ার্ক' : 'Specialist Network')
                  : (isBn ? 'ক্লিনিক ম্যানেজমেন্ট' : 'Clinic Management')}
              </h2>
            </div>
            <div className="-mt-5 mx-4 rounded-2xl border border-amber-100 bg-white p-5 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                {isBn
                  ? 'এই ফিচারটি MindCare-এর পরবর্তী বিল্ডে যুক্ত হবে। যাচাইকৃত বিশেষজ্ঞ ও ক্লিনিক প্রোফাইল, অ্যাপয়েন্টমেন্ট এবং নিরাপদ রেফারেল ব্যবস্থাপনা এখানে পাওয়া যাবে।'
                  : 'This feature is reserved for a future MindCare build. It will bring verified profiles, appointment workflows, and safe referral management into the admin center.'}
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <Sparkles className="h-4 w-4 shrink-0" />
                {isBn ? 'আপনার বর্তমান ডেটা ও কনফিগারেশন নিরাপদ আছে।' : 'Your current data and configuration remain safe.'}
              </div>
              <button type="button" onClick={() => setFutureFeatureNotice(null)} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-700 dark:bg-emerald-600 dark:hover:bg-emerald-500">
                {isBn ? 'বুঝেছি' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {t.admin.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {t.admin.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Role: {currentUser?.role || 'Admin'}
          </span>
        </div>
      </div>

      {/* Strict Privacy Pledge Banner (Master Prompt Section 13) */}
      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3 text-xs text-emerald-900 dark:text-emerald-200">
        <EyeOff className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">{isBn ? 'গোপনীয়তার সাংবিধানিক অঙ্গীকার:' : 'Zero Routine Browse Pledge:'}</span>{' '}
          {t.admin.privacyPledge}
        </div>
      </div>

      {/* Live platform overview */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{isBn ? 'সিস্টেম পারফরম্যান্স ও ব্যবহার' : 'System performance & usage'}</h2>
          </div>
          <button onClick={refreshAdminData} className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700">
            <RefreshCw className="w-3.5 h-3.5" />
            {isBn ? 'রিফ্রেশ' : 'Refresh data'}
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: t.admin.totalUsers, value: adminStats.users, icon: Users, tone: 'text-emerald-600 dark:text-emerald-400' },
            { label: t.admin.checkInsLogged, value: adminStats.checkIns, icon: Activity, tone: 'text-cyan-600 dark:text-cyan-400' },
            { label: t.admin.screeningsDone, value: adminStats.screenings, icon: ClipboardCheck, tone: 'text-blue-600 dark:text-blue-400' },
            { label: isBn ? 'জার্নাল এন্ট্রি' : 'Journal entries', value: adminStats.journals, icon: FileText, tone: 'text-violet-600 dark:text-violet-400' },
          ].map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <Icon className={`w-4 h-4 ${tone}`} />
              <div className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{value.toLocaleString()}</div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{label}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> {isBn ? 'সিস্টেম সচল' : 'All systems operational'}</span>
          <span>{isBn ? 'সর্বশেষ আপডেট' : 'Last updated'} {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="inline-flex items-center gap-1.5"><DatabaseZap className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> {isBn ? 'ডেটা লোকাল-সেফ' : 'Privacy-first storage'}</span>
        </div>
      </section>

      {/* Admin workspace navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] gap-5 items-start">
        <aside className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3 shadow-sm lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible" aria-label="Admin navigation">
            {adminNavItems.map(item => {
              const Icon = item.icon;
              const isFutureFeature = item.id === 'specialists' || item.id === 'clinics';
              const isActive = activeTab === item.id;
              return (
                <button key={item.id} onClick={() => isFutureFeature ? setFutureFeatureNotice(item.id) : setActiveTab(item.id)} aria-current={isActive ? 'page' : undefined}
                  className={`group shrink-0 lg:w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                    isActive ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' : isFutureFeature ? 'text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-950/30' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/70'
                  }`}>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : isFutureFeature ? 'text-amber-500' : 'text-slate-400 group-hover:text-emerald-600'}`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold whitespace-nowrap">{item.label}</span>
                    <span className={`hidden lg:block text-[10px] truncate ${isActive ? 'text-emerald-100' : 'text-slate-400'}`}>{item.description}</span>
                  </span>
                  {item.id === 'support-inbox' && supportUnreadCount > 0 && (
                    <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                      {supportUnreadCount > 99 ? '99+' : supportUnreadCount}
                    </span>
                  )}
                  {isFutureFeature && <span className="hidden lg:inline-flex ml-auto rounded-full bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300">Soon</span>}
                </button>
              );
            })}
          </nav>
          <div className="hidden lg:block mt-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-100 dark:border-amber-900/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">{isBn ? 'পরবর্তী ধাপ' : 'Coming next'}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-900/70 dark:text-amber-200/70">
              {isBn ? 'বিশেষজ্ঞ ও ক্লিনিক নেটওয়ার্ক শীঘ্রই যুক্ত হবে।' : 'Specialist and clinic network tools are planned for a future release.'}
            </p>
          </div>
        </aside>
        <section className="min-w-0 space-y-6">
      {/* Tabs */}
      <div className="hidden">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'metrics'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'চ্যাটবট ব্যবস্থাপনা' : 'Chatbot Safety Config'}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'users'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t.admin.userManagement}
        </button>
        <button
          onClick={() => setActiveTab('journal')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'journal'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'জার্নাল ডেটা' : 'Journal Data'}
        </button>
        <button
          onClick={() => setActiveTab('stress')}
          className={`flex-1 min-w-[8rem] py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'stress'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'স্ট্রেস রিপোর্ট' : 'Stress Reports'}
        </button>
        <button
          onClick={() => setActiveTab('chats')}
          className={`flex-1 min-w-[8rem] py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'chats'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'চ্যাটবট চ্যাট' : 'Chatbot Chats'}
        </button>
        <button
          onClick={() => setActiveTab('knowledge')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'knowledge'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'ওয়েলনেস জ্ঞান' : 'Wellness Knowledge'}
        </button>
        <button
          onClick={() => setActiveTab('activities')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'activities'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'অ্যাক্টিভিটি' : 'Activities'}
        </button>
        <button
          onClick={() => setActiveTab('instruments')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'instruments'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'স্ক্রিনিং টুলস' : 'Instruments'}
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'audit'
              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {isBn ? 'অডিট লগ' : 'Audit Logs'}
        </button>
      </div>

      {/* Tab 1: Chatbot Safety & System Prompt Configuration */}
      {activeTab === 'metrics' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-purple-600" />
                <span>{t.admin.aiConfig}</span>
              </h3>
              <p className="text-xs text-slate-500">
                {isBn ? 'মডেল: gemini-3.8-flash • সার্ভার-সাইড প্রক্সি আর্কিটেকচার' : 'Provider: Gemini 3.8 Flash • Server-side API Proxy'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Active & Protected
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {isBn ? 'ক্লিনিক্যাল বাউন্ডারি ও সেফটি ইন্সট্রাকশন প্রম্পট' : 'Clinical Boundaries & Safety Guardrail System Instruction'}
            </label>
            <textarea
              rows={5}
              value={aiSystemPrompt}
              onChange={(e) => setAiSystemPrompt(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {promptSaved && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>{isBn ? 'সেফটি নির্দেশনা database-এ সংরক্ষিত হয়েছে।' : 'Safety instructions saved to the database.'}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={handleSavePrompt}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition"
            >
              {isBn ? 'সেফটি প্রম্পট আপডেট করুন' : 'Update Safety Instructions'}
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: User Accounts Management */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{t.admin.userManagement}</h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn ? 'অ্যাকাউন্ট, ভূমিকা ও অ্যাক্টিভিটি পর্যবেক্ষণ করুন' : 'Monitor account access, roles, and activity.'}
              </p>
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                value={userSearch}
                onChange={event => setUserSearch(event.target.value)}
                placeholder={isBn ? 'নাম বা ইমেইল খুঁজুন' : 'Search name or email'}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={() => void Promise.all([loadManagedUsers(), loadUserActivity()])}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {isBn ? 'ইউজার রিফ্রেশ' : 'Refresh users'}
            </button>
          </div>

          {userLoadError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              {userLoadError}
            </div>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-700 text-xs">
            {visibleUsers.map((usr) => (
              <div key={usr.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white">{usr.name}</div>
                  <div className="truncate text-[11px] text-slate-500">{usr.email} • Age Group: {usr.ageBand}</div>
                  <div className="flex flex-wrap gap-2 mt-1 text-[10px] text-slate-400">
                    <span>{getUserRecordCount('checkins', usr.id)} check-ins</span>
                    <span>{getUserRecordCount('screenings', usr.id)} screenings</span>
                    <span>{getUserRecordCount('journal', usr.id)} journal</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 text-[10px] font-bold">
                    Active
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] uppercase font-bold">
                    {usr.role}
                  </span>
                  {usr.id !== currentUser?.id && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSupportTargetUserId(usr.id);
                          setActiveTab('support-inbox');
                        }}
                        aria-label={`${isBn ? 'বার্তা পাঠান' : 'Message'}: ${usr.name}`}
                        title={isBn ? 'এই ব্যবহারকারীকে বার্তা পাঠান' : 'Message this user'}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-200 px-2 py-1.5 text-[10px] font-bold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>{isBn ? 'বার্তা' : 'Message'}</span>
                      </button>
                      <select
                        value={usr.role}
                        onChange={event => handleRoleChange(usr, event.target.value as User['role'])}
                        className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-1.5 py-1 text-[10px] text-slate-700 dark:text-slate-200"
                        aria-label={`Change role for ${usr.name}`}
                      >
                        <option value="user">User</option>
                        <option value="counselor">Counselor</option>
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super admin</option>
                      </select>
                      <button type="button" onClick={() => handleDeleteUser(usr)} className="text-[10px] font-bold text-rose-600 hover:underline">
                        {isBn ? 'মুছুন' : 'Delete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {visibleUsers.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-500">
                {isBn ? 'কোনো ব্যবহারকারী পাওয়া যায়নি।' : 'No users match your search.'}
              </div>
            )}
          </div>

        </div>
      )}

      {activeTab === 'journal' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {isBn ? 'ব্যবহারকারীর জার্নাল ডেটা' : 'User Journal Data'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isBn ? 'অ্যাডমিনের জন্য দৃশ্যমান • মোট ' : 'Visible to admins • Total '}{visibleJournalEntries.length} {isBn ? 'টি এন্ট্রি' : 'entries'}
            </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-48 flex-1 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  value={userSearch}
                  onChange={event => {
                    setUserSearch(event.target.value);
                    setSelectedDataUser('all');
                  }}
                  placeholder={isBn ? 'নাম দিয়ে জার্নাল খুঁজুন' : 'Search journals by name'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <select
                value={selectedDataUser}
                onChange={event => {
                  setSelectedDataUser(event.target.value);
                  setUserSearch('');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="all">{isBn ? 'সব ব্যবহারকারী' : 'All users'}</option>
                {managedUsers.filter(user => user.role !== 'super_admin').map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
              </select>
              <button
                type="button"
                onClick={() => void Promise.all([loadManagedUsers(), loadUserActivity()])}
                disabled={activityLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-600 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:text-slate-300"
                aria-label={isBn ? 'জার্নাল ও ব্যবহারকারীর তালিকা রিফ্রেশ করুন' : 'Refresh journals and user list'}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${activityLoading ? 'animate-spin' : ''}`} />
                {isBn ? 'রিফ্রেশ' : 'Refresh'}
              </button>
              <button type="button" onClick={() => setJournalContentVisible(value => !value)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                {journalContentVisible ? <EyeOffIcon className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {journalContentVisible ? (isBn ? 'লুকান' : 'Hide content') : (isBn ? 'দেখুন' : 'View content')}
              </button>
            </div>
          </div>
          {(activityLoadError || userLoadError) && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              {activityLoadError || userLoadError}
            </div>
          )}
          {visibleJournalEntries.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{isBn ? 'কোনো জার্নাল ডেটা পাওয়া যায়নি।' : 'No journal data available.'}</p>
          ) : (
            <div className="max-h-[32rem] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
              {visibleJournalEntries.map(entry => (
                <article key={entry.id} className="py-4 space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{entry.title}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : entry.date}</span>
                      <button type="button" onClick={() => handleDeleteJournalEntry(entry)} className="text-rose-600" aria-label="Delete journal entry"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  {journalContentVisible
                    ? <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{entry.content}</p>
                    : <p className="text-xs italic text-slate-400">{isBn ? 'ব্যক্তিগত content hidden' : 'Private content hidden'}</p>}
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    {isBn ? 'ব্যবহারকারী:' : 'User:'} {managedUsers.find(user => user.id === entry.userId)?.name || entry.userId} • Mood: {entry.moodTag}
                  </p>
                </article>
              ))}
            </div>
          )}

        </div>
      )}

      {activeTab === 'stress' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <LineChart className="w-5 h-5 text-emerald-600 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{isBn ? 'সাপ্তাহিক স্ট্রেস রিপোর্ট' : 'Weekly stress reports'}</h3>
              <p className="text-xs text-slate-500 mt-1">{isBn ? 'সর্বশেষ ৭টি check-in থেকে সহায়ক trend summary। এটি clinical diagnosis নয়।' : 'Supportive trend summaries from the latest seven check-ins; not a clinical diagnosis.'}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-48 flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                value={userSearch}
                onChange={event => setUserSearch(event.target.value)}
                placeholder={isBn ? 'নাম দিয়ে check-in ও test খুঁজুন' : 'Search check-ins and tests by name'}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          <select value={selectedDataUser} onChange={event => setSelectedDataUser(event.target.value)} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200">
            <option value="all">{isBn ? 'সব ব্যবহারকারী' : 'All users'}</option>
            {managedUsers.filter(user => user.role !== 'super_admin').map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
          </select>
          </div>
          {activityLoadError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              {activityLoadError}
            </div>
          )}
          <div className="grid gap-3">
            {visibleDataUsers.map(user => {
              const stats = getWeeklyStats(user.id);
              return (
                <div key={user.id} className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-[11px] text-slate-500">{stats.count} {isBn ? 'টি check-in' : 'check-ins'} • {isBn ? 'সাপ্তাহিক summary' : 'weekly summary'}</p>
                  </div>
                  <div className="flex gap-4 text-xs">
                    <span className="font-bold text-rose-600">Stress {stats.stress ?? '—'}/10</span>
                    <span className="font-bold text-emerald-600">Mood {stats.mood ?? '—'}/5</span>
                    <span className="font-bold text-blue-600">Sleep {stats.sleep ?? '—'}h</span>
                  </div>
                </div>
              );
            })}
            {visibleDataUsers.length === 0 && (
              <p className="py-5 text-center text-sm text-slate-500">
                {isBn ? 'মিল থাকা কোনো ব্যবহারকারী নেই।' : 'No users match the search.'}
              </p>
            )}
          </div>
          <section className="space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              {isBn ? 'দৈনিক check-in' : 'Daily check-ins'} ({visibleCheckIns.length})
            </h4>
            {visibleCheckIns.length === 0
              ? <p className="text-xs text-slate-500">{isBn ? 'কোনো check-in পাওয়া যায়নি।' : 'No check-ins found.'}</p>
              : visibleCheckIns.map(entry => (
                <article key={entry.id} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {managedUsers.find(user => user.id === entry.userId)?.name || entry.userId} • {entry.date}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    Mood {entry.mood}/5 • Stress {entry.stressLevel}/10 • Sleep {entry.sleepHours}h • Energy {entry.energyLevel}/10
                  </p>
                  {entry.optionalNote && <p className="mt-1 whitespace-pre-wrap text-slate-500">{entry.optionalNote}</p>}
                </article>
              ))}
          </section>
          <section className="space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              {isBn ? 'মানসিক স্বাস্থ্য test' : 'Mental-health tests'} ({visibleScreenings.length})
            </h4>
            {visibleScreenings.length === 0
              ? <p className="text-xs text-slate-500">{isBn ? 'কোনো test result পাওয়া যায়নি।' : 'No test results found.'}</p>
              : visibleScreenings.map(entry => (
                <article key={entry.id} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {managedUsers.find(user => user.id === entry.userId)?.name || entry.userId} • {entry.instrumentTitle} • {entry.date}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    {entry.totalScore}/{entry.maxScore} • {entry.band} • {entry.recommendation}
                  </p>
                </article>
              ))}
          </section>
        </div>
      )}

      {activeTab === 'support-inbox' && (
        <SupportInboxPanel
          currentUser={currentUser}
          language={language}
          initialUserId={supportTargetUserId}
          realtimeVersion={supportRealtimeVersion}
          onUnreadCountChange={onSupportUnreadCountChange}
        />
      )}

      {activeTab === 'chats' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
            <div className="flex items-start gap-3">
              <Eye className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <h3 className="font-bold">{isBn ? 'সংবেদনশীল কথোপকথন • read-only access' : 'Sensitive conversations • read-only access'}</h3>
                <p className="mt-1 leading-relaxed">
                  {isBn
                    ? 'শুধু প্রয়োজন অনুযায়ী কথোপকথন দেখুন। প্রতিটি তালিকা ও chat-history access audit log-এ রেকর্ড হয়। এই প্যানেল থেকে chat সম্পাদনা বা মুছে ফেলা যায় না।'
                    : 'Review conversations only when needed. Every list and chat-history access is recorded in the audit log. Conversations cannot be edited or deleted from this panel.'}
                </p>
              </div>
            </div>
          </div>

          {chatHistoryError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              {chatHistoryError}
            </div>
          )}

          <div className="grid gap-5 xl:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.8fr)]">
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              <header className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-700">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{isBn ? 'কথোপকথন থাকা অ্যাকাউন্ট' : 'Accounts with conversations'}</h3>
                  <p className="mt-1 text-[11px] text-slate-500">{chatUsersTotal} {isBn ? 'টি অ্যাকাউন্ট' : 'accounts'}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={chatUsersPage <= 1 || chatUsersLoading}
                    onClick={() => setChatUsersPage(page => Math.max(1, page - 1))}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                    aria-label={isBn ? 'আগের অ্যাকাউন্ট পৃষ্ঠা' : 'Previous account page'}
                  >‹</button>
                  <span className="min-w-10 text-center text-[10px] text-slate-500">{chatUsersPage}/{Math.max(1, Math.ceil(chatUsersTotal / 20))}</span>
                  <button
                    type="button"
                    disabled={chatUsersPage >= Math.ceil(chatUsersTotal / 20) || chatUsersLoading}
                    onClick={() => setChatUsersPage(page => page + 1)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                    aria-label={isBn ? 'পরের অ্যাকাউন্ট পৃষ্ঠা' : 'Next account page'}
                  >›</button>
                </div>
              </header>
              <div className="max-h-[36rem] space-y-2 overflow-y-auto p-3">
                {chatUsersLoading && (
                  <p className="flex items-center gap-2 p-4 text-xs text-slate-500">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    {isBn ? 'অ্যাকাউন্ট লোড হচ্ছে...' : 'Loading accounts...'}
                  </p>
                )}
                {!chatUsersLoading && chatUsers.length === 0 && (
                  <p className="p-4 text-xs text-slate-500">{isBn ? 'কোনো সংরক্ষিত কথোপকথন পাওয়া যায়নি।' : 'No stored conversations found.'}</p>
                )}
                {chatUsers.map(user => (
                  <button
                    key={user.userId}
                    type="button"
                    onClick={() => {
                      setSelectedChatUser(user);
                      setChatSessionsPage(1);
                      setChatHistoryUser(null);
                      setChatSessions([]);
                    }}
                    className={`w-full rounded-2xl border p-3 text-left transition ${
                      selectedChatUser?.userId === user.userId
                        ? 'border-purple-300 bg-purple-50 dark:border-purple-700 dark:bg-purple-950/30'
                        : 'border-slate-100 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-500'
                    }`}
                  >
                    <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">{user.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-500">{user.email || user.userId}</span>
                    <span className="mt-2 block text-[10px] text-slate-500">
                      {user.sessionCount} {isBn ? 'টি conversation' : user.sessionCount === 1 ? 'conversation' : 'conversations'}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="min-h-72 rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800">
              {selectedChatUser ? (
                <>
                  <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-700">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">{chatHistoryUser?.name || selectedChatUser.name}</h3>
                      <p className="truncate text-[11px] text-slate-500">{chatHistoryUser?.email || selectedChatUser.email || selectedChatUser.userId}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">{chatSessionsTotal} {isBn ? 'টি conversation' : 'conversations'}</span>
                      <button
                        type="button"
                        disabled={chatSessionsPage <= 1 || chatSessionsLoading}
                        onClick={() => setChatSessionsPage(page => Math.max(1, page - 1))}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                        aria-label={isBn ? 'আগের conversation পৃষ্ঠা' : 'Previous conversation page'}
                      >‹</button>
                      <span className="min-w-10 text-center text-[10px] text-slate-500">{chatSessionsPage}/{Math.max(1, Math.ceil(chatSessionsTotal / 5))}</span>
                      <button
                        type="button"
                        disabled={chatSessionsPage >= Math.ceil(chatSessionsTotal / 5) || chatSessionsLoading}
                        onClick={() => setChatSessionsPage(page => page + 1)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                        aria-label={isBn ? 'পরের conversation পৃষ্ঠা' : 'Next conversation page'}
                      >›</button>
                    </div>
                  </header>
                  {chatSessionsLoading && (
                    <p className="flex items-center gap-2 py-6 text-xs text-slate-500">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      {isBn ? 'কথোপকথন লোড হচ্ছে...' : 'Loading conversations...'}
                    </p>
                  )}
                  {!chatSessionsLoading && chatSessions.length === 0 && (
                    <p className="py-6 text-xs text-slate-500">{isBn ? 'এই অ্যাকাউন্টে কোনো conversation নেই।' : 'This account has no conversations.'}</p>
                  )}
                  <div className="max-h-[40rem] space-y-4 overflow-y-auto pr-1">
                    {chatSessions.map(session => (
                      <article key={session.id} className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                        <h4 className="border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
                          {session.title}
                        </h4>
                        <div className="space-y-3 p-3">
                          {session.messages.map(message => (
                            <div key={message.id} className={`rounded-xl p-3 text-xs ${
                              message.role === 'user'
                                ? 'bg-purple-50 text-slate-800 dark:bg-purple-950/30 dark:text-slate-100'
                                : 'bg-slate-50 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200'
                            }`}>
                              <div className="mb-1 flex items-center justify-between gap-3 text-[10px] font-bold text-slate-500">
                                <span>{message.role === 'user' ? (isBn ? 'ব্যবহারকারী' : 'User') : 'MindCare Assistant'}</span>
                                <time>{message.timestamp}</time>
                              </div>
                              <p className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</p>
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-full min-h-64 flex-col items-center justify-center text-center text-slate-500">
                  <MessageSquare className="mb-3 h-8 w-8 text-purple-400" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{isBn ? 'একটি অ্যাকাউন্ট বেছে নিন' : 'Select an account'}</p>
                  <p className="mt-1 max-w-sm text-xs">{isBn ? 'নির্বাচিত ব্যবহারকারীর সংরক্ষিত কথোপকথন এখানে দেখা যাবে।' : 'Stored conversations for the selected account will appear here.'}</p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === 'knowledge' && (
            <div className="space-y-5">
              <form onSubmit={handleAddKnowledge} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {editingKnowledgeId
                      ? (isBn ? 'Knowledge card সম্পাদনা করুন' : 'Edit Mental Wellness Knowledge card')
                      : (isBn ? 'নতুন Mental Wellness Knowledge card যোগ করুন' : 'Add Mental Wellness Knowledge card')}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {isBn ? 'এই card Self-Care Library-তে প্রকাশিত হবে।' : 'Published cards will appear in the Self-Care Library.'}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {([
                    ['titleEn', 'English title', 'ইংরেজি শিরোনাম'],
                    ['titleBn', 'বাংলা title', 'বাংলা শিরোনাম'],
                    ['category', 'Category', 'ক্যাটাগরি'],
                  ] as const).map(([field, placeholderEn, placeholderBn]) => (
                    <input
                      key={field}
                      value={knowledgeForm[field]}
                      onChange={event => setKnowledgeForm(previous => ({ ...previous, [field]: event.target.value }))}
                      placeholder={isBn ? placeholderBn : placeholderEn}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    value={knowledgeForm.contentEn}
                    onChange={event => setKnowledgeForm(previous => ({ ...previous, contentEn: event.target.value }))}
                    placeholder="English wellness guidance"
                    rows={4}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <textarea
                    value={knowledgeForm.contentBn}
                    onChange={event => setKnowledgeForm(previous => ({ ...previous, contentBn: event.target.value }))}
                    placeholder="বাংলা wellness guidance"
                    rows={4}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                {knowledgeFormError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300" role="alert">
                    {knowledgeFormError}
                  </div>
                )}
                <button type="submit" className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition">
                  {editingKnowledgeId
                    ? (isBn ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save changes')
                    : (isBn ? 'Knowledge card প্রকাশ করুন' : 'Publish knowledge card')}
                </button>
                {editingKnowledgeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingKnowledgeId(null);
                      setKnowledgeForm({ titleEn: '', titleBn: '', contentEn: '', contentBn: '', category: 'Self-care' });
                    }}
                    className="ml-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                )}
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {knowledgeCards.map(card => (
                  <article key={card.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-emerald-600">{card.category}</span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{isBn ? card.titleBn : card.titleEn}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => startKnowledgeEdit(card)} className="text-[11px] font-bold text-emerald-600 hover:underline">
                          {isBn ? 'সম্পাদনা' : 'Edit'}
                        </button>
                        <button type="button" onClick={() => handleDeleteKnowledge(card.id)} className="text-[11px] font-bold text-rose-600 hover:underline">
                          {isBn ? 'মুছুন' : 'Delete'}
                        </button>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{isBn ? card.contentBn : card.contentEn}</p>
                  </article>
                ))}
              </div>
            </div>
      )}

      <AIKeysPanel currentUser={currentUser} language={language} isActive={activeTab === 'ai-keys'} />

      {activeTab !== 'website-guide' && activeTab !== 'website-summary' && activeTab !== 'website-features' && (
        <AdminSupportPanels
          currentUser={currentUser}
          language={language}
          isAboutActive={activeTab === 'about-team'}
          isCrisisActive={activeTab === 'crisis-helplines'}
          onOpenWebsiteGuide={() => setActiveTab('website-guide')}
          onOpenWebsiteSummary={() => setActiveTab('website-summary')}
          onOpenWebsiteFeatures={() => setActiveTab('website-features')}
        />
      )}
      {activeTab === 'website-guide' && (
        <Suspense
          fallback={(
            <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {isBn ? 'ওয়েবসাইট গাইড লোড হচ্ছে...' : 'Loading website guide...'}
            </p>
          )}
        >
          <AdminWebsiteProjectReport
            currentUser={currentUser}
            language={language}
            onBack={() => setActiveTab('about-team')}
          />
        </Suspense>
      )}
      {activeTab === 'website-summary' && (
        <Suspense
          fallback={(
            <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {isBn ? 'ওয়েবসাইটের সারাংশ লোড হচ্ছে...' : 'Loading website summary...'}
            </p>
          )}
        >
          <AdminWebsiteQuickSummary
            language={language}
            onBack={() => setActiveTab('about-team')}
          />
        </Suspense>
      )}
      {activeTab === 'website-features' && (
        <Suspense
          fallback={(
            <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {isBn ? 'ওয়েবসাইটের ফিচার লোড হচ্ছে...' : 'Loading website features...'}
            </p>
          )}
        >
          <AdminWebsiteFeatures
            language={language}
            onBack={() => setActiveTab('about-team')}
          />
        </Suspense>
      )}
      <DonationSettingsPanel currentUser={currentUser} language={language} isActive={activeTab === 'donations'} />
      <SiteThemePanel
       currentUser={currentUser}
       language={language}
       isActive={activeTab === 'website-colors'}
       currentTheme={siteTheme}
       onThemeApplied={onSiteThemeApplied}
      />

       {activeTab === 'activities' && (
        <div className="w-full min-w-0 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                {isBn ? 'কনটেন্ট লাইব্রেরি' : 'Content library'}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isBn ? 'অ্যাক্টিভিটি' : 'Activities'}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'ব্যবহারকারীদের জন্য দ্বিভাষিক self-care activity তৈরি ও প্রকাশ করুন।'
                  : 'Create and publish bilingual self-care activities for your users.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => document.getElementById('activity-title-en')?.focus()}
              title={isBn ? 'ফর্মে যান' : 'Jump to the form'}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Plus className="h-4 w-4" />
              {isBn ? 'Activity তৈরি করুন' : 'Create activity'}
            </button>
          </div>

          <form id="create-activity-form" onSubmit={handleAddActivity} className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="border-b border-slate-200 px-5 py-4 sm:px-7 dark:border-slate-700">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {isBn ? 'Activity-এর তথ্য' : 'Activity details'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {isBn ? 'ইংরেজি শিরোনাম ও বর্ণনা আবশ্যক। বাংলা তথ্য না দিলে ইংরেজি তথ্য ব্যবহার হবে।' : 'English title and description are required. English text is used if Bangla fields are left blank.'}
              </p>
            </div>

            <div className="min-w-0 space-y-7 p-4 sm:p-6 lg:p-7">
              <section aria-labelledby="activity-information-heading" className="min-w-0 space-y-4">
                <div>
                  <h4 id="activity-information-heading" className="text-sm font-semibold text-slate-900 dark:text-white">
                    {isBn ? 'Activity-এর শিরোনাম' : 'Activity information'}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? 'দুই ভাষার শিরোনাম যোগ করুন।' : 'Add a title in both languages.'}
                  </p>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-title-en" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'ইংরেজি শিরোনাম' : 'English title'} <span className="text-rose-600" aria-label={isBn ? 'আবশ্যক' : 'required'}>*</span>
                    </label>
                    <input
                      id="activity-title-en"
                      required
                      value={activityForm.titleEn}
                      onChange={event => updateActivityField('titleEn', event.target.value)}
                      onBlur={() => setActivityTouched(previous => ({ ...previous, titleEn: true }))}
                      placeholder={isBn ? 'যেমন: A gentle breathing pause' : 'e.g. A gentle breathing pause'}
                      aria-invalid={Boolean(titleEnError)}
                      aria-describedby={titleEnError ? 'activity-title-en-error' : undefined} 
                      className={`block h-11 w-full min-w-0 rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-emerald-900/40 ${titleEnError ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300 dark:border-slate-600'}`}
                    />
                    {titleEnError && <p id="activity-title-en-error" className="text-xs text-rose-600 dark:text-rose-400">{isBn ? 'ইংরেজি শিরোনাম লিখুন।' : 'Enter an English title.'}</p>}
                  </div>
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-title-bn" lang="bn" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'বাংলা শিরোনাম' : 'Bangla title'} <span className="font-normal text-slate-400">({isBn ? 'ঐচ্ছিক' : 'optional'})</span>
                    </label>
                    <input
                      id="activity-title-bn"
                      lang="bn"
                      value={activityForm.titleBn}
                      onChange={event => updateActivityField('titleBn', event.target.value)}
                      placeholder="যেমন: শান্ত শ্বাস-প্রশ্বাসের অনুশীলন"
                      className="block h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-emerald-900/40"
                    />
                  </div>
                </div>
              </section>

              <section aria-labelledby="activity-description-heading" className="min-w-0 space-y-4">
                <div>
                  <h4 id="activity-description-heading" className="text-sm font-semibold text-slate-900 dark:text-white">
                    {isBn ? 'Activity-এর বর্ণনা' : 'Activity description'}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? 'ব্যবহারকারী কীভাবে অনুশীলনটি করবেন তা সংক্ষেপে লিখুন।' : 'Briefly explain what the activity is and how to use it.'}
                  </p>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-description-en" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'ইংরেজি বর্ণনা' : 'English description'} <span className="text-rose-600" aria-label={isBn ? 'আবশ্যক' : 'required'}>*</span>
                    </label>
                    <textarea
                      id="activity-description-en"
                      required
                      rows={4}
                      value={activityForm.descriptionEn}
                      onChange={event => updateActivityField('descriptionEn', event.target.value)}
                      onBlur={() => setActivityTouched(previous => ({ ...previous, descriptionEn: true }))}
                      placeholder={isBn ? 'Explain the activity and how to begin.' : 'Explain the activity and how to begin.'}
                      aria-invalid={Boolean(descriptionEnError)}
                      aria-describedby={descriptionEnError ? 'activity-description-en-error' : undefined}
                      className={`block min-h-32 w-full min-w-0 resize-y rounded-xl border bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-emerald-900/40 ${descriptionEnError ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300 dark:border-slate-600'}`}
                    />
                    {descriptionEnError && <p id="activity-description-en-error" className="text-xs text-rose-600 dark:text-rose-400">{isBn ? 'ইংরেজি বর্ণনা লিখুন।' : 'Enter an English description.'}</p>}
                  </div>
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-description-bn" lang="bn" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'বাংলা বর্ণনা' : 'Bangla description'} <span className="font-normal text-slate-400">({isBn ? 'ঐচ্ছিক' : 'optional'})</span>
                    </label>
                    <textarea
                      id="activity-description-bn"
                      lang="bn"
                      rows={4}
                      value={activityForm.descriptionBn}
                      onChange={event => updateActivityField('descriptionBn', event.target.value)}
                      placeholder="অ্যাক্টিভিটিটি কী এবং কীভাবে শুরু করবেন তা লিখুন।"
                      className="block min-h-32 w-full min-w-0 resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-emerald-900/40"
                    />
                  </div>
                </div>
              </section>

              <section aria-labelledby="activity-settings-heading" className="min-w-0 space-y-4">
                <div>
                  <h4 id="activity-settings-heading" className="text-sm font-semibold text-slate-900 dark:text-white">
                    {isBn ? 'Activity-এর সেটিংস' : 'Activity settings'}
                  </h4>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'ক্যাটাগরি' : 'Category'} <span className="text-rose-600" aria-label={isBn ? 'আবশ্যক' : 'required'}>*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="activity-category"
                        required
                        value={activityForm.category}
                        onChange={event => updateActivityField('category', event.target.value)}
                        className="block h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:ring-emerald-900/40"
                      >
                        <option value="mindfulness">{isBn ? 'মননশীলতা' : 'Mindfulness'}</option>
                        <option value="breathing">{isBn ? 'শ্বাস-প্রশ্বাস' : 'Breathing'}</option>
                        <option value="grounding">{isBn ? 'গ্রাউন্ডিং' : 'Grounding'}</option>
                        <option value="relaxation">{isBn ? 'শিথিলকরণ' : 'Relaxation'}</option>
                        <option value="sleep">{isBn ? 'ঘুম' : 'Sleep'}</option>
                      </select>
                      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>
                  <div className="min-w-0 space-y-2">
                    <label htmlFor="activity-duration" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'সময়কাল' : 'Duration'} <span className="text-rose-600" aria-label={isBn ? 'আবশ্যক' : 'required'}>*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="activity-duration"
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={activityForm.durationMinutes}
                        onChange={event => updateActivityField('durationMinutes', event.target.value)}
                        onBlur={() => setActivityTouched(previous => ({ ...previous, durationMinutes: true }))}
                        aria-invalid={Boolean(durationMinutesError)}
                        aria-describedby={durationMinutesError ? 'activity-duration-error' : undefined}
                        className={`block h-11 w-full min-w-0 rounded-xl border bg-white px-3 pr-20 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:bg-slate-900 dark:text-white dark:focus:ring-emerald-900/40 ${durationMinutesError ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300 dark:border-slate-600'}`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                        {isBn ? 'মিনিট' : 'Minutes'}
                      </span>
                    </div>
                    {durationMinutesError && <p id="activity-duration-error" className="text-xs text-rose-600 dark:text-rose-400">{isBn ? 'কমপক্ষে ১ মিনিটের পূর্ণ সংখ্যা দিন।' : 'Enter a whole number of at least 1 minute.'}</p>}
                  </div>
                </div>
              </section>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="text-rose-600">*</span> {isBn ? 'আবশ্যক ঘর' : 'Required fields'}
              </p>
              <button
                type="submit"
                disabled={!isActivityFormValid || activityPublishing}
                aria-busy={activityPublishing}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {activityPublishing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {activityPublishing
                  ? (isBn ? 'প্রকাশ হচ্ছে…' : 'Publishing…')
                  : (isBn ? 'প্রকাশ করুন' : 'Publish activity')}
              </button>
            </div>
          </form>

          {activityPublishSuccess && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              <CheckCircle className="h-4 w-4 shrink-0" />
              {isBn ? 'Activity সফলভাবে প্রকাশিত হয়েছে।' : 'Activity published successfully.'}
            </div>
          )}
          {activityPublishError && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {activityPublishError}
            </div>
          )}

          <div className="w-full min-w-0 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{isBn ? 'প্রকাশিত custom activities' : 'Published custom activities'}</h3>
                <p className="mt-1 text-[11px] text-slate-500">{isBn ? 'ব্যবহারকারীরা MindCare Activities পেজে এগুলো দেখতে পাবেন।' : 'These activities are visible on the user-facing MindCare Activities page.'}</p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{activityItems.length} total</span>
            </div>
            {activityItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-700">
                <Sparkles className="mx-auto h-7 w-7 text-slate-300" />
                <p className="mt-2 text-xs text-slate-500">{isBn ? 'কোনো custom activity নেই।' : 'No custom activities yet.'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {activityItems.map(activity => (
              <article key={activity.id} className="min-w-0 space-y-2 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h4 className="min-w-0 break-words text-sm font-bold text-slate-900 dark:text-white">{isBn ? activity.titleBn : activity.titleEn}</h4>
                    <span className="text-[10px] font-bold uppercase text-emerald-600">{activity.category}</span>
                  </div>
                  </div>
                  <button type="button" onClick={() => handleDeleteActivity(activity.id)} className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 hover:underline dark:hover:bg-rose-950/30">
                    {isBn ? 'মুছুন' : 'Delete'}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{isBn ? activity.descriptionBn : activity.descriptionEn}</p>
                <p className="text-[10px] text-slate-400">{activity.durationMinutes} {isBn ? 'মিনিট' : 'minutes'} • Published</p>
              </article>
                ))}
              </div>
            )}
          </div>
          <section className="w-full min-w-0 overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="border-b border-slate-100 px-5 py-5 dark:border-slate-700">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">{isBn ? 'সাউন্ড লাইব্রেরি' : 'Sound library'}</p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{isBn ? 'Restful Ambient Soundscapes পরিচালনা' : 'Manage Restful Ambient Soundscapes'}</h3>
              <p className="mt-1 text-[11px] text-slate-500">{isBn ? 'সাউন্ড যোগ, সম্পাদনা, অডিও বদল বা মুছুন। সংরক্ষিত সাউন্ড সব ডিভাইসের Activities পেজে দেখা যাবে।' : 'Add, edit, replace audio, or remove soundscapes. Saved sounds are available on the Activities page across devices.'}</p>
            </div>
            <form id="soundscape-form" onSubmit={handleAddSoundscape} className="min-w-0 space-y-4 border-b border-slate-100 p-4 sm:p-5 dark:border-slate-700">
              {editingSoundscapeId && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                  <span>{isBn ? 'সাউন্ডস্কেপ সম্পাদনা হচ্ছে। নতুন অডিও না বাছলে বর্তমান সাউন্ড অপরিবর্তিত থাকবে।' : 'Editing this soundscape. Leave the audio empty to keep its current sound.'}</span>
                  <button type="button" onClick={cancelSoundscapeEdit} className="shrink-0 rounded-md px-2 py-1 font-semibold hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-indigo-900">
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{isBn ? 'ইংরেজি নাম' : 'English name'}</span>
                  <input id="soundscape-title-en" value={soundscapeForm.titleEn} onChange={event => setSoundscapeForm(previous => ({ ...previous, titleEn: event.target.value }))} placeholder="Rainforest ambience" className="block h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-indigo-900/40" />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{isBn ? 'বাংলা নাম' : 'Bangla name'}</span>
                  <input value={soundscapeForm.titleBn} onChange={event => setSoundscapeForm(previous => ({ ...previous, titleBn: event.target.value }))} placeholder="বৃষ্টিবনের শব্দ" className="block h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-indigo-900/40" />
                </label>
              </div>
              <label className="block space-y-1.5">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {isBn ? 'ডিভাইস থেকে অডিও ফাইল' : 'Audio file from your device'}
                  {editingSoundscapeId && <span className="font-normal text-slate-400"> ({isBn ? 'ঐচ্ছিক, বদলাতে চাইলে বাছুন' : 'optional; select to replace'})</span>}
                </span>
                <input
                  id="soundscape-audio-file"
                  type="file"
                  accept="audio/*"
                  onChange={event => {
                    setSoundscapeFormError(null);
                    setSoundscapeFile(event.target.files?.[0] || null);
                  }}
                  className="block w-full min-w-0 cursor-pointer rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 file:mr-2 file:max-w-full file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-[11px] file:font-bold file:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:file:bg-indigo-950/50 dark:file:text-indigo-300"
                />
                <span className="block text-[10px] text-slate-400">{isBn ? 'MP3, WAV, OGG, M4A বা সমর্থিত অডিও ফাইল • সর্বোচ্চ ৩ MB' : 'MP3, WAV, OGG, M4A, or supported audio • 3 MB maximum'}</span>
                {soundscapeFile && (
                  <span className="block truncate text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                    {soundscapeFile.name} · {(soundscapeFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                )}
              </label>
              {soundscapeFormError && <p role="alert" className="text-xs font-semibold text-rose-600">{soundscapeFormError}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={soundscapeUploading} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
                  {editingSoundscapeId ? <CheckCircle className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {soundscapeUploading
                    ? (isBn ? (editingSoundscapeId ? 'আপডেট হচ্ছে...' : 'আপলোড হচ্ছে...') : (editingSoundscapeId ? 'Saving changes...' : 'Uploading...'))
                    : (isBn ? (editingSoundscapeId ? 'পরিবর্তন সংরক্ষণ' : 'সাউন্ড আপলোড করুন') : (editingSoundscapeId ? 'Save changes' : 'Upload sound'))}
                </button>
                {editingSoundscapeId && (
                  <button type="button" onClick={cancelSoundscapeEdit} disabled={soundscapeUploading} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700">
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                )}
              </div>
            </form>
            <div className="min-w-0 space-y-2 p-4 sm:p-5">
              {ambientSoundscapes.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-700">{isBn ? 'কোনো soundscape নেই। নতুন audio যোগ করুন।' : 'No soundscapes yet. Add an audio sound above.'}</p>
              ) : ambientSoundscapes.map(soundscape => (
                <article key={soundscape.id} className="flex min-w-0 items-start justify-between gap-3 rounded-2xl border border-slate-200 p-3 sm:p-4 dark:border-slate-700">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{isBn ? soundscape.titleBn : soundscape.titleEn}</h4>
                    <p className="mt-1 break-all text-[10px] text-slate-500">
                      {soundscape.source === 'synth'
                        ? (isBn ? 'বিল্ট-ইন synthesized sound' : 'Built-in synthesized sound')
                        : soundscape.audioFileName || (isBn ? 'আপলোড করা অডিও' : 'Uploaded audio')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 self-center">
                    <button type="button" onClick={() => startSoundscapeEdit(soundscape)} className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-950/40" aria-label={isBn ? `${soundscape.titleBn} সম্পাদনা করুন` : `Edit ${soundscape.titleEn}`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    {(soundscape.source !== 'synth' || (
                      INITIAL_AMBIENT_SOUNDSCAPES.some(builtIn => builtIn.id === soundscape.id
                        && (builtIn.titleEn !== soundscape.titleEn || builtIn.titleBn !== soundscape.titleBn))
                    )) && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteSoundscape(soundscape.id)}
                        className={`shrink-0 rounded-lg p-2 transition focus-visible:outline focus-visible:outline-2 ${INITIAL_AMBIENT_SOUNDSCAPES.some(builtIn => builtIn.id === soundscape.id)
                          ? 'text-indigo-600 hover:bg-indigo-50 focus-visible:outline-indigo-600 dark:text-indigo-300 dark:hover:bg-indigo-950/40'
                          : 'text-rose-600 hover:bg-rose-50 focus-visible:outline-rose-600 dark:hover:bg-rose-950/40'}`}
                        aria-label={isBn
                          ? (INITIAL_AMBIENT_SOUNDSCAPES.some(builtIn => builtIn.id === soundscape.id) ? 'ডিফল্ট সাউন্ডস্কেপ ফিরিয়ে আনুন' : `${soundscape.titleBn} মুছুন`)
                          : (INITIAL_AMBIENT_SOUNDSCAPES.some(builtIn => builtIn.id === soundscape.id) ? 'Restore default soundscape' : `Remove ${soundscape.titleEn}`)}
                      >
                        {INITIAL_AMBIENT_SOUNDSCAPES.some(builtIn => builtIn.id === soundscape.id)
                          ? <RotateCcw className="h-4 w-4" />
                          : <Trash2 className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Screening Instruments Versioning */}
      {activeTab === 'instruments' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            {t.admin.assessmentMgmt}
          </h3>
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
            {isBn
              ? 'PHQ-9 ও GAD-7 validated tool। প্রশ্ন পরিবর্তনের আগে clinical review ও licensing নিশ্চিত করুন। Scoring এখানে পরিবর্তন করা যাবে না।'
              : 'PHQ-9 and GAD-7 are validated tools. Obtain clinical review and licensing before changing content; scoring is intentionally locked here.'}
          </div>

          <div className="space-y-3">
            {instrumentDrafts.map((inst) => (
              <div key={inst.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{inst.code}: {inst.titleEn}</span>
                    {inst.isStandardized ? (
                      <span className="px-2 py-0.2 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 text-[10px] font-bold">
                        Validated
                      </span>
                    ) : (
                      <span className="px-2 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 text-[10px] font-bold">
                        Custom
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {inst.licenseInfo} • {inst.questions.length} items • Bengali localized
                  </div>
                </div>
                <button type="button" onClick={() => setSelectedInstrumentId(inst.id)} className="text-emerald-600 font-bold text-xs">
                  {selectedInstrumentId === inst.id ? (isBn ? 'নির্বাচিত' : 'Selected') : (isBn ? 'সম্পাদনা' : 'Edit')}
                </button>
              </div>
            ))}
          </div>
          {(() => {
            const selected = instrumentDrafts.find(instrument => instrument.id === selectedInstrumentId);
            if (!selected) return null;
            return (
              <div className="border-t border-slate-200 dark:border-slate-700 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{selected.titleEn} {isBn ? 'প্রশ্নসমূহ' : 'questions'}</h4>
                  <div className="flex gap-2">
                    {!selected.isStandardized && (
                      <button type="button" onClick={() => addInstrumentQuestion(selected.id)} className="rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white">
                        + {isBn ? 'প্রশ্ন' : 'Add question'}
                      </button>
                    )}
                    <button type="button" onClick={saveInstrumentDrafts} className="rounded-xl border border-emerald-200 px-3 py-2 text-[11px] font-bold text-emerald-700">
                      {isBn ? 'সংরক্ষণ' : 'Save draft'}
                    </button>
                  </div>
                </div>
                {instrumentSaveMessage && (
                  <p role="status" className={`text-xs ${instrumentSaveMessage.toLowerCase().includes('saved') || instrumentSaveMessage.includes('সংরক্ষিত') ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'}`}>
                    {instrumentSaveMessage}
                  </p>
                )}
                {selected.questions.map(question => (
                  <div key={question.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-start">
                    <textarea value={question.textEn} onChange={event => updateInstrumentQuestion(selected.id, question.id, 'textEn', event.target.value)} rows={2} disabled={selected.isStandardized} className="admin-input disabled:opacity-60" aria-label="English question" />
                    <textarea value={question.textBn} onChange={event => updateInstrumentQuestion(selected.id, question.id, 'textBn', event.target.value)} rows={2} disabled={selected.isStandardized} className="admin-input disabled:opacity-60" aria-label="Bangla question" />
                    {!selected.isStandardized && <button type="button" onClick={() => deleteInstrumentQuestion(selected.id, question.id)} className="p-2 text-rose-600" aria-label="Delete question"><Trash2 className="w-4 h-4" /></button>}
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* Tab 4: Audit Logs (Master Prompt Page 14/17) */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            {t.admin.auditLogs}
          </h3>
          <p className="text-xs text-slate-500">
            {isBn ? 'অ্যাডমিন পরিবর্তন ও chat-history access-এর audit trail' : 'Audit trail of administrator changes and chat-history access'}
          </p>

          <div className="space-y-3">
            {auditEvents.map(aud => (
              <div key={aud.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {aud.action}
                  </span>
                  <span className="text-[10px] text-slate-400">{new Date(aud.timestamp).toLocaleString()}</span>
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  {isBn ? 'পরিচালিত রিসোর্স' : 'Managed resource'}: {aud.resourceType}
                  {aud.targetId ? ` • ${aud.targetId}` : ''}
                </div>
                {aud.details && Object.keys(aud.details).length > 0 && (
                  <div className="pt-2">
                    <div className="mb-1 font-semibold text-slate-700 dark:text-slate-300">
                      {isBn ? 'পরিবর্তনের বিস্তারিত' : 'Change details'}
                    </div>
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-white/70 p-3 font-mono text-[10px] text-slate-600 dark:bg-slate-900/40 dark:text-slate-300">
                      {JSON.stringify(aud.details, null, 2)}
                    </pre>
                  </div>
                )}
                <div className="text-[10px] text-slate-400">
                  {isBn ? 'পরিচালক' : 'Actor'}: <span className="font-semibold">{managedUsers.find(user => user.id === aud.actorId)?.name || aud.actorId}</span> • {aud.actorRole}
                </div>
              </div>
            ))}
            {auditEvents.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                {isBn ? 'এখনো কোনো admin পরিবর্তন রেকর্ড হয়নি।' : 'No administrator changes have been recorded yet.'}
              </p>
            )}
          </div>
        </div>
      )}
        </section>
      </div>
    </div>
  );
};
