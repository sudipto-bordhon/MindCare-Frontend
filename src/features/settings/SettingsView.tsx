import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, 
  User as UserIcon, 
  Lock, 
  Download, 
  Trash2, 
  AlertTriangle, 
  Check, 
  Sparkles,
  Info
} from 'lucide-react';
import { User, ConsentSettings, Language, AgeBand } from '../../types';
import { translations } from '../../data/translations';

interface SettingsViewProps {
  currentUser: User | null;
  consent: ConsentSettings;
  onUpdateConsent: (updated: Partial<ConsentSettings>) => void;
  onUpdateUser: (updatedUser: Partial<User>) => Promise<void>;
  onDeleteAccount: (password: string) => Promise<void>;
  onExportAllData: () => void;
  language: Language;
  onRequireAuth: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  consent,
  onUpdateConsent,
  onUpdateUser,
  onDeleteAccount,
  onExportAllData,
  language,
  onRequireAuth,
}) => {
  const t = translations[language];
  const isBn = language === 'bn';

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [ageBand, setAgeBand] = useState<AgeBand>(currentUser?.ageBand || 'adult');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [showDeletePrompt, setShowDeletePrompt] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    setName(currentUser?.name || '');
    setEmail(currentUser?.email || '');
    setAgeBand(currentUser?.ageBand || 'adult');
  }, [currentUser?.id, currentUser?.name, currentUser?.email, currentUser?.ageBand]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setProfileSaving(true);
    setProfileError(null);
    setSavedSuccess(false);
    try {
      await onUpdateUser({ name, email, ageBand });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Profile settings could not be saved.');
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t.settings.subtitle}
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{isBn ? 'প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে।' : 'Profile settings saved successfully.'}</span>
        </div>
      )}
      {profileError && (
        <div role="alert" className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs font-semibold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {profileError}
        </div>
      )}

      {/* Profile & Age Safeguarding Policy*/}
      <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
          <UserIcon className="w-5 h-5 text-emerald-600" />
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            {t.settings.profileSection}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.settings.name}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!currentUser}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.settings.email}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!currentUser}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.settings.ageBand}
            </label>
            <select
              value={ageBand}
              onChange={(e) => setAgeBand(e.target.value as AgeBand)}
              disabled={!currentUser}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="child_teen">{isBn ? 'শিশু / কিশোর (১৮ বছরের নিচে - বিশেষ সুরক্ষা)' : 'Child / Teen (<18 - Guardian Safeguards)'}</option>
              <option value="young_adult">{isBn ? 'তরুণ প্রাপ্তবয়স্ক (১৮ - ২৪ বছর)' : 'Young Adult (18 - 24 years)'}</option>
              <option value="adult">{isBn ? 'প্রাপ্তবয়স্ক (২৫ - ৫৯ বছর)' : 'Adult (25 - 59 years)'}</option>
              <option value="senior">{isBn ? 'প্রবীণ (৬০+ বছর)' : 'Senior (60+ years)'}</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              {t.settings.ageNotice}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={profileSaving}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition"
        >
          {profileSaving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : t.settings.saveSettings}
        </button>
      </form>

      {/* Chatbot & Consent Governance */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
          <ShieldCheck className="w-5 h-5 text-purple-600" />
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            {t.settings.privacySection}
          </h2>
        </div>

        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          {t.settings.chatAdminReviewNotice}
        </p>

        <div className="space-y-4">
          {/* Chatbot Memory Consent */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4">
            <div>
              <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                {t.settings.aiMemory}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {t.settings.aiMemoryDesc}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
              <input
                type="checkbox"
                checked={consent.aiMemoryConsent}
                onChange={(e) => {
                  if (!currentUser) {
                    onRequireAuth();
                    return;
                  }
                  onUpdateConsent({ aiMemoryConsent: e.target.checked });
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
            </label>
          </div>

        </div>
      </div>

      {/* Section 3: Data Management & Export / Deletion (Section 7) */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
          <Lock className="w-5 h-5 text-blue-600" />
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            {t.settings.dataManagement}
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => currentUser ? onExportAllData() : onRequireAuth()}
            className="flex-1 py-3 px-4 rounded-2xl border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>{t.settings.downloadData}</span>
          </button>

          {!showDeletePrompt ? (
            <button
              onClick={() => currentUser ? setShowDeletePrompt(true) : onRequireAuth()}
              className="py-3 px-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center justify-center gap-2 transition"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>{t.settings.deleteAccount}</span>
            </button>
          ) : (
            <div className="w-full space-y-2 bg-rose-50 p-3 rounded-2xl border border-rose-300 dark:bg-rose-950/80 dark:border-rose-800 animate-fade-in">
              <p className="text-[11px] font-bold text-rose-800 dark:text-rose-200">
                {isBn ? 'স্থায়ীভাবে সব মুছতে বর্তমান password দিন:' : 'Enter your current password to permanently delete all data:'}
              </p>
              <input
                type="password"
                autoComplete="current-password"
                value={deletePassword}
                onChange={event => {
                  setDeletePassword(event.target.value);
                  setDeleteError(null);
                }}
                aria-label={isBn ? 'বর্তমান password' : 'Current password'}
                className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-rose-800 dark:bg-slate-900 dark:text-white"
              />
              {deleteError && <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300">{deleteError}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!deletePassword || deletingAccount}
                  onClick={async () => {
                    setDeletingAccount(true);
                    setDeleteError(null);
                    try {
                      await onDeleteAccount(deletePassword);
                      setShowDeletePrompt(false);
                    } catch (error) {
                      setDeleteError(error instanceof Error ? error.message : 'Account data could not be deleted.');
                    } finally {
                      setDeletingAccount(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs disabled:opacity-50"
                >
                  {deletingAccount ? (isBn ? 'মুছছে...' : 'Deleting...') : (isBn ? 'হ্যাঁ, মুছুন' : 'Confirm deletion')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeletePrompt(false);
                    setDeletePassword('');
                    setDeleteError(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
