import { ArrowRight, BookOpen, Cpu, Palette, Pipette, ShieldCheck, Sparkles } from 'lucide-react';
import { THEME_PRESETS } from '../../domain/theme';
import type { AppearanceSettings } from '../../types/models';

interface WelcomeScreenProps {
  appearance: AppearanceSettings;
  onStart: () => void;
  onExploreLobby?: () => void;
  onAppearanceChange: (next: AppearanceSettings) => void;
  onOpenAppearance: () => void;
  hasExistingStories?: boolean;
}

const FEATURES = [
  {
    icon: Sparkles,
    iconBgClass: 'bg-accent-soft text-accent',
    title: '二代异步双轨引擎',
    desc: '前台纯正文流式直出，后台自动同步角色关系、世界书增量与 10/60 轮分层章节记忆。',
  },
  {
    icon: BookOpen,
    iconBgClass: 'bg-sage-soft text-sage',
    title: '完整兼容高级 JSON 世界书',
    desc: '内置《神雕侠侣 · 终南烟雨》史诗剧本，支持 AI 自然语言解析、高级 v1 导入与跨设备存档互通。',
  },
  {
    icon: ShieldCheck,
    iconBgClass: 'bg-mist-soft text-mist',
    title: '纯静态零服务器 · 隐私本地留存',
    desc: '所有故事与 API 密钥仅存于本机 IndexedDB，支持自定义主题色彩与离线添加到主屏幕。',
  },
];

export function WelcomeScreen({
  appearance,
  onStart,
  onExploreLobby,
  onAppearanceChange,
  onOpenAppearance,
  hasExistingStories = false,
}: WelcomeScreenProps) {
  return (
    <div
      className="safe-top safe-bottom relative flex min-h-full w-full items-center justify-center overflow-hidden bg-canvas px-5 py-10 sm:px-8"
      style={{
        backgroundImage:
          'radial-gradient(680px circle at 22% 16%, color-mix(in srgb, var(--nc-primary) 13%, transparent), transparent 65%), radial-gradient(560px circle at 82% 84%, color-mix(in srgb, var(--nc-tertiary) 9%, transparent), transparent 65%)',
      }}
    >
      {/* Floating Quick Theme Bar (Apple Books / Chrome style) */}
      <div className="safe-top fixed top-4 right-4 z-20 flex items-center gap-1.5 rounded-full border border-hairline/70 bg-surface/85 px-2.5 py-1.5 backdrop-blur-xl nc-card sm:right-6">
        {THEME_PRESETS.map((preset) => {
          const active = appearance.preset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onAppearanceChange({ ...appearance, preset: preset.id })}
              title={preset.name}
              aria-label={`切换主题：${preset.name}`}
              className={`h-5 w-5 overflow-hidden rounded-full transition-transform hover:scale-110 ${
                active ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : 'ring-1 ring-black/15'
              }`}
            >
              <div className="h-1/2 w-full" style={{ backgroundColor: preset.palette.primary }} />
              <div className="h-1/2 w-full" style={{ backgroundColor: preset.palette.canvas }} />
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenAppearance}
          title="自定义配色与阅读排版"
          aria-label="自定义配色与阅读排版"
          className={`flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-medium transition-colors ${
            appearance.preset === 'custom'
              ? 'bg-accent text-on-accent'
              : 'bg-surface-low text-ink-2 hover:text-ink'
          }`}
        >
          <Pipette className="h-3 w-3" />
          <span className="hidden sm:inline">自定义</span>
        </button>
      </div>

      <div className="grid w-full max-w-5xl grid-cols-1 items-center gap-10 pt-8 lg:grid-cols-12 lg:gap-12 lg:pt-0">
        {/* Left Hero Column */}
        <div className="flex flex-col items-start lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-medium text-on-accent-soft">
            <Cpu className="h-3.5 w-3.5 text-accent" />
            <span>NovelChat 2.2 · 纯静态 Web / PWA</span>
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            翻开你的
            <span className="text-accent"> 互动故事</span>
          </h1>

          <p className="mt-4 max-w-lg text-[15px] leading-7 text-ink-2">
            为长篇中文沉浸阅读打造的 AI 互动叙事引擎。参考原生阅读器的留白与质感，支持 5 套精选主题与自定义主题色，在手机、平板与桌面端随心畅读。
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-on-accent transition-all hover:brightness-105 active:scale-[0.98] nc-card"
            >
              <span>配置模型并开始</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {onExploreLobby && (
              <button
                type="button"
                onClick={onExploreLobby}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-surface px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-surface-high nc-card"
              >
                <span>{hasExistingStories ? '直接进入故事库' : '先逛逛故事库'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAppearance}
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-3 transition-colors hover:text-accent"
          >
            <Palette className="h-3.5 w-3.5" />
            <span>自定义主题配色、宋体/黑体与阅读字号</span>
          </button>
        </div>

        {/* Right Feature Cards Column */}
        <div className="flex flex-col gap-3.5 lg:col-span-6">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-[22px] bg-surface p-5 transition-all hover:bg-surface-high/70 nc-card"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.iconBgClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[13px] leading-6 text-ink-2">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
