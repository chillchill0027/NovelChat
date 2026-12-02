import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Lock,
  MapPin,
  Package,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { deleteWorldbookEntry, upsertWorldbookEntry } from '../../storage/storyRepository';
import type { StoryRecord, WorldbookEntry } from '../../types/models';
import { ModalSheet } from '../components/ModalSheet';

interface WorldbookScreenProps {
  record: StoryRecord;
  onBack: () => void;
  onRecordChange: (next: StoryRecord) => void;
}

const CATEGORIES: { key: string; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'location', label: '地点' },
  { key: 'item', label: '物品' },
  { key: 'organization', label: '组织' },
  { key: 'event', label: '事件' },
  { key: 'character', label: '人物资料' },
];

function categoryMeta(type: string) {
  switch (type) {
    case 'location':
      return { label: '地点', icon: MapPin, badgeClass: 'bg-accent-soft text-accent' };
    case 'item':
      return { label: '物品', icon: Package, badgeClass: 'bg-mist-soft text-mist' };
    case 'organization':
      return { label: '组织', icon: Users, badgeClass: 'bg-mist-soft text-on-mist-soft' };
    case 'event':
      return { label: '事件', icon: Calendar, badgeClass: 'bg-sage-soft text-sage' };
    default:
      return { label: '人物资料', icon: User, badgeClass: 'bg-accent-soft text-on-accent-soft' };
  }
}

