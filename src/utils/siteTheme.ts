export interface SiteTheme {
  presetId: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceColor: string;
}

export interface SiteThemePreset extends SiteTheme {
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export const SITE_THEME_PRESETS: SiteThemePreset[] = [
  {
    presetId: 'mindful-garden',
    nameBn: 'Mindful Garden',
    nameEn: 'Mindful Garden',
    descriptionBn: 'MindCare-এর পরিচিত emerald, teal ও শান্ত সবুজাভ neutral।',
    descriptionEn: 'MindCare’s familiar emerald, teal, and calm green-tinted neutrals.',
    primaryColor: '#059669',
    secondaryColor: '#0f766e',
    accentColor: '#0e7490',
    surfaceColor: '#f2f8f5',
  },
  {
    presetId: 'ocean-calm',
    nameBn: 'Ocean Calm',
    nameEn: 'Ocean Calm',
    descriptionBn: 'বিশ্বাসযোগ্য blue, গভীর teal ও cool neutral-এর ভারসাম্য।',
    descriptionEn: 'A balanced combination of trustworthy blue, deep teal, and cool neutrals.',
    primaryColor: '#0284c7',
    secondaryColor: '#0f766e',
    accentColor: '#4f46e5',
    surfaceColor: '#f1f7fa',
  },
  {
    presetId: 'lavender-balance',
    nameBn: 'Lavender Balance',
    nameEn: 'Lavender Balance',
    descriptionBn: 'শান্ত violet, indigo ও হালকা lavender-tinted neutral।',
    descriptionEn: 'Calm violet, indigo, and lightly lavender-tinted neutrals.',
    primaryColor: '#7c3aed',
    secondaryColor: '#4f46e5',
    accentColor: '#0e7490',
    surfaceColor: '#f6f4fb',
  },
  {
    presetId: 'warm-sunrise',
    nameBn: 'Warm Sunrise',
    nameEn: 'Warm Sunrise',
    descriptionBn: 'উষ্ণ orange, berry ও নরম cream neutral—উজ্জ্বল কিন্তু সংযত।',
    descriptionEn: 'Warm orange, berry, and soft cream neutrals—bright but restrained.',
    primaryColor: '#c2410c',
    secondaryColor: '#be123c',
    accentColor: '#7c3aed',
    surfaceColor: '#fff7f0',
  },
];

export const DEFAULT_SITE_THEME: SiteTheme = SITE_THEME_PRESETS[0];

const SHADE_LIGHTNESS: Record<string, number> = {
  '50': 0.98,
  '100': 0.95,
  '200': 0.89,
  '300': 0.79,
  '400': 0.66,
  '500': 0.54,
  '600': 0.44,
  '700': 0.34,
  '800': 0.27,
  '900': 0.2,
  '950': 0.13,
};

const NEUTRAL_LIGHTNESS: Record<string, number> = {
  '50': 0.985,
  '100': 0.96,
  '200': 0.92,
  '300': 0.85,
  '400': 0.63,
  '500': 0.43,
  '600': 0.34,
  '700': 0.27,
  '800': 0.21,
  '900': 0.14,
  '950': 0.09,
};

const COLOR_SHADES = Object.keys(SHADE_LIGHTNESS);
const THEME_COLOR_FAMILIES = [
  'emerald', 'green',
  'teal', 'cyan',
  'blue', 'indigo', 'violet', 'purple',
  'slate', 'gray', 'zinc', 'neutral', 'stone',
];
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeSiteTheme(value: unknown): SiteTheme | null {
  if (!isRecord(value)) return null;
  const { presetId, primaryColor, secondaryColor, accentColor, surfaceColor } = value;
  if (
    typeof presetId !== 'string'
    || (presetId !== 'custom' && !SITE_THEME_PRESETS.some(preset => preset.presetId === presetId))
    || typeof primaryColor !== 'string'
    || !HEX_COLOR.test(primaryColor)
    || typeof secondaryColor !== 'string'
    || !HEX_COLOR.test(secondaryColor)
    || typeof accentColor !== 'string'
    || !HEX_COLOR.test(accentColor)
    || typeof surfaceColor !== 'string'
    || !HEX_COLOR.test(surfaceColor)
  ) return null;

  return {
    presetId,
    primaryColor,
    secondaryColor,
    accentColor,
    surfaceColor,
  };
}

export function readCachedSiteTheme(): SiteTheme {
  try {
    const saved = localStorage.getItem('mindcare_site_theme');
    return normalizeSiteTheme(saved ? JSON.parse(saved) as unknown : null) || DEFAULT_SITE_THEME;
  } catch {
    return DEFAULT_SITE_THEME;
  }
}

function hexToHsl(hex: string) {
  const red = parseInt(hex.slice(1, 3), 16) / 255;
  const green = parseInt(hex.slice(3, 5), 16) / 255;
  const blue = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  return { hue, saturation, lightness };
}

function hslToHex(hue: number, saturation: number, lightness: number) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const huePart = hue / 60;
  const secondary = chroma * (1 - Math.abs((huePart % 2) - 1));
  let red = 0;
  let green = 0;
  let blue = 0;

