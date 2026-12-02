import type { AppearanceSettings, ThemePresetId } from '../types/models';

export interface ResolvedPalette {
  id: ThemePresetId;
  isDark: boolean;
  canvas: string;
  surfaceLowest: string;
  surfaceLow: string;
  surfaceBase: string;
  surfaceHigh: string;
  surfaceHighest: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  hairline: string;
  userBubble: string;
  userBubbleBorder: string;
  proseRule: string;
  cvGreen: string;
  cvYellow: string;
  cvOrange: string;
  cvRed: string;
  errorContainer: string;
  onErrorContainer: string;
  glassBg: string;
  cardShadow: string;
  elevatedShadow: string;
  avatars: Array<{ bg: string; fg: string }>;
}

export interface ThemePresetMeta {
  id: Exclude<ThemePresetId, 'custom'>;
  name: string;
  tagline: string;
  isDark: boolean;
  palette: ResolvedPalette;
}

const DARK_SEMANTICS = {
  cvGreen: '#6ED49B',
  cvYellow: '#EAC86B',
  cvOrange: '#EE9F62',
  cvRed: '#F07B84',
  errorContainer: '#3B1B20',
  onErrorContainer: '#FFD9DC',
  cardShadow: '0 1px 2px rgba(0, 0, 0, 0.28)',
  elevatedShadow: '0 10px 30px rgba(0, 0, 0, 0.42)',
  avatars: [
    { bg: '#352B19', fg: '#F0CE86' },
    { bg: '#19322D', fg: '#84D9C0' },
    { bg: '#232A40', fg: '#AEBEF0' },
    { bg: '#34222D', fg: '#E8A4C4' },
    { bg: '#2D253C', fg: '#CBB0F5' },
    { bg: '#222F3A', fg: '#8CC5EA' },
  ],
};

