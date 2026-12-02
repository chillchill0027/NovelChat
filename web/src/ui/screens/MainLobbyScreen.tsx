import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Download,
  FileJson,
  FolderUp,
  Palette,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  deleteStory,
  exportAllStories,
  exportSingleStory,
  importBackupBundle,
  triggerJsonDownload,
} from '../../storage/storyRepository';
import type { StoryMeta } from '../../types/models';
import { EditorialAvatar } from '../components/EditorialAvatar';
import { ModalSheet } from '../components/ModalSheet';

interface MainLobbyScreenProps {
  stories: StoryMeta[];
  modelLabel: string;
  onRefresh: () => Promise<void>;
  onOpenStory: (storyId: string) => void;
  onDefaultStart: () => Promise<void>;
  onImportStory: () => void;
  onOpenAppearance: () => void;
  onOpenSettings: () => void;
  onToast: (msg: string) => void;
}

function formatUpdatedAt(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (sameDay) return `今天 ${hh}:${mm}`;
    return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`;
  } catch {
    return '';
  }
}

export function MainLobbyScreen({
  stories,
  modelLabel,
  onRefresh,
  onOpenStory,
  onDefaultStart,
  onImportStory,
  onOpenAppearance,
  onOpenSettings,
  onToast,
}: MainLobbyScreenProps) {
  const [confirmDelete, setConfirmDelete] = useState<StoryMeta | null>(null);
  const [creatingDefault, setCreatingDefault] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDefaultStart = async () => {
    if (creatingDefault) return;
    setCreatingDefault(true);
    try {
      await onDefaultStart();
    } finally {
      setCreatingDefault(false);
    }
  };

  const handleExportAll = async () => {
    try {
      const bundle = await exportAllStories();
      if (!bundle.stories.length) {
        onToast('当前故事库还没有可导出的存档');
        return;
      }
      const dateStr = new Date().toISOString().slice(0, 10);
      triggerJsonDownload(`NovelChat-backup-${dateStr}.json`, bundle);
      onToast(`已导出全部 ${bundle.stories.length} 部故事备份`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '导出失败');
    }
  };

  const handleExportSingle = async (story: StoryMeta) => {
    try {
      const bundle = await exportSingleStory(story.id);
      const safeTitle = story.title.replace(/[^\w\u4e00-\u9fa5-]+/g, '_');
      triggerJsonDownload(`NovelChat-${safeTitle}-R${story.round}.json`, bundle);
      onToast(`已导出「${story.title}」存档`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '导出失败');
    }
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = await importBackupBundle(text);
      await onRefresh();
      onToast(`成功恢复 ${imported.length} 部故事存档`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '存档导入失败');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    const title = confirmDelete.title;
    await deleteStory(confirmDelete.id);
    setConfirmDelete(null);
    await onRefresh();
    onToast(`已删除「${title}」`);
  };

  return (
    <div className="safe-top safe-bottom flex min-h-full flex-col bg-canvas">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportBackupFile}
      />

      {/* Apple-style Translucent Frosted Top Bar */}
      <header className="glass-bar sticky top-0 z-20 border-b border-hairline/55">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[24px] font-bold tracking-tight text-ink">故事库</h1>
            <span className="hidden rounded-full bg-surface-low px-2.5 py-0.5 text-[11px] font-medium text-ink-2 sm:inline-flex">
              {modelLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-high nc-card"
              title="从备份 JSON 恢复存档"
            >
              <FolderUp className="h-3.5 w-3.5 text-sage" />
              <span className="hidden sm:inline">恢复备份</span>
            </button>
            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-high nc-card"
              title="导出全部故事备份（跨设备同步）"
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              <span className="hidden sm:inline">导出备份</span>
            </button>
            <button
              type="button"
              onClick={onOpenAppearance}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-accent transition-colors hover:bg-surface-high nc-card"
              aria-label="外观与配色主题"
              title="外观与配色主题"
            >
              <Palette className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-2 transition-colors hover:bg-surface-high hover:text-ink nc-card"
              aria-label="API 与模型设置"
              title="API 与模型设置"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        {/* Featured Editorial Launchpad */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-ink-2">开启新篇章</span>
            <span className="text-[11px] text-ink-3">精选内置剧本 · 支持自定义导入</span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
            {/* Hero Featured Story Card (Apple Books / Play Books Banner style) */}
            <button
              type="button"
              disabled={creatingDefault}
              onClick={() => void handleDefaultStart()}
              className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[24px] bg-accent-soft p-5 text-left transition-all hover:brightness-[1.03] active:scale-[0.99] disabled:opacity-60 lg:col-span-7 nc-card"
              style={{
                backgroundImage:
                  'radial-gradient(380px circle at 100% 0%, color-mix(in srgb, var(--nc-primary) 22%, transparent), transparent 65%)',
              }}
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-on-accent shadow-sm transition-transform group-hover:scale-105">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-canvas/25 px-2.5 py-0.5 text-[10px] font-semibold text-on-accent-soft">
                    <span>官方史诗剧本</span>
                  </div>
                  <div className="mt-1 truncate text-[17px] font-bold tracking-tight text-on-accent-soft">
                    {creatingDefault ? '正在初始化终南山江湖...' : '神雕侠侣 · 终南烟雨'}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-on-accent-soft/80">
                    扮演杨过 · 24 位经典人物 · 42 条世界书 · 三度引流 + 自创江湖
                  </div>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>

            {/* Secondary Import Card */}
            <button
              type="button"
              onClick={onImportStory}
              className="group flex items-center justify-between gap-4 rounded-[24px] bg-surface p-5 text-left transition-all hover:bg-surface-high/75 active:scale-[0.99] lg:col-span-5 nc-card"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage-soft text-sage">
                  <FileJson className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-ink">自定义导入故事</div>
                  <div className="mt-0.5 line-clamp-2 text-xs leading-5 text-ink-2">
                    上传 JSON 剧本、查看模板或用 AI 解析自然语言设定
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
            </button>
          </div>
        </div>

        {/* Continue Reading Bookshelf */}
        <div className="mt-8">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-ink-2">继续阅读</span>
            <span className="rounded-full bg-surface-low px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
              {stories.length} 部作品
            </span>
          </div>

          {stories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[26px] border border-dashed border-hairline bg-surface-low/65 px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-accent nc-card">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">书架还是空的</h3>
              <p className="mt-1.5 max-w-sm text-xs leading-6 text-ink-2">
                点击上方「神雕侠侣 · 终南烟雨」化身十四岁杨过踏入终南山江湖，或通过「自定义导入故事」载入你自己的剧本。
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {stories.map((story) => (
                <div
                  key={story.id}
                  onClick={() => onOpenStory(story.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') onOpenStory(story.id);
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-[22px] bg-surface p-4.5 transition-all hover:-translate-y-0.5 hover:bg-surface-high/60 nc-card"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <EditorialAvatar name={story.title} size={46} />
                        <div className="min-w-0">
                          <h3 className="truncate text-[16px] font-semibold tracking-tight text-ink">
                            {story.title}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-ink-2">{story.subtitle}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleExportSingle(story);
                          }}
                          className="rounded-full p-2 text-ink-3 transition-colors hover:bg-surface-highest hover:text-accent"
                          title="导出此故事 JSON 存档"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDelete(story);
                          }}
                          className="rounded-full p-2 text-ink-3 transition-colors hover:bg-danger-soft hover:text-danger"
                          title="删除此故事"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3.5 line-clamp-3 text-[13px] leading-6 text-ink-2">
                      {story.preview}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-hairline/55 pt-3 text-[11px] text-ink-3">
                    <span className="tabular-nums inline-flex items-center rounded-full bg-sage-soft px-2.5 py-0.5 font-semibold text-on-sage-soft">
                      第 {story.round} 轮
                    </span>
                    <span>{formatUpdatedAt(story.updated_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <ModalSheet
        open={Boolean(confirmDelete)}
        title="删除故事存档？"
        onClose={() => setConfirmDelete(null)}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="rounded-full px-4 py-2 text-xs font-medium text-ink-2 hover:bg-surface-high"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="rounded-full bg-danger px-5 py-2 text-xs font-semibold text-white hover:brightness-105"
            >
              确认删除
            </button>
          </div>
        }
      >
        <p className="text-sm leading-6 text-ink-2">
          确定删除「<span className="font-semibold text-ink">{confirmDelete?.title}</span>
          」及其所有剧情、角色卡与世界书记录吗？删除前建议先点击右上角导出备份。
        </p>
      </ModalSheet>
    </div>
  );
}
