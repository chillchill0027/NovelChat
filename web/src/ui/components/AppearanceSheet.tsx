import { useEffect, useState } from 'react';
import { Check, Monitor, Moon, Palette, Pipette, Sun, Type } from 'lucide-react';
import {
  CHROME_CUSTOM_SEEDS,
  deriveCustomPalette,
  normalizeHexColor,
  THEME_PRESETS,
} from '../../domain/theme';
import type {
  AppearanceSettings,
  CustomThemeMode,
  ReadingFont,
  ReadingSize,
} from '../../types/models';
import { ModalSheet } from './ModalSheet';

interface AppearanceControlsProps {
  value: AppearanceSettings;
  onChange: (next: AppearanceSettings) => void;
  showReadingPreview?: boolean;
}

/**
 * Google Chrome-style Theme & Color Customizer + Apple Books-style Reading Typography panel.
 * Embeddable inside both AppearanceSheet (Lobby/Chat) and ApiSetupScreen.
 */
export function AppearanceControls({
  value,
  onChange,
  showReadingPreview = true,
}: AppearanceControlsProps) {
  const [hexDraft, setHexDraft] = useState(value.custom_seed);

  useEffect(() => {
    setHexDraft(value.custom_seed);
  }, [value.custom_seed]);

  const customPreviewDark =
    value.custom_mode === 'system'
      ? typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
      : value.custom_mode === 'dark';
  const customPalette = deriveCustomPalette(value.custom_seed, customPreviewDark);

  const commitSeed = (raw: string) => {
    setHexDraft(raw);
    const cleaned = raw.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(cleaned)) {
      const normalized = normalizeHexColor(cleaned);
      onChange({ ...value, preset: 'custom', custom_seed: normalized });
    }
  };

  return (
    <div className="space-y-5">
      {/* Recommended Themes + Chrome-Style Custom Swatch Grid */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
            <Palette className="h-3.5 w-3.5 text-accent" />
            <span>配色主题</span>
          </span>
          <span className="text-[11px] text-ink-3">
            {value.preset === 'custom'
              ? `自定义 · ${value.custom_seed}`
              : THEME_PRESETS.find((p) => p.id === value.preset)?.name}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {THEME_PRESETS.map((preset) => {
            const active = value.preset === preset.id;
            const p = preset.palette;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...value, preset: preset.id })}
                className={`group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-all ${
                  active
                    ? 'bg-accent-soft ring-2 ring-accent'
                    : 'bg-surface-low hover:bg-surface-high'
                }`}
              >
                {/* Google Chrome-style 3-zone split theme circle */}
                <div className="relative h-11 w-11 overflow-hidden rounded-full shadow-inner ring-1 ring-black/15">
                  <div className="h-1/2 w-full" style={{ backgroundColor: p.primary }} />
                  <div className="flex h-1/2 w-full">
                    <div className="h-full w-1/2" style={{ backgroundColor: p.canvas }} />
                    <div className="h-full w-1/2" style={{ backgroundColor: p.primaryContainer }} />
                  </div>
                  {active && (
                    <span
                      className="absolute inset-0 flex items-center justify-center bg-black/25"
                      aria-hidden="true"
                    >
                      <Check className="h-4 w-4 text-white drop-shadow" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div
                    className={`truncate text-xs font-semibold ${
                      active ? 'text-on-accent-soft' : 'text-ink'
                    }`}
                  >
                    {preset.name}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-ink-3">{preset.tagline}</div>
                </div>
              </button>
            );
          })}

          {/* Chrome-Style Custom Theme Swatch */}
          <button
            type="button"
            onClick={() => onChange({ ...value, preset: 'custom' })}
            className={`group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-all ${
              value.preset === 'custom'
                ? 'bg-accent-soft ring-2 ring-accent'
                : 'bg-surface-low hover:bg-surface-high'
            }`}
          >
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full shadow-inner ring-1 ring-black/15">
              {value.preset === 'custom' ? (
                <>
                  <div className="absolute inset-0 flex flex-col">
                    <div className="h-1/2 w-full" style={{ backgroundColor: customPalette.primary }} />
                    <div className="flex h-1/2 w-full">
                      <div className="h-full w-1/2" style={{ backgroundColor: customPalette.canvas }} />
                      <div
                        className="h-full w-1/2"
                        style={{ backgroundColor: customPalette.primaryContainer }}
                      />
                    </div>
                  </div>
                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/35 text-white">
                    <Pipette className="h-3.5 w-3.5" />
                  </span>
                </>
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #EA4335, #FBBC05, #34A853, #4285F4, #9C27B0, #EA4335)',
                  }}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface text-ink shadow">
                    <Pipette className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div
                className={`truncate text-xs font-semibold ${
                  value.preset === 'custom' ? 'text-on-accent-soft' : 'text-ink'
                }`}
              >
                自定义颜色
              </div>
              <div className="mt-0.5 truncate text-[10px] text-ink-3">像 Chrome 一样调色</div>
            </div>
          </button>
        </div>
      </div>

      {/* Custom Color Studio (visible when Custom selected) */}
      {value.preset === 'custom' && (
        <div className="space-y-4 rounded-2xl bg-surface-low p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">自定义主题工坊</span>
            <div className="grid grid-cols-3 gap-0.5 rounded-full bg-surface p-0.5">
              {(
                [
                  ['light', '浅色', Sun],
                  ['dark', '深色', Moon],
                  ['system', '自动', Monitor],
                ] as [CustomThemeMode, string, typeof Sun][]
              ).map(([modeKey, label, Icon]) => {
                const active = value.custom_mode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => onChange({ ...value, preset: 'custom', custom_mode: modeKey })}
                    className={`inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? 'bg-accent text-on-accent shadow-sm'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12 Quick Chrome Material You Seed Dots */}
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
            {CHROME_CUSTOM_SEEDS.map((s) => {
              const selected = normalizeHexColor(value.custom_seed) === s.hex;
              return (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => onChange({ ...value, preset: 'custom', custom_seed: s.hex })}
                  title={s.name}
                  aria-label={s.name}
                  className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                    selected ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : 'ring-1 ring-black/15'
                  }`}
                  style={{ backgroundColor: s.hex }}
                >
                  {selected && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>

          {/* Continuous Native Color Wheel + Hex Field */}
          <div className="flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
            <label className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-2 ring-hairline">
              <input
                type="color"
                value={normalizeHexColor(value.custom_seed)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    preset: 'custom',
                    custom_seed: normalizeHexColor(e.target.value),
                  })
                }
                aria-label="选择任意主题色"
                className="h-14 w-14 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-ink-2">任意取色（自动生成和谐色阶）</div>
              <div className="mt-0.5 text-[10px] text-ink-3">
                点击左侧色盘自由取色，或直接输入 Hex 色值
              </div>
            </div>
            <input
              type="text"
              value={hexDraft}
              onChange={(e) => commitSeed(e.target.value)}
              maxLength={7}
              spellCheck={false}
              aria-label="十六进制色值"
              className="w-24 rounded-lg bg-surface px-2.5 py-1.5 text-center font-mono text-xs font-semibold text-ink ring-1 ring-hairline outline-none focus:ring-accent"
            />
          </div>
        </div>
      )}

      {/* Apple Books-style Reading Typography Controls */}
      <div className="space-y-3 rounded-2xl bg-surface-low p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
          <Type className="h-3.5 w-3.5 text-accent" />
          <span>阅读排版（Apple Books 风格）</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] text-ink-3">正文字体</div>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-surface p-1">
              {(
                [
                  ['sans', '黑体无衬线'],
                  ['serif', '宋体书卷风'],
                ] as [ReadingFont, string][]
              ).map(([fontKey, label]) => {
                const active = value.reading_font === fontKey;
                return (
                  <button
                    key={fontKey}
                    type="button"
                    onClick={() => onChange({ ...value, reading_font: fontKey })}
                    className={`rounded-full py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-accent text-on-accent shadow-sm'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                    style={
                      fontKey === 'serif'
                        ? { fontFamily: '"Songti SC", "STSong", "Noto Serif CJK SC", serif' }
                        : undefined
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] text-ink-3">正文字号</div>
            <div className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
              {(
                [
                  ['compact', '紧凑'],
                  ['standard', '标准'],
                  ['comfortable', '舒适'],
                ] as [ReadingSize, string][]
              ).map(([sizeKey, label]) => {
                const active = value.reading_size === sizeKey;
                return (
                  <button
                    key={sizeKey}
                    type="button"
                    onClick={() => onChange({ ...value, reading_size: sizeKey })}
                    className={`rounded-full py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-accent text-on-accent shadow-sm'
                        : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {showReadingPreview && (
          <div className="mt-2 rounded-xl bg-canvas px-4 py-3 ring-1 ring-hairline/70">
            <div className="mb-1 text-[10px] font-medium text-ink-3">正文效果预览</div>
            <p className="nc-prose border-l-2 border-prose-rule pl-3 text-ink">
              秋风穿松林而过，演武场青石上晨露未晞。少年攥紧手中木剑，眸光清亮却藏着几分不肯低头的倔强。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface AppearanceSheetProps {
  open: boolean;
  value: AppearanceSettings;
  onChange: (next: AppearanceSettings) => void;
  onClose: () => void;
}

export function AppearanceSheet({ open, value, onChange, onClose }: AppearanceSheetProps) {
  return (
    <ModalSheet
      open={open}
      title="外观与阅读主题"
      subtitle="随时切换预设配色、Chrome 式自定义主题色与阅读排版"
      onClose={onClose}
      maxWidthClass="sm:max-w-lg"
    >
      <AppearanceControls value={value} onChange={onChange} />
    </ModalSheet>
  );
}
