import React, { useEffect, useState } from 'react';
import { CheckCircle2, Palette, RefreshCw, Save, SwatchBook } from 'lucide-react';
import type { Language, User } from '../../types';
import { apiUrl } from '../../utils/api';
import {
  isLightSurfaceColor,
  normalizeSiteTheme,
  SITE_THEME_PRESETS,
  SiteTheme,
} from '../../utils/siteTheme';

interface SiteThemePanelProps {
  currentUser: User | null;
  language: Language;
  isActive: boolean;
  currentTheme: SiteTheme;
  onThemeApplied: (theme: SiteTheme) => void;
}

type ThemeColorField = 'primaryColor' | 'secondaryColor' | 'accentColor' | 'surfaceColor';
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export const SiteThemePanel: React.FC<SiteThemePanelProps> = ({
  currentUser,
  language,
  isActive,
  currentTheme,
  onThemeApplied,
}) => {
  const isBn = language === 'bn';
  const [draft, setDraft] = useState<SiteTheme>(currentTheme);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  useEffect(() => {
    if (!isActive || !canManage) return;
    const controller = new AbortController();
    const loadTheme = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(apiUrl('/api/admin/site-theme'), {
          headers: { 'x-admin-token': currentUser?.adminToken || '' },
          signal: controller.signal,
        });
        const data = await response.json() as { error?: string; theme?: unknown };
        if (!response.ok) throw new Error(data.error || 'Unable to load website colors.');
        const loadedTheme = normalizeSiteTheme(data.theme);
        if (!loadedTheme) throw new Error('The saved website color settings are invalid.');
        setDraft(loadedTheme);
        onThemeApplied(loadedTheme);
        setSaved(false);
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        setError(cause instanceof Error
          ? cause.message
          : (isBn ? 'ওয়েবসাইটের color settings লোড করা যায়নি।' : 'Unable to load website color settings.'));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadTheme();
    return () => controller.abort();
  }, [isActive, canManage, currentUser?.adminToken, isBn, onThemeApplied]);

  const updateColor = (field: ThemeColorField, value: string) => {
    setDraft(previous => ({ ...previous, presetId: 'custom', [field]: value }));
    setSaved(false);
    setError('');
  };

  const applyPreset = (preset: SiteTheme) => {
    setDraft(preset);
    setSaved(false);
    setError('');
  };

  const saveTheme = async () => {
    if (!canManage) return;
    if (![draft.primaryColor, draft.secondaryColor, draft.accentColor, draft.surfaceColor]
      .every(color => HEX_COLOR_PATTERN.test(color))) {
      setError(isBn
        ? 'প্রতিটি রং #RRGGBB format-এ লিখুন।'
        : 'Enter each color in #RRGGBB format.');
      return;
    }
    if (!isLightSurfaceColor(draft.surfaceColor)) {
      setError(isBn
        ? 'Page background খুব dark। লেখা পড়ার সুবিধার জন্য হালকা surface color বেছে নিন।'
        : 'The page background is too dark. Choose a light surface color to keep text readable.');
      return;
    }

    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const response = await fetch(apiUrl('/api/admin/site-theme'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': currentUser?.adminToken || '',
        },
        body: JSON.stringify(draft),
      });
      const data = await response.json() as { error?: string; theme?: unknown };
      if (!response.ok) throw new Error(data.error || 'Website colors could not be saved.');
      const savedTheme = normalizeSiteTheme(data.theme);
      if (!savedTheme) throw new Error('The server returned invalid website color settings.');
      setDraft(savedTheme);
      onThemeApplied(savedTheme);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error
        ? cause.message
        : (isBn ? 'রঙের settings সংরক্ষণ করা যায়নি।' : 'Unable to save color settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (!isActive || !canManage) return null;

  const colorFields: Array<{ id: ThemeColorField; labelBn: string; labelEn: string }> = [
    { id: 'primaryColor', labelBn: 'প্রধান রং', labelEn: 'Primary color' },
    { id: 'secondaryColor', labelBn: 'দ্বিতীয় রং', labelEn: 'Secondary color' },
    { id: 'accentColor', labelBn: 'Accent রং', labelEn: 'Accent color' },
    { id: 'surfaceColor', labelBn: 'Page background', labelEn: 'Page background' },
  ];
  const areColorsValid = colorFields.every(field => HEX_COLOR_PATTERN.test(draft[field.id]));

  return (
    <section className="space-y-6" aria-labelledby="site-theme-heading">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-900 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            <Palette className="h-6 w-6 text-emerald-200" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">
              {isBn ? 'Global design settings' : 'Global design settings'}
            </p>
            <h2 id="site-theme-heading" className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              {isBn ? 'পুরো ওয়েবসাইটের রং' : 'Website-wide colors'}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-200">
              {isBn
                ? 'একটি palette বেছে নিন অথবা নিজের color combination তৈরি করুন। Save করলে সব page-এর light mode-এ theme প্রযোজ্য হবে; dark mode-এর original color অপরিবর্তিত থাকবে।'
                : 'Choose a palette or create your own combination. Saving applies it across all pages in light mode; dark mode keeps MindCare’s original colors.'}
            </p>
          </div>
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {isBn ? 'নতুন color theme পুরো website-এ সংরক্ষিত ও প্রয়োগ হয়েছে।' : 'The new color theme has been saved and applied across the website.'}
        </p>
      )}

      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {isBn ? 'প্রস্তাবিত color combination' : 'Recommended color combinations'}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isBn
              ? 'শান্ত, professional ও পড়তে আরামদায়ক palette—যেকোনোটি বেছে নিয়ে পরে custom করতে পারবেন।'
              : 'Calm, professional, readable palettes—choose one and customize it afterward.'}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {SITE_THEME_PRESETS.map(preset => {
            const selected = draft.presetId === preset.presetId;
            return (
              <button
                key={preset.presetId}
                type="button"
                onClick={() => applyPreset(preset)}
                aria-pressed={selected}
                className={`rounded-2xl border p-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  selected
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 dark:border-emerald-500 dark:bg-emerald-950/30'
                    : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-emerald-800'
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="font-bold text-slate-900 dark:text-white">{isBn ? preset.nameBn : preset.nameEn}</span>
                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />}
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-300">
                  {isBn ? preset.descriptionBn : preset.descriptionEn}
                </span>
                <span className="mt-3 flex items-center gap-2" aria-label={isBn ? 'Palette color preview' : 'Palette color preview'}>
                  {[preset.primaryColor, preset.secondaryColor, preset.accentColor, preset.surfaceColor].map(color => (
                    <span key={color} className="h-7 flex-1 rounded-lg border border-black/10" style={{ backgroundColor: color }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <div className="mb-4 flex items-center gap-2">
            <SwatchBook className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-extrabold text-slate-900 dark:text-white">
              {isBn ? 'নিজের color combination' : 'Customize the color combination'}
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {colorFields.map(field => (
              <label key={field.id} className="flex min-h-16 items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <input
                  type="color"
                  value={draft[field.id]}
                  onChange={event => updateColor(field.id, event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                  aria-label={isBn ? field.labelBn : field.labelEn}
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{isBn ? field.labelBn : field.labelEn}</span>
                  <input
                    type="text"
                    value={draft[field.id]}
                    onChange={event => updateColor(field.id, event.target.value)}
                    maxLength={7}
                    spellCheck={false}
                    aria-label={`${isBn ? field.labelBn : field.labelEn} HEX`}
                    placeholder="#059669"
                    className="mt-1 w-24 rounded-md border border-slate-200 bg-white px-1.5 py-1 font-mono text-xs uppercase text-slate-700 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                  />
                </span>
              </label>
            ))}
          </div>
          {!areColorsValid && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-300">
              {isBn ? 'প্রতিটি HEX রং #RRGGBB format-এ দিন।' : 'Enter every HEX color in #RRGGBB format.'}
            </p>
          )}
          <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
            {isBn
              ? 'প্রধান/secondary/accent রং থেকে light mode-এর color shades তৈরি হয়। Dark mode-এর original palette এবং error/crisis (লাল/rose), warning (amber) রং অপরিবর্তিত থাকে।'
              : 'Primary/secondary/accent colors generate the light-mode shades. Dark mode keeps its original palette; error/crisis (red/rose) and warning (amber) colors also stay unchanged.'}
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{isBn ? 'Theme preview' : 'Theme preview'}</h3>
          </div>
          <div className="p-4" style={{ backgroundColor: draft.surfaceColor }}>
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-extrabold" style={{ color: draft.primaryColor }}>MindCare</span>
                <span className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white" style={{ backgroundColor: draft.secondaryColor }}>
                  {isBn ? 'Wellness' : 'Wellness'}
                </span>
              </div>
              <p className="mt-4 text-sm font-bold text-slate-900">{isBn ? 'আপনার সুস্থতার যাত্রা' : 'Your wellness journey'}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">{isBn ? 'একটি শান্ত, সহজ ও সহায়ক interface।' : 'A calm, clear, supportive interface.'}</p>
              <button type="button" className="mt-4 rounded-lg px-3 py-2 text-xs font-bold text-white" style={{ backgroundColor: draft.primaryColor }}>
                {isBn ? 'চালিয়ে যান' : 'Continue'}
              </button>
              <span className="ml-2 inline-block h-7 w-7 rounded-lg align-middle" style={{ backgroundColor: draft.accentColor }} aria-label="Accent color preview" />
            </div>
          </div>
        </div>
      </section>

      {!isLightSurfaceColor(draft.surfaceColor) && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          {isBn ? 'পড়তে সুবিধার জন্য Page background হালকা রঙের হওয়া প্রয়োজন।' : 'The page background must be light enough to keep text readable.'}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-slate-700">
        <button
          type="button"
          onClick={() => {
            setDraft(currentTheme);
            setError('');
            setSaved(false);
          }}
          disabled={saving || loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {isBn ? 'পরিবর্তন বাতিল' : 'Discard changes'}
        </button>
        <button
          type="button"
          onClick={() => void saveTheme()}
          disabled={saving || loading || !areColorsValid || !isLightSurfaceColor(draft.surfaceColor)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {saving || loading ? <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
          {saving
            ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...')
            : loading
              ? (isBn ? 'লোড হচ্ছে...' : 'Loading...')
              : (isBn ? 'Save ও পুরো website-এ প্রয়োগ করুন' : 'Save and apply site-wide')}
        </button>
      </div>
    </section>
  );
};
