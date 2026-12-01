import React, { useEffect, useState } from 'react';
import { CheckCircle, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type { Language, User } from '../../types';
import { apiUrl } from '../../utils/api';

type AIProvider = 'gemini' | 'openai' | 'groq';

interface AdminAIKeyInfo {
  id: string;
  masked: string;
  source: 'admin' | 'environment';
}

interface AdminAIProviderSettings {
  keys: AdminAIKeyInfo[];
  useEnvironmentKeys: boolean;
  environmentConfigured: boolean;
  activeKeyId: string | null;
  preferredKeyId: string | null;
}

type AdminAIProviders = Record<AIProvider, AdminAIProviderSettings>;

interface AIKeysPanelProps {
  currentUser: User | null;
  language: Language;
  isActive: boolean;
}

export const AIKeysPanel: React.FC<AIKeysPanelProps> = ({ currentUser, language, isActive }) => {
  const isBn = language === 'bn';
  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-admin-token': currentUser?.adminToken || '',
  };

  const [aiKeyProviders, setAIKeyProviders] = useState<AdminAIProviders>({
    gemini: { keys: [], useEnvironmentKeys: true, environmentConfigured: false, activeKeyId: null, preferredKeyId: null },
    openai: { keys: [], useEnvironmentKeys: true, environmentConfigured: false, activeKeyId: null, preferredKeyId: null },
    groq: { keys: [], useEnvironmentKeys: true, environmentConfigured: false, activeKeyId: null, preferredKeyId: null },
  });
  const [aiKeyInputs, setAIKeyInputs] = useState<Record<AIProvider, string>>({ gemini: '', openai: '', groq: '' });
  const [aiKeysLoading, setAIKeysLoading] = useState(false);
  const [aiKeysSaving, setAIKeysSaving] = useState<AIProvider | null>(null);
  const [aiKeysError, setAIKeysError] = useState('');
  const [aiKeysSaved, setAIKeysSaved] = useState<AIProvider | null>(null);
  const [editingAdminKeyId, setEditingAdminKeyId] = useState<string | null>(null);
  const [adminKeyDraft, setAdminKeyDraft] = useState('');
  useEffect(() => {
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'super_admin') return;
    const controller = new AbortController();
    const loadAIKeySettings = async () => {
      setAIKeysLoading(true);
      try {
        const response = await fetch(apiUrl('/api/admin/ai-keys'), {
          headers: adminHeaders,
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load AI key settings.');
        if (!data.providers?.gemini || !data.providers?.openai || !data.providers?.groq) {
          throw new Error('The AI key settings response was invalid.');
        }
        setAIKeyProviders(data.providers as AdminAIProviders);
        setAIKeysError('');
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setAIKeysError(error instanceof Error
          ? error.message
          : (isBn ? 'AI key settings লোড করা যায়নি।' : 'Unable to load AI key settings.'));
      } finally {
        if (!controller.signal.aborted) setAIKeysLoading(false);
      }
    };

    void loadAIKeySettings();
    return () => controller.abort();
  }, [currentUser?.role, currentUser?.adminToken, isBn]);

  const addAIProviderKeys = async (provider: AIProvider) => {
    const keys = aiKeyInputs[provider].split(/[\r\n,]+/).map(key => key.trim()).filter(Boolean);
    const maxKeys = provider === 'groq' ? 30 : 10;
    if (keys.length === 0) {
      setAIKeysError(isBn ? 'কমপক্ষে একটি API key দিন।' : 'Enter at least one API key.');
      return;
    }
    if (keys.length > maxKeys) {
      setAIKeysError(isBn
        ? `${provider === 'groq' ? 'Groq' : 'এই provider'}-এর জন্য একবারে সর্বোচ্চ ${maxKeys}টি key যোগ করা যাবে।`
        : `Add no more than ${maxKeys} keys at once for ${provider}.`);
      return;
    }
    setAIKeysSaving(provider);
    setAIKeysError('');
    setAIKeysSaved(null);
    try {
      const response = await fetch(apiUrl('/api/admin/ai-keys'), {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ provider, keys }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save AI keys.');
      setAIKeyProviders(data.providers as AdminAIProviders);
      setAIKeyInputs(previous => ({ ...previous, [provider]: '' }));
      setAIKeysSaved(provider);
    } catch (error) {
      setAIKeysError(error instanceof Error
        ? error.message
        : (isBn ? 'API key সংরক্ষণ করা যায়নি।' : 'Unable to save API keys.'));
    } finally {
      setAIKeysSaving(null);
    }
  };

  const updateAIEnvironmentKeySetting = async (provider: AIProvider, enabled: boolean) => {
    setAIKeysSaving(provider);
    setAIKeysError('');
    setAIKeysSaved(null);
    try {
      const response = await fetch(apiUrl('/api/admin/ai-keys'), {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ provider, useEnvironmentKeys: enabled }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to update environment key setting.');
      setAIKeyProviders(data.providers as AdminAIProviders);
      setAIKeysSaved(provider);
    } catch (error) {
      setAIKeysError(error instanceof Error
        ? error.message
        : (isBn ? 'Environment key সেটিং পরিবর্তন করা যায়নি।' : 'Unable to update environment key setting.'));
    } finally {
      setAIKeysSaving(null);
    }
  };

  const setPreferredAIProviderKey = async (provider: AIProvider, key: AdminAIKeyInfo) => {
    setAIKeysSaving(provider);
    setAIKeysError('');
    setAIKeysSaved(null);
    try {
      const response = await fetch(apiUrl('/api/admin/ai-keys'), {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ provider, preferredKeyId: key.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to change the preferred API key.');
      setAIKeyProviders(data.providers as AdminAIProviders);
      setAIKeysSaved(provider);
    } catch (error) {
      setAIKeysError(error instanceof Error
        ? error.message
        : (isBn ? 'সক্রিয় API key বদলানো যায়নি।' : 'Unable to change the preferred API key.'));
    } finally {
      setAIKeysSaving(null);
    }
  };

  const replaceAIProviderKey = async (provider: AIProvider, keyId: string) => {
    const key = adminKeyDraft.trim();
    if (!key) {
      setAIKeysError(isBn ? 'নতুন API key দিন।' : 'Enter the replacement API key.');
      return;
    }
    setAIKeysSaving(provider);
    setAIKeysError('');
    setAIKeysSaved(null);
    try {
      const response = await fetch(apiUrl(`/api/admin/ai-keys/${provider}/${encodeURIComponent(keyId)}`), {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({ key }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to replace the API key.');
      setAIKeyProviders(data.providers as AdminAIProviders);
      setEditingAdminKeyId(null);
      setAdminKeyDraft('');
      setAIKeysSaved(provider);
    } catch (error) {
      setAIKeysError(error instanceof Error
        ? error.message
        : (isBn ? 'API key বদলানো যায়নি।' : 'Unable to replace the API key.'));
    } finally {
      setAIKeysSaving(null);
    }
  };

  const deleteAIProviderKey = async (provider: AIProvider, key: AdminAIKeyInfo) => {
    if (!window.confirm(isBn ? 'এই API key মুছে ফেলবেন?' : 'Remove this API key?')) return;
    setAIKeysSaving(provider);
    setAIKeysError('');
    setAIKeysSaved(null);
    try {
      const response = await fetch(apiUrl(`/api/admin/ai-keys/${provider}/${encodeURIComponent(key.id)}`), {
        method: 'DELETE',
        headers: adminHeaders,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to remove the API key.');
      setAIKeyProviders(data.providers as AdminAIProviders);
      setAIKeysSaved(provider);
    } catch (error) {
      setAIKeysError(error instanceof Error
        ? error.message
        : (isBn ? 'API key মুছে ফেলা যায়নি।' : 'Unable to remove the API key.'));
    } finally {
      setAIKeysSaving(null);
    }
  };

  return (
    <div className="space-y-6" hidden={!isActive}>
      <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-7">
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isBn ? 'একাধিক API key পরিচালনা' : 'Manage multiple API keys'}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {isBn
            ? 'একাধিক key যোগ করুন এবং “এখন ব্যবহার” দিয়ে পছন্দের key বাছুন। limit বা অন্য error হলে key-টি সাময়িক বিরতিতে যাবে, পরের key ও অন্য provider চেষ্টা হবে। সফল key cache-এ রাখা হয়। সম্পূর্ণ key আর দেখানো হয় না; database-এ encryption করা থাকে।'
            : 'Add multiple keys and choose one with “Use this key”. A key that hits a quota or other error is temporarily cooled down, then the next key and other provider are tried. Successful keys are cached. Full keys are never shown again and are encrypted in the database.'}
        </p>
      </div>

      {aiKeysError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          {aiKeysError}
        </p>
      )}
      {aiKeysLoading && (
        <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
          {isBn ? 'API key সেটিংস লোড হচ্ছে...' : 'Loading API key settings...'}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {([
          ['gemini', 'Google Gemini'],
          ['openai', 'OpenAI'],
          ['groq', 'Groq'],
        ] as const).map(([provider, providerLabel]) => {
          const settings = aiKeyProviders[provider];
          const maxKeys = provider === 'groq' ? 30 : 10;
          return (
            <section key={provider} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{providerLabel}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? `${settings.keys.length}টি key কনফিগার করা` : `${settings.keys.length} key(s) configured`}
                  </p>
                </div>
                {(settings.activeKeyId || settings.preferredKeyId) && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <CheckCircle className="h-3 w-3" />
                    {isBn ? 'পছন্দের key আগে, ব্যর্থ হলে fallback' : 'Preferred key first, with fallback'}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {settings.keys.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700">
                    {isBn ? 'কোনো key যোগ করা হয়নি।' : 'No keys configured yet.'}
                  </p>
                ) : settings.keys.map(key => {
                  const environmentKeyDisabled = key.source === 'environment' && !settings.useEnvironmentKeys;
                  return (
                    <div key={key.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${environmentKeyDisabled ? 'border-slate-100 opacity-50 dark:border-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>
                      {editingAdminKeyId === key.id ? (
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <input
                            type="password"
                            value={adminKeyDraft}
                            onChange={event => setAdminKeyDraft(event.target.value)}
                            autoComplete="new-password"
                            placeholder={isBn ? 'নতুন API key লিখুন' : 'Enter replacement API key'}
                            className="admin-input min-w-0 flex-1 bg-white font-mono text-xs dark:bg-slate-900"
                          />
                          <button type="button" onClick={() => void replaceAIProviderKey(provider, key.id)} disabled={aiKeysSaving !== null} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                            {isBn ? 'বদলান' : 'Replace'}
                          </button>
                          <button type="button" onClick={() => { setEditingAdminKeyId(null); setAdminKeyDraft(''); }} disabled={aiKeysSaving !== null} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">
                            {isBn ? 'বাতিল' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">{key.masked}</p>
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              {key.source === 'environment'
                                ? (isBn ? '.env থেকে' : 'From backend environment')
                                : (isBn ? 'Admin Panel থেকে' : 'Added in Admin Panel')}
                              {settings.preferredKeyId === key.id && ` · ${isBn ? 'পছন্দের key' : 'preferred key'}`}
                              {settings.activeKeyId === key.id && ` · ${isBn ? 'সর্বশেষ সফল' : 'last successful'}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {settings.preferredKeyId !== key.id && (
                              <button
                                type="button"
                                onClick={() => void setPreferredAIProviderKey(provider, key)}
                                disabled={aiKeysSaving !== null || environmentKeyDisabled}
                                className="rounded-lg px-2.5 py-2 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                              >
                                {isBn ? 'এখন ব্যবহার' : 'Use this key'}
                              </button>
                            )}
                            {key.source === 'admin' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => { setEditingAdminKeyId(key.id); setAdminKeyDraft(''); }}
                                  disabled={aiKeysSaving !== null}
                                  className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50 dark:text-indigo-300 dark:hover:bg-indigo-950/40"
                                  aria-label={isBn ? 'API key বদলান' : 'Replace API key'}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteAIProviderKey(provider, key)}
                                  disabled={aiKeysSaving !== null}
                                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {isBn ? 'মুছুন' : 'Remove'}
                                </button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.useEnvironmentKeys}
                  disabled={aiKeysSaving !== null || !settings.environmentConfigured}
                  onChange={event => void updateAIEnvironmentKeySetting(provider, event.target.checked)}
                  className="mt-0.5 accent-emerald-600"
                />
                <span>
                  {isBn ? 'backend .env-এর key-গুলো fallback হিসেবে ব্যবহার করুন' : 'Use backend .env keys as fallback'}
                  {!settings.environmentConfigured && (
                    <span className="mt-0.5 block text-[10px] text-slate-400">
                      {isBn ? 'backend .env-এ এই provider-এর key পাওয়া যায়নি।' : 'No key for this provider was found in backend .env.'}
                    </span>
                  )}
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isBn ? 'নতুন API key (প্রতি লাইনে একটি)' : 'New API keys (one per line)'}
                </span>
                <textarea
                  value={aiKeyInputs[provider]}
                  onChange={event => setAIKeyInputs(previous => ({ ...previous, [provider]: event.target.value }))}
                  rows={provider === 'groq' ? 8 : 3}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={isBn ? 'প্রতি লাইনে একটি key পেস্ট করুন' : 'Paste one key per line'}
                  className="admin-input w-full resize-y bg-white font-mono text-xs dark:bg-slate-900"
                />
                <span className="block text-[10px] text-slate-400">
                  {isBn
                    ? `একবারে সর্বোচ্চ ${maxKeys}টি যোগ করা যাবে${provider === 'groq' ? ' (Groq-এ মোট সর্বোচ্চ ৩০টি)' : ''}; full key পুনরায় দেখানো হবে না।${provider === 'groq' ? ' Groq model: openai/gpt-oss-20b.' : ''}`
                    : `Add up to ${maxKeys} at once${provider === 'groq' ? ' (maximum 30 Groq keys total)' : ''}. Full keys cannot be viewed again.${provider === 'groq' ? ' Groq model: openai/gpt-oss-20b.' : ''}`}
                </span>
              </label>
              <button
                type="button"
                onClick={() => void addAIProviderKeys(provider)}
                disabled={aiKeysSaving !== null || !aiKeyInputs[provider].trim()}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {aiKeysSaving === provider ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {aiKeysSaving === provider
                  ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...')
                  : (isBn ? 'Key যোগ ও সংরক্ষণ' : 'Add and save keys')}
              </button>
              {aiKeysSaved === provider && (
                <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {isBn ? 'সেটিংস সংরক্ষিত হয়েছে।' : 'Settings saved successfully.'}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