export function WorldbookScreen({ record, onBack, onRecordChange }: WorldbookScreenProps) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<WorldbookEntry | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Editor form state
  const [fName, setFName] = useState('');
  const [fType, setFType] = useState('location');
  const [fDesc, setFDesc] = useState('');
  const [fKeywords, setFKeywords] = useState('');
  const [fStatus, setFStatus] = useState('正常');
  const [fSecret, setFSecret] = useState(false);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: record.worldbook.length };
    for (const e of record.worldbook) {
      map[e.type] = (map[e.type] ?? 0) + 1;
    }
    return map;
  }, [record.worldbook]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = record.worldbook.filter((w) => {
      if (filter !== 'all' && w.type !== filter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.status.toLowerCase().includes(q) ||
        w.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
    const order = ['location', 'item', 'organization', 'event', 'character'];
    const map = new Map<string, WorldbookEntry[]>();
    for (const item of list) {
      const key = order.includes(item.type) ? item.type : 'other';
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [record.worldbook, filter, query]);

  const openEditor = (entry: WorldbookEntry | null) => {
    if (entry) {
      setEditing(entry);
      setIsNew(false);
      setFName(entry.name);
      setFType(entry.type || 'location');
      setFDesc(entry.description);
      setFKeywords(entry.keywords.join('、'));
      setFStatus(entry.status || '正常');
      setFSecret(entry.is_secret);
    } else {
      setEditing({
        id: '',
        type: filter === 'all' ? 'location' : filter,
        name: '',
        description: '',
        keywords: [],
        related_characters: [],
        related_events: [],
        related_locations: [],
        is_secret: false,
        known_by_player: true,
        is_active: true,
        activated_by: '',
        deactivated_by: '',
        status: '正常',
        status_history: [],
        created_by: 'user',
        created_at: '',
        last_modified: '',
      });
      setIsNew(true);
      setFName('');
      setFType(filter === 'all' ? 'location' : filter);
      setFDesc('');
      setFKeywords('');
      setFStatus('正常');
      setFSecret(false);
    }
  };

  const handleSave = async () => {
    if (!editing || !fName.trim()) return;
    const keywords = fKeywords
      .split(/[,，、;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const updated = await upsertWorldbookEntry(record.id, {
      ...editing,
      name: fName.trim(),
      type: fType,
      description: fDesc.trim(),
      keywords,
      status: fStatus.trim() || '正常',
      is_secret: fSecret,
      known_by_player: !fSecret,
    });
    onRecordChange(updated);
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!editing || isNew) return;
    const updated = await deleteWorldbookEntry(record.id, editing.id);
    onRecordChange(updated);
    setEditing(null);
  };

  return (
    <div className="safe-top safe-bottom flex min-h-full flex-col bg-canvas">
      <header className="glass-bar sticky top-0 z-20 border-b border-hairline/55">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"
              aria-label="返回"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold tracking-tight text-ink">世界书</h1>
            <span className="rounded-full bg-surface-low px-2.5 py-0.5 text-xs font-medium text-ink-2">
              {record.worldbook.length} 条
            </span>
          </div>
          <button
            type="button"
            onClick={() => openEditor(null)}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition-all hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            <span>新增条目</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-24 sm:px-6">
        {/* Apple / Google Native Search Pill + Category Filters */}
        <div className="mb-5 space-y-3">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索地点、宗门、秘籍、大事年表或关键词..."
              className="w-full rounded-full bg-surface py-2.5 pr-10 pl-10 text-sm text-ink placeholder-ink-3 ring-1 ring-hairline/65 outline-none transition-all focus:ring-accent nc-card"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清除搜索"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-ink-3 hover:bg-surface-high hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.filter((c) => c.key === 'all' || (counts[c.key] ?? 0) > 0).map((cat) => {
              const active = filter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFilter(cat.key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-accent text-on-accent shadow-sm'
                      : 'bg-surface text-ink-2 hover:bg-surface-high hover:text-ink nc-card'
                  }`}
                >
                  {cat.label} ({counts[cat.key] ?? 0})
                </button>
              );
            })}
          </div>
        </div>

        {grouped.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-hairline bg-surface-low/65 px-6 py-16 text-center text-sm text-ink-2">
            {query.trim()
              ? `未找到与「${query.trim()}」匹配的世界书条目`
              : '暂无世界书条目，点击右上角「新增条目」或继续推进剧情由引擎自动记录。'}
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map(([typeKey, entries]) => {
              const meta = categoryMeta(typeKey);
              const Icon = meta.icon;
              return (
                <section key={typeKey}>
                  <h2 className="mb-3 text-xs font-semibold tracking-wider text-ink-2">
                    {meta.label} · {entries.length}
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {entries.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => openEditor(entry)}
                        className="flex flex-col justify-between rounded-[22px] bg-surface p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-surface-high/65 nc-card"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.badgeClass}`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <span className="truncate text-[14px] font-semibold text-ink">
                                {entry.name}
                              </span>
                            </div>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                entry.is_secret
                                  ? 'bg-accent-soft text-on-accent-soft'
                                  : 'bg-surface-low text-ink-2'
                              }`}
                            >
                              {entry.is_secret && <Lock className="h-2.5 w-2.5" />}
                              <span>{entry.is_secret ? '幕后' : entry.status || '正常'}</span>
                            </span>
                          </div>
                          {entry.description && (
                            <p className="mt-2.5 line-clamp-3 text-xs leading-6 text-ink-2">
                              {entry.description}
                            </p>
                          )}
                        </div>

                        {entry.keywords.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {entry.keywords.slice(0, 5).map((kw) => (
                              <span
                                key={kw}
                                className="rounded-full bg-surface-low px-2.5 py-0.5 text-[10px] text-ink-3"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <ModalSheet
        open={Boolean(editing)}
        title={isNew ? '新增世界书条目' : `编辑 · ${editing?.name}`}
        onClose={() => setEditing(null)}
        footer={
          <div className="flex items-center justify-between gap-2">
            {!isNew ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>删除</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full px-4 py-2 text-xs text-ink-2 hover:bg-surface-high"
              >
                取消
              </button>
              <button
                type="button"
                disabled={!fName.trim()}
                onClick={handleSave}
                className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-on-accent disabled:opacity-40"
              >
                保存条目
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-ink-2">条目名称 *</label>
              <input
                type="text"
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                placeholder="例如：活死人墓"
                className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-ink-2">类别</label>
              <select
                value={fType}
                onChange={(e) => setFType(e.target.value)}
                className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              >
                <option value="location">地点</option>
                <option value="item">物品</option>
                <option value="organization">组织</option>
                <option value="event">事件</option>
                <option value="character">人物资料</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-ink-2">当前状态</label>
              <input
                type="text"
                value={fStatus}
                onChange={(e) => setFStatus(e.target.value)}
                placeholder="正常 / 进行中 / 已封闭"
                className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={fSecret}
                  onChange={(e) => setFSecret(e.target.checked)}
                  className="h-4 w-4 accent-[var(--nc-primary)]"
                />
                <span>设为幕后设定（角色不会主动说破）</span>
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-2">触发关键词（用顿号或逗号分隔）</label>
            <input
              type="text"
              value={fKeywords}
              onChange={(e) => setFKeywords(e.target.value)}
              placeholder="古墓、活死人墓、后山、寒玉床"
              className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-ink-2">条目内容</label>
            <textarea
              rows={5}
              value={fDesc}
              onChange={(e) => setFDesc(e.target.value)}
              placeholder="描述该地点/物品/组织的事实细节，当剧情触发关键词时自动注入上下文..."
              className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm leading-6 text-ink outline-none focus:border-accent"
            />
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