const LIGHT_SEMANTICS = {
  cvGreen: '#18794E',
  cvYellow: '#9A6700',
  cvOrange: '#C05621',
  cvRed: '#C62828',
  errorContainer: '#FDECEC',
  onErrorContainer: '#7F1D1D',
  cardShadow: '0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)',
  elevatedShadow: '0 10px 28px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.05)',
  avatars: [
    { bg: '#F4E5C7', fg: '#7A4908' },
    { bg: '#D6EFE6', fg: '#135E4B' },
    { bg: '#DCE6FA', fg: '#264488' },
    { bg: '#F7DDE8', fg: '#8E2854' },
    { bg: '#E7DDF8', fg: '#532F8E' },
    { bg: '#D9EDF8', fg: '#1B5A7A' },
  ],
};

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'midnight_ink',
    name: '墨夜暖灯',
    tagline: 'OLED 暗色书房',
    isDark: true,
    palette: {
      id: 'midnight_ink',
      isDark: true,
      canvas: '#0E1014',
      surfaceLowest: '#090B0E',
      surfaceLow: '#15181F',
      surfaceBase: '#1B1F28',
      surfaceHigh: '#232834',
      surfaceHighest: '#2D3342',
      primary: '#E7C278',
      onPrimary: '#231904',
      primaryContainer: '#362B16',
      onPrimaryContainer: '#FBE2AC',
      secondary: '#B5C1E3',
      onSecondary: '#1B2338',
      secondaryContainer: '#252B3D',
      onSecondaryContainer: '#DCE4FA',
      tertiary: '#7AD0B8',
      onTertiary: '#0A2720',
      tertiaryContainer: '#17332C',
      onTertiaryContainer: '#B6F0DF',
      inkPrimary: '#ECEAE4',
      inkSecondary: '#A0A8B6',
      inkMuted: '#6E7686',
      hairline: '#292F3C',
      userBubble: '#222A3A',
      userBubbleBorder: '#333F56',
      proseRule: '#54472C',
      glassBg: 'rgba(14, 16, 20, 0.82)',
      ...DARK_SEMANTICS,
    },
  },
  {
    id: 'warm_paper',
    name: '宣纸日光',
    tagline: 'Apple Books 护眼',
    isDark: false,
    palette: {
      id: 'warm_paper',
      isDark: false,
      canvas: '#F6F2EA',
      surfaceLowest: '#FCFAF5',
      surfaceLow: '#EFE9DD',
      surfaceBase: '#FFFDF9',
      surfaceHigh: '#EAE3D5',
      surfaceHighest: '#E0D7C6',
      primary: '#8B4E0C',
      onPrimary: '#FFFFFF',
      primaryContainer: '#F3E3C8',
      onPrimaryContainer: '#4E2B03',
      secondary: '#4B5C78',
      onSecondary: '#FFFFFF',
      secondaryContainer: '#E2E8F2',
      onSecondaryContainer: '#223149',
      tertiary: '#1B735C',
      onTertiary: '#FFFFFF',
      tertiaryContainer: '#D7EEE6',
      onTertiaryContainer: '#0C4032',
      inkPrimary: '#1F1B16',
      inkSecondary: '#5F584D',
      inkMuted: '#8B8275',
      hairline: '#E4DCCD',
      userBubble: '#EFE5D3',
      userBubbleBorder: '#DECDB1',
      proseRule: '#C9A875',
      glassBg: 'rgba(246, 242, 234, 0.84)',
      ...LIGHT_SEMANTICS,
    },
  },
  {
    id: 'google_daylight',
    name: '晴空纯净',
    tagline: 'Google M3 浅色',
    isDark: false,
    palette: {
      id: 'google_daylight',
      isDark: false,
      canvas: '#F6F8FC',
      surfaceLowest: '#FFFFFF',
      surfaceLow: '#EDF2FA',
      surfaceBase: '#FFFFFF',
      surfaceHigh: '#E3EAF6',
      surfaceHighest: '#D7E0F0',
      primary: '#1A73E8',
      onPrimary: '#FFFFFF',
      primaryContainer: '#D3E3FD',
      onPrimaryContainer: '#041E49',
      secondary: '#52607A',
      onSecondary: '#FFFFFF',
      secondaryContainer: '#E3E9F5',
      onSecondaryContainer: '#1D293D',
      tertiary: '#0F766E',
      onTertiary: '#FFFFFF',
      tertiaryContainer: '#D2F0EC',
      onTertiaryContainer: '#083D38',
      inkPrimary: '#1F2329',
      inkSecondary: '#5A6270',
      inkMuted: '#838C9C',
      hairline: '#DFE5F0',
      userBubble: '#E4EEFD',
      userBubbleBorder: '#C7DCFC',
      proseRule: '#93B9F4',
      glassBg: 'rgba(246, 248, 252, 0.84)',
      ...LIGHT_SEMANTICS,
    },
  },
  {
    id: 'forest_slate',
    name: '松烟青墨',
    tagline: '暗色翡翠松林',
    isDark: true,
    palette: {
      id: 'forest_slate',
      isDark: true,
      canvas: '#0B1311',
      surfaceLowest: '#070D0B',
      surfaceLow: '#111C19',
      surfaceBase: '#162420',
      surfaceHigh: '#1F302B',
      surfaceHighest: '#293D37',
      primary: '#72D1B4',
      onPrimary: '#06241B',
      primaryContainer: '#15362C',
      onPrimaryContainer: '#B4F1DD',
      secondary: '#A9C5D9',
      onSecondary: '#142633',
      secondaryContainer: '#1D2F3A',
      onSecondaryContainer: '#D3E7F5',
      tertiary: '#E3C27D',
      onTertiary: '#261C06',
      tertiaryContainer: '#362C17',
      onTertiaryContainer: '#FBE4B1',
      inkPrimary: '#E7EFEA',
      inkSecondary: '#94ABA2',
      inkMuted: '#637A72',
      hairline: '#22342E',
      userBubble: '#1A2D28',
      userBubbleBorder: '#2C463F',
      proseRule: '#2F5C4E',
      glassBg: 'rgba(11, 19, 17, 0.84)',
      ...DARK_SEMANTICS,
    },
  },
  {
    id: 'cinnabar_scroll',
    name: '朱砂古卷',
    tagline: '宋刻古籍宣纸',
    isDark: false,
    palette: {
      id: 'cinnabar_scroll',
      isDark: false,
      canvas: '#F3ECE1',
      surfaceLowest: '#FBF7F0',
      surfaceLow: '#EAE0D0',
      surfaceBase: '#FCF8F2',
      surfaceHigh: '#E4D8C6',
      surfaceHighest: '#D9CBB6',
      primary: '#B23A2B',
      onPrimary: '#FFFFFF',
      primaryContainer: '#F6DCD7',
      onPrimaryContainer: '#56150D',
      secondary: '#495E6D',
      onSecondary: '#FFFFFF',
      secondaryContainer: '#DFEAEE',
      onSecondaryContainer: '#1F303C',
      tertiary: '#286E5C',
      onTertiary: '#FFFFFF',
      tertiaryContainer: '#D6ECE5',
      onTertiaryContainer: '#0F3D32',
      inkPrimary: '#261E18',
      inkSecondary: '#65584D',
      inkMuted: '#918275',
      hairline: '#DFD3C2',
      userBubble: '#F2E2DB',
      userBubbleBorder: '#E3C5BA',
      proseRule: '#C98376',
      glassBg: 'rgba(243, 236, 225, 0.85)',
      ...LIGHT_SEMANTICS,
    },
  },
];

