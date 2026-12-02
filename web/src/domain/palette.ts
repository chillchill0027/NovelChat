export interface AvatarPalette {
  bg: string;
  fg: string;
}

export const AVATAR_PALETTES: AvatarPalette[] = [
  { bg: 'var(--nc-avatar-0-bg)', fg: 'var(--nc-avatar-0-fg)' },
  { bg: 'var(--nc-avatar-1-bg)', fg: 'var(--nc-avatar-1-fg)' },
  { bg: 'var(--nc-avatar-2-bg)', fg: 'var(--nc-avatar-2-fg)' },
  { bg: 'var(--nc-avatar-3-bg)', fg: 'var(--nc-avatar-3-fg)' },
  { bg: 'var(--nc-avatar-4-bg)', fg: 'var(--nc-avatar-4-fg)' },
  { bg: 'var(--nc-avatar-5-bg)', fg: 'var(--nc-avatar-5-fg)' },
];

export function avatarPaletteFor(seed: string): AvatarPalette {
  const s = seed.trim();
  if (!s) return AVATAR_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  const idx = (hash & 0x7fffffff) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[idx];
}

export function favorColor(favor: number): string {
  if (favor >= 40) return 'var(--nc-cv-green)';
  if (favor >= 10) return 'var(--nc-tertiary)';
  if (favor <= -20) return 'var(--nc-cv-red)';
  if (favor < 0) return 'var(--nc-cv-orange)';
  return 'var(--nc-ink-2)';
}

export function trustColor(trust: number): string {
  if (trust >= 60) return 'var(--nc-cv-green)';
  if (trust >= 25) return 'var(--nc-primary)';
  return 'var(--nc-ink-2)';
}

export function formatFavor(favor: number): string {
  return favor >= 0 ? `+${favor}` : `${favor}`;
}

export function rankColor(rank: string): string {
  switch (rank.trim().toUpperCase()) {
    case 'A':
    case 'S':
    case 'SS':
    case 'SSS':
      return 'var(--nc-primary)';
    case 'B':
      return 'var(--nc-secondary)';
    case 'C':
      return 'var(--nc-tertiary)';
    case 'D':
      return 'var(--nc-cv-green)';
    default:
      return 'var(--nc-ink-2)';
  }
}