  if (huePart < 1) [red, green] = [chroma, secondary];
  else if (huePart < 2) [red, green] = [secondary, chroma];
  else if (huePart < 3) [green, blue] = [chroma, secondary];
  else if (huePart < 4) [green, blue] = [secondary, chroma];
  else if (huePart < 5) [red, blue] = [secondary, chroma];
  else [red, blue] = [chroma, secondary];

  const match = lightness - chroma / 2;
  const toHex = (channel: number) => Math.round((channel + match) * 255).toString(16).padStart(2, '0');
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function relativeLuminance(hex: string) {
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function isLightSurfaceColor(hex: string) {
  return HEX_COLOR.test(hex) && relativeLuminance(hex) >= 0.8;
}

function accessibleDarkShade(hue: number, saturation: number, start: number) {
  let lightness = start;
  while (lightness > 0.04) {
    const color = hslToHex(hue, saturation, lightness);
    if (1.05 / (relativeLuminance(color) + 0.05) >= 4.5) return lightness;
    lightness -= 0.01;
  }
  return 0.04;
}

function setColorScale(root: HTMLElement, families: string[], color: string, neutral = false) {
  const { hue, saturation } = hexToHsl(color);
  const shades: Record<string, number> = neutral ? { ...NEUTRAL_LIGHTNESS } : { ...SHADE_LIGHTNESS };
  const tint = neutral ? Math.min(saturation, 0.2) : saturation;
  if (!neutral) {
    shades['500'] = accessibleDarkShade(hue, tint, shades['500']);
    shades['600'] = accessibleDarkShade(hue, tint, shades['600']);
    shades['700'] = accessibleDarkShade(hue, tint, Math.min(shades['700'], shades['600'] - 0.04));
    shades['800'] = Math.max(0.05, shades['700'] - 0.08);
    shades['900'] = Math.max(0.04, shades['800'] - 0.08);
    shades['950'] = Math.max(0.03, shades['900'] - 0.07);
  }

  for (const family of families) {
    for (const [shade, lightness] of Object.entries(shades)) {
      root.style.setProperty(
        `--color-${family}-${shade}`,
        hslToHex(hue, tint, lightness),
      );
    }
  }

  return shades;
}

export function applySiteTheme(theme: SiteTheme, isDarkMode = false) {
  const root = document.documentElement;
  root.style.setProperty('--mc-page-bg', theme.surfaceColor);
  root.style.setProperty('--mc-page-bg-dark', '#0f172a');

  if (isDarkMode) {
    for (const family of THEME_COLOR_FAMILIES) {
      for (const shade of COLOR_SHADES) {
        root.style.removeProperty(`--color-${family}-${shade}`);
      }
    }

    const originalPrimary = getComputedStyle(root).getPropertyValue('--color-emerald-600').trim();
    if (originalPrimary) root.style.setProperty('--mc-primary-600', originalPrimary);
    else root.style.removeProperty('--mc-primary-600');
    return;
  }

  const primaryShades = setColorScale(root, ['emerald', 'green'], theme.primaryColor);
  setColorScale(root, ['teal', 'cyan'], theme.secondaryColor);
  setColorScale(root, ['blue', 'indigo', 'violet', 'purple'], theme.accentColor);
  setColorScale(
    root,
    ['slate', 'gray', 'zinc', 'neutral', 'stone'],
    theme.surfaceColor,
    true,
  );
  root.style.setProperty('--mc-page-bg', theme.surfaceColor);
  root.style.setProperty(
    '--mc-primary-600',
    hslToHex(hexToHsl(theme.primaryColor).hue, hexToHsl(theme.primaryColor).saturation, primaryShades['600']),
  );
}