export const CHROME_CUSTOM_SEEDS: Array<{ hex: string; name: string }> = [
  { hex: '#1A73E8', name: '晴空蓝' },
  { hex: '#6750A4', name: '丁香紫' },
  { hex: '#00897B', name: '青瓷绿' },
  { hex: '#C87D18', name: '暖琥珀' },
  { hex: '#D81B60', name: '莓果红' },
  { hex: '#3949AB', name: '群青蓝' },
  { hex: '#E65100', name: '落日橙' },
  { hex: '#2E7D32', name: '竹叶青' },
  { hex: '#00838F', name: '深湖蓝' },
  { hex: '#B71C1C', name: '绯朱红' },
  { hex: '#7B1FA2', name: '绛紫' },
  { hex: '#455A64', name: '青岩灰' },
];

export function defaultAppearance(): AppearanceSettings {
  return {
    preset: 'midnight_ink',
    custom_seed: '#1A73E8',
    custom_mode: 'dark',
    reading_font: 'sans',
    reading_size: 'standard',
  };
}

export function normalizeHexColor(input: string, fallback = '#1A73E8'): string {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) return `#${clean.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const expanded = clean
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHexColor(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [((h * 60) % 360 + 360) % 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Material You / Google Chrome-style tonal palette derivation from ANY seed hex color.
 * Generates harmonious low-chroma tinted surfaces, accessible primary/container pairs,
 * and analogous/split-complementary secondary & tertiary accents.
 */
export function deriveCustomPalette(seedHex: string, isDark: boolean): ResolvedPalette {
  const safeHex = normalizeHexColor(seedHex);
  const [r, g, b] = hexToRgb(safeHex);
  const [h, rawS] = rgbToHsl(r, g, b);
  const isNeutral = rawS < 8;
  const neutralS = isNeutral ? 4 : clamp(rawS * 0.22, 7, 18);
  const accentS = isNeutral ? 14 : clamp(rawS, 44, 84);
  const secH = (h + 32) % 360;
  const tertH = (h + 150) % 360;

  if (isDark) {
    const canvas = hslToHex(h, neutralS, 7.2);
    return {
      id: 'custom',
      isDark: true,
      canvas,
      surfaceLowest: hslToHex(h, neutralS, 4.8),
      surfaceLow: hslToHex(h, clamp(neutralS + 2, 4, 20), 10.6),
      surfaceBase: hslToHex(h, clamp(neutralS + 3, 4, 22), 13.8),
      surfaceHigh: hslToHex(h, clamp(neutralS + 4, 5, 24), 17.8),
      surfaceHighest: hslToHex(h, clamp(neutralS + 5, 6, 26), 22.5),
      primary: hslToHex(h, clamp(accentS, 42, 86), 73),
      onPrimary: hslToHex(h, clamp(accentS * 0.65, 20, 62), 11),
      primaryContainer: hslToHex(h, clamp(accentS * 0.56, 20, 56), 22),
      onPrimaryContainer: hslToHex(h, clamp(accentS * 0.78, 35, 88), 89),
      secondary: hslToHex(secH, clamp(accentS * 0.55, 20, 58), 76),
      onSecondary: hslToHex(secH, 30, 14),
      secondaryContainer: hslToHex(secH, clamp(accentS * 0.34, 14, 38), 21),
      onSecondaryContainer: hslToHex(secH, 45, 88),
      tertiary: hslToHex(tertH, clamp(accentS * 0.6, 28, 62), 70),
      onTertiary: hslToHex(tertH, 35, 12),
      tertiaryContainer: hslToHex(tertH, clamp(accentS * 0.42, 18, 42), 19),
      onTertiaryContainer: hslToHex(tertH, 55, 86),
      inkPrimary: hslToHex(h, isNeutral ? 3 : 10, 92.5),
      inkSecondary: hslToHex(h, isNeutral ? 4 : 11, 68),
      inkMuted: hslToHex(h, isNeutral ? 4 : 10, 48),
      hairline: hslToHex(h, clamp(neutralS + 4, 6, 22), 21.5),
      userBubble: hslToHex(h, clamp(accentS * 0.38, 14, 38), 19.5),
      userBubbleBorder: hslToHex(h, clamp(accentS * 0.42, 18, 44), 30),
      proseRule: hslToHex(h, clamp(accentS * 0.48, 18, 50), 38),
      glassBg: hexToRgba(canvas, 0.84),
      ...DARK_SEMANTICS,
    };
  }

  const canvas = hslToHex(h, clamp(neutralS * 1.15, 5, 24), 96.6);
  // Adjust lightness slightly for warm yellow/green hues so primary text stays high contrast on white
  const warmHueShift = h >= 42 && h <= 165 ? 36 : 42;
  return {
    id: 'custom',
    isDark: false,
    canvas,
    surfaceLowest: '#FFFFFF',
    surfaceLow: hslToHex(h, clamp(neutralS * 1.25, 6, 26), 93.4),
    surfaceBase: hslToHex(h, clamp(neutralS * 0.55, 2, 12), 99.4),
    surfaceHigh: hslToHex(h, clamp(neutralS * 1.35, 7, 28), 90.2),
    surfaceHighest: hslToHex(h, clamp(neutralS * 1.4, 8, 30), 86.2),
    primary: hslToHex(h, clamp(accentS, 44, 82), warmHueShift),
    onPrimary: '#FFFFFF',
    primaryContainer: hslToHex(h, clamp(accentS * 0.72, 32, 82), 90),
    onPrimaryContainer: hslToHex(h, clamp(accentS * 0.75, 35, 80), 20),
    secondary: hslToHex(secH, clamp(accentS * 0.42, 18, 46), 40),
    onSecondary: '#FFFFFF',
    secondaryContainer: hslToHex(secH, clamp(accentS * 0.4, 18, 46), 91),
    onSecondaryContainer: hslToHex(secH, 36, 20),
    tertiary: hslToHex(tertH, clamp(accentS * 0.58, 28, 62), 34),
    onTertiary: '#FFFFFF',
    tertiaryContainer: hslToHex(tertH, clamp(accentS * 0.5, 24, 54), 90),
    onTertiaryContainer: hslToHex(tertH, 45, 18),
    inkPrimary: hslToHex(h, isNeutral ? 4 : 16, 13.5),
    inkSecondary: hslToHex(h, isNeutral ? 4 : 12, 38),
    inkMuted: hslToHex(h, isNeutral ? 4 : 10, 54),
    hairline: hslToHex(h, clamp(neutralS * 1.1, 6, 22), 85.5),
    userBubble: hslToHex(h, clamp(accentS * 0.55, 22, 62), 92.2),
    userBubbleBorder: hslToHex(h, clamp(accentS * 0.48, 20, 54), 82),
    proseRule: hslToHex(h, clamp(accentS * 0.5, 22, 54), 70),
    glassBg: hexToRgba(canvas, 0.85),
    ...LIGHT_SEMANTICS,
  };
}

export function resolvePalette(
  appearance: AppearanceSettings,
  systemPrefersDark: boolean,
): ResolvedPalette {
  if (appearance.preset === 'custom') {
    const isDark =
      appearance.custom_mode === 'system'
        ? systemPrefersDark
        : appearance.custom_mode === 'dark';
    return deriveCustomPalette(appearance.custom_seed, isDark);
  }
  const preset = THEME_PRESETS.find((p) => p.id === appearance.preset);
  return (preset ?? THEME_PRESETS[0]).palette;
}

const PROSE_FONT_STACKS = {
  sans: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "MiSans", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif',
  serif: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", Georgia, serif',
};

const PROSE_METRICS = {
  compact: { size: '15px', lh: '26px', sizeLg: '15.5px', lhLg: '27px' },
  standard: { size: '16.5px', lh: '29px', sizeLg: '17px', lhLg: '30px' },
  comfortable: { size: '18px', lh: '32px', sizeLg: '18.5px', lhLg: '33px' },
};

export function applyAppearanceToDocument(appearance: AppearanceSettings): ResolvedPalette {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const p = resolvePalette(appearance, prefersDark);

  if (typeof document === 'undefined') return p;
  const root = document.documentElement;
  root.style.colorScheme = p.isDark ? 'dark' : 'light';
  root.dataset.theme = appearance.preset;
  root.dataset.mode = p.isDark ? 'dark' : 'light';

  const vars: Record<string, string> = {
    '--nc-canvas': p.canvas,
    '--nc-surface-lowest': p.surfaceLowest,
    '--nc-surface-low': p.surfaceLow,
    '--nc-surface': p.surfaceBase,
    '--nc-surface-high': p.surfaceHigh,
    '--nc-surface-highest': p.surfaceHighest,
    '--nc-primary': p.primary,
    '--nc-on-primary': p.onPrimary,
    '--nc-primary-container': p.primaryContainer,
    '--nc-on-primary-container': p.onPrimaryContainer,
    '--nc-secondary': p.secondary,
    '--nc-on-secondary': p.onSecondary,
    '--nc-secondary-container': p.secondaryContainer,
    '--nc-on-secondary-container': p.onSecondaryContainer,
    '--nc-tertiary': p.tertiary,
    '--nc-on-tertiary': p.onTertiary,
    '--nc-tertiary-container': p.tertiaryContainer,
    '--nc-on-tertiary-container': p.onTertiaryContainer,
    '--nc-ink': p.inkPrimary,
    '--nc-ink-2': p.inkSecondary,
    '--nc-ink-3': p.inkMuted,
    '--nc-hairline': p.hairline,
    '--nc-bubble': p.userBubble,
    '--nc-bubble-border': p.userBubbleBorder,
    '--nc-prose-rule': p.proseRule,
    '--nc-cv-green': p.cvGreen,
    '--nc-cv-yellow': p.cvYellow,
    '--nc-cv-orange': p.cvOrange,
    '--nc-cv-red': p.cvRed,
    '--nc-error-container': p.errorContainer,
    '--nc-on-error-container': p.onErrorContainer,
    '--nc-glass': p.glassBg,
    '--nc-card-shadow': p.cardShadow,
    '--nc-elevated-shadow': p.elevatedShadow,
    '--nc-prose-font': PROSE_FONT_STACKS[appearance.reading_font] ?? PROSE_FONT_STACKS.sans,
    '--nc-prose-size': (PROSE_METRICS[appearance.reading_size] ?? PROSE_METRICS.standard).size,
    '--nc-prose-lh': (PROSE_METRICS[appearance.reading_size] ?? PROSE_METRICS.standard).lh,
    '--nc-prose-size-lg': (PROSE_METRICS[appearance.reading_size] ?? PROSE_METRICS.standard).sizeLg,
    '--nc-prose-lh-lg': (PROSE_METRICS[appearance.reading_size] ?? PROSE_METRICS.standard).lhLg,
  };

  p.avatars.forEach((av, idx) => {
    vars[`--nc-avatar-${idx}-bg`] = av.bg;
    vars[`--nc-avatar-${idx}-fg`] = av.fg;
  });

  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', p.canvas);
  }
  return p;
}

const APPEARANCE_CACHE_KEY = 'novelchat_appearance_v1';

export function readCachedAppearance(): AppearanceSettings {
  try {
    const raw = localStorage.getItem(APPEARANCE_CACHE_KEY);
    if (!raw) return defaultAppearance();
    const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
    return {
      ...defaultAppearance(),
      ...parsed,
      custom_seed: normalizeHexColor(parsed.custom_seed ?? '#1A73E8'),
    };
  } catch {
    return defaultAppearance();
  }
}

export function writeCachedAppearance(appearance: AppearanceSettings): void {
  try {
    localStorage.setItem(APPEARANCE_CACHE_KEY, JSON.stringify(appearance));
  } catch {
    // Ignore private-mode storage errors
  }
}
