import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Edit2,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  MapPin,
  MoreVertical,
  Palette,
  PanelLeft,
  RefreshCw,
  Send,
  Settings2,
  Sliders,
  Square,
  Users,
} from 'lucide-react';
import {
  groupedFieldsForNpc,
  groupedFieldsForPlayer,
  npcPrimaryFields,
  playerPrimaryFields,
} from '../../domain/characterFields';
import { getRecentMetrics } from '../../domain/engine/llmClient';
import { StorySessionEngine } from '../../domain/engine/sessionEngine';
import { favorColor, formatFavor, trustColor } from '../../domain/palette';
import { saveSettings } from '../../storage/settingsStore';
import { updateNarrationSettings } from '../../storage/storyRepository';
import type {
  AppSettings,
  CharacterCard,
  CreativityLevel,
  FieldGroup,
  LengthPreference,
  NarrationPov,
  NarrativeEntry,
  StoryRecord,
} from '../../types/models';
import { EditorialAvatar } from '../components/EditorialAvatar';
import { ModalSheet } from '../components/ModalSheet';
import { useViewport } from '../hooks/useViewport';
import { useStreamingLifecycle } from '../hooks/useWakeLock';

interface ChatScreenProps {
  record: StoryRecord;
  settings: AppSettings;
  onBack: () => void;
  onRecordChange: (next: StoryRecord) => void;
  onSettingsChange: (next: AppSettings) => void;
  onOpenWorldbook: () => void;
  onOpenCharacters: (selectedName?: string) => void;
  onOpenAppearance: () => void;
  onOpenApiSetup: () => void;
  onToast: (msg: string) => void;
}

const GROUP_TITLES: Record<FieldGroup, string> = {
  status: '当前状态',
  relationship: '与主角的关系',
  profile: '人物画像',
  ability: '能力与成长',
  identity: '基础信息',
};

export function ChatScreen({
  record,
  settings,
  onBack,
  onRecordChange,
  onSettingsChange,
  onOpenWorldbook,
  onOpenCharacters,
  onOpenAppearance,
  onOpenApiSetup,
  onToast,
}: ChatScreenProps) {
  const viewport = useViewport();
  const [input, setInput] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [statusText, setStatusText] = useState('');
  const [syncingRounds, setSyncingRounds] = useState<number[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showSidebar, setShowSidebar] = useState(true);
  const [capsuleExpanded, setCapsuleExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [playerSheetOpen, setPlayerSheetOpen] = useState(false);
  const [selectedNpcName, setSelectedNpcName] = useState<string | null>(null);
  const [narrationSheetOpen, setNarrationSheetOpen] = useState(false);
  const [perfSheetOpen, setPerfSheetOpen] = useState(false);

  const [pendingRegen, setPendingRegen] = useState<NarrativeEntry | null>(null);
  const [editingEntry, setEditingEntry] = useState<NarrativeEntry | null>(null);
  const [editedActionText, setEditedActionText] = useState('');

  // Narration settings form state
  const [draftPov, setDraftPov] = useState<NarrationPov>(record.narration.pov);
  const [draftLen, setDraftLen] = useState<LengthPreference | ''>(record.narration.length ?? '');
  const [draftCreativity, setDraftCreativity] = useState<CreativityLevel>(settings.creativity);
  const [draftStyleSample, setDraftStyleSample] = useState(record.narration.style_sample);

  // Scroll auto-follow
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [autoFollow, setAutoFollow] = useState(true);
  const [showJumpLatest, setShowJumpLatest] = useState(false);

  const isStreaming = Boolean(statusText || streamingText);
  const engineRef = useRef<StorySessionEngine | null>(null);
  const recordChangeRef = useRef(onRecordChange);
  recordChangeRef.current = onRecordChange;

  useEffect(() => {
    const engine = new StorySessionEngine(record.id, settings, {
      onRecordChange: (next) => recordChangeRef.current(next),
      onStreamUpdate: (text, status) => {
        setStreamingText(text);
        setStatusText(status);
      },
      onSyncingChange: (rounds) => setSyncingRounds(rounds),
      onError: (msg) => setErrorMsg(msg),
    });
    engineRef.current = engine;
    void engine.resumePendingSyncOnVisibility();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [record.id]);

  useEffect(() => {
    engineRef.current?.updateSettings(settings);
  }, [settings]);

  const handleTabVisible = useCallback(() => {
    void engineRef.current?.resumePendingSyncOnVisibility();
  }, []);

  useStreamingLifecycle(isStreaming, handleTabVisible);

  const scrollToBottom = useCallback((smooth = false) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  useEffect(() => {
    if (autoFollow) {
      scrollToBottom(false);
    }
  }, [record.narratives.length, streamingText, autoFollow, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distFromBottom < 80;
    setAutoFollow(atBottom);
    setShowJumpLatest(!atBottom && record.narratives.length > 0);
  };

  const playerName = record.player.name || '主角';
  const primaryPlayerFields = useMemo(
    () => playerPrimaryFields(record.player, record.world.character_fields),
    [record.player, record.world.character_fields],
  );

  const presentNpcs = useMemo(() => {
    const active = record.story.active_characters;
    return active
      .map((name) => record.characters.find((c) => c.name === name || c.id === name))
      .filter((x): x is CharacterCard => Boolean(x));
  }, [record.characters, record.story.active_characters]);

  const currentGoal =
    record.player.story_progress.current_goal.trim() ||
    record.story.pending_events[0]?.trim() ||
    '';

  const suggestions = useMemo(() => {
    const saved = record.sync_status.last_suggestions.filter((s) => s.trim());
    if (saved.length > 0) return saved.slice(0, 4);
    const defaults: string[] = [];
    if (presentNpcs[0]) defaults.push(`和${presentNpcs[0].name}聊聊`);
    if (currentGoal) defaults.push('继续推进当前目标');
    defaults.push('查看待办和时间安排', '观察一下周围');
    return defaults.slice(0, 4);
  }, [record.sync_status.last_suggestions, presentNpcs, currentGoal]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setErrorMsg(null);
    setInput('');
    setAutoFollow(true);
    await engineRef.current?.sendAction(trimmed);
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (!e.shiftKey && viewport.isExpanded))) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast('已复制到剪贴板');
    } catch {
      onToast('复制失败，请手动长按选择');
    }
  };

  const handleConfirmRegen = async () => {
    if (!pendingRegen) return;
    const entry = pendingRegen;
    setPendingRegen(null);
    setErrorMsg(null);
    setAutoFollow(true);
    await engineRef.current?.regenerateRound(entry.turn, entry.user_input);
  };

  const handleConfirmEdit = async () => {
    if (!editingEntry || !editedActionText.trim()) return;
    const turn = editingEntry.turn;
    const revised = editedActionText.trim();
    setEditingEntry(null);
    setErrorMsg(null);
    setAutoFollow(true);
    await engineRef.current?.regenerateRound(turn, revised);
  };

  const openNarrationSheet = () => {
    setDraftPov(record.narration.pov);
    setDraftLen(record.narration.length ?? '');
    setDraftCreativity(settings.creativity);
    setDraftStyleSample(record.narration.style_sample);
    setNarrationSheetOpen(true);
  };

  const handleSaveNarration = async () => {
    const updatedRec = await updateNarrationSettings(record.id, {
      pov: draftPov,
      length: draftLen || null,
      style_sample: draftStyleSample,
    });
    onRecordChange(updatedRec);
    if (draftCreativity !== settings.creativity) {
      const updatedSettings = await saveSettings({ ...settings, creativity: draftCreativity });
      onSettingsChange(updatedSettings);
    }
    setNarrationSheetOpen(false);
    onToast('已更新叙事偏好');
  };

  const selectedNpcCard = selectedNpcName
    ? record.characters.find((c) => c.name === selectedNpcName) ?? null
    : null;

  const sceneTitle = record.story.current_location || '当前场景';
  const sceneMeta = [record.story.time_of_day, record.story.weather, record.story.mood]
    .filter((s) => s?.trim())
    .join(' · ');

  const failedRounds = record.sync_status.failed_rounds;
  const readingMaxWidth = viewport.isExpanded ? 'max-w-[780px]' : 'max-w-[720px]';

  return (
    <div className="safe-top flex h-full w-full flex-col overflow-hidden bg-canvas">
      {/* Apple-style Translucent Frosted Top App Bar */}
      <header className="glass-bar z-20 shrink-0 border-b border-hairline/55">
        <div className="flex h-14 items-center justify-between px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isStreaming) {
                  engineRef.current?.cancelStream();
                }
                onBack();
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"
              aria-label="返回故事库"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold tracking-tight text-ink">
                {playerName}
              </div>
              <div className="truncate text-[11px] text-ink-2">
                {record.player.class ? `${record.player.class} · ` : ''}第{record.story.current_round}轮
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {viewport.isTwoPane && (
              <button
                type="button"
                onClick={() => setShowSidebar((s) => !s)}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  showSidebar
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-2 hover:bg-surface hover:text-ink'
                }`}
                title={showSidebar ? '隐藏左侧边栏' : '展开左侧边栏'}
                aria-label="切换侧边栏"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            )}
            {/* Apple Books-style quick Appearance / Theme (Aa) button */}
            <button
              type="button"
              onClick={onOpenAppearance}
              className="flex h-9 w-9 items-center justify-center rounded-full text-accent transition-colors hover:bg-surface"
              title="外观、配色主题与字号"
              aria-label="外观、配色主题与字号"
            >
              <Palette className="h-[17px] w-[17px]" />
            </button>
            <button
              type="button"
              disabled={isStreaming}
              onClick={onOpenWorldbook}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:opacity-40"
              title="世界书"
              aria-label="世界书"
            >
              <BookOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={isStreaming}
              onClick={() => onOpenCharacters()}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:opacity-40"
              title="全部角色"
              aria-label="全部角色"
            >
              <Users className="h-4 w-4" />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"
                aria-label="更多菜单"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                  <div className="animate-nc-sheet nc-elevated absolute right-0 z-40 mt-1.5 w-52 overflow-hidden rounded-2xl border border-hairline/70 bg-surface py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAppearance();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs text-ink transition-colors hover:bg-surface-high"
                    >
                      <Palette className="h-4 w-4 text-accent" />
                      <span>外观与配色主题</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        openNarrationSheet();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs text-ink transition-colors hover:bg-surface-high"
                    >
                      <Sliders className="h-4 w-4 text-accent" />
                      <span>叙事偏好与文风</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setPerfSheetOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs text-ink transition-colors hover:bg-surface-high"
                    >
                      <Activity className="h-4 w-4 text-sage" />
                      <span>引擎耗时与缓存监控</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenApiSetup();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs text-ink transition-colors hover:bg-surface-high"
                    >
                      <Settings2 className="h-4 w-4 text-mist" />
                      <span>API 与模型配置</span>
                    </button>
                    {!viewport.isTwoPane && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setCapsuleExpanded((v) => !v);
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs text-ink transition-colors hover:bg-surface-high"
                      >
                        {capsuleExpanded ? (
                          <EyeOff className="h-4 w-4 text-ink-2" />
                        ) : (
                          <Eye className="h-4 w-4 text-ink-2" />
                        )}
                        <span>{capsuleExpanded ? '收起场景状态' : '展开场景状态'}</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area: Two-Pane on Tablet Landscape / Desktop, Single-Pane on Phone / Portrait */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Tablet/Desktop Persistent Left Story Sidebar (356px) */}
        {viewport.isTwoPane && showSidebar && (
          <aside className="flex w-[356px] shrink-0 flex-col border-r border-hairline/60 bg-surface-low">
            {/* Scrollable Body */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {/* Scene Card */}
              <div className="rounded-[20px] bg-surface p-3.5 nc-card">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <MapPin className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1 text-sm font-semibold text-ink">{sceneTitle}</div>
                </div>
                {sceneMeta && (
                  <p className="mt-1.5 text-xs leading-5 text-ink-2">{sceneMeta}</p>
                )}
                {(syncingRounds.length > 0 || failedRounds.length > 0) && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {syncingRounds.length > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-0.5 text-[11px] font-medium text-on-sage-soft">
                        <Loader2 className="h-3 w-3 animate-spin text-sage" />
                        同步第{syncingRounds.join('/')}轮
                      </span>
                    )}
                    {failedRounds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => void engineRef.current?.retryBackgroundSync()}
                        className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-on-accent-soft hover:brightness-105"
                      >
                        补同步 ({failedRounds.length})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Protagonist Card */}
              <button
                type="button"
                onClick={() => setPlayerSheetOpen(true)}
                className="w-full rounded-[20px] bg-surface p-3.5 text-left transition-colors hover:bg-surface-high/60 nc-card"
              >
                <div className="flex items-center gap-2.5">
                  <EditorialAvatar name={playerName} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink">{playerName}</div>
                    <div className="truncate text-[11px] text-ink-3">
                      {record.player.class || '主角'}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" />
                </div>

                {primaryPlayerFields.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {primaryPlayerFields.map((f) => (
                      <div
                        key={f.definition.key}
                        className="rounded-xl bg-surface-low px-2 py-1.5 text-center"
                      >
                        <div className="truncate text-[10px] text-ink-3">{f.definition.label}</div>
                        <div
                          className="tabular-nums mt-0.5 truncate text-xs font-semibold"
                          style={{ color: f.color }}
                        >
                          {f.formattedCompact}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {currentGoal && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-surface-low px-2.5 py-2">
                    <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="text-xs leading-[17px] text-ink">{currentGoal}</span>
                  </div>
                )}
              </button>

              {/* Unified Grouped Editorial NPC Roster (Apple Inset Grouped style) */}
              <div>
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-ink-2">在场人物</span>
                  <span
                    className={`text-[11px] font-semibold ${
                      presentNpcs.length ? 'text-sage' : 'text-ink-3'
                    }`}
                  >
                    {presentNpcs.length} 人
                  </span>
                </div>

                <div className="overflow-hidden rounded-[20px] bg-surface nc-card">
                  {presentNpcs.length === 0 ? (
                    <div className="px-4 py-3.5 text-xs text-ink-3">当前场景暂无其他在场人物</div>
                  ) : (
                    presentNpcs.map((card, idx) => {
                      const rel = card.relationships[playerName] ?? {
                        favor: card.favor,
                        trust: 0,
                        stage: card.relationship_status || '初识',
                      };
                      const extras = npcPrimaryFields(
                        card,
                        playerName,
                        record.world.character_fields,
                      );
                      return (
                        <div key={card.id || card.name}>
                          <button
                            type="button"
                            onClick={() => setSelectedNpcName(card.name)}
                            className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-high/60"
                          >
                            <EditorialAvatar name={card.name} size={38} />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-sm font-semibold text-ink">
                                  {card.name}
                                </span>
                                <span className="shrink-0 rounded-full bg-surface-low px-2 py-0.5 text-[10px] font-medium text-sage">
                                  {rel.stage}
                                </span>
                              </div>
                              <div className="truncate text-[11px] text-ink-3">
                                {card.occupation || '身份未知'}
                              </div>
                              <div className="flex items-center gap-2 text-[11px]">
                                <span className="tabular-nums">
                                  <span className="text-ink-3">好感 </span>
                                  <span
                                    style={{ color: favorColor(rel.favor) }}
                                    className="font-semibold"
                                  >
                                    {formatFavor(rel.favor)}
                                  </span>
                                </span>
                                <span className="text-ink-3/45">·</span>
                                <span className="tabular-nums">
                                  <span className="text-ink-3">信任 </span>
                                  <span
                                    style={{ color: trustColor(rel.trust) }}
                                    className="font-semibold"
                                  >
                                    {rel.trust}/100
                                  </span>
                                </span>
                              </div>
                              {extras.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {extras.map((ef) => (
                                    <span
                                      key={ef.definition.key}
                                      className="rounded-md bg-surface-low px-1.5 py-0.5 text-[10px]"
                                    >
                                      <span className="text-ink-3">{ef.definition.label} </span>
                                      <span style={{ color: ef.color }} className="font-semibold">
                                        {ef.formattedCompact}
                                      </span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-ink-3/70" />
                          </button>
                          {idx < presentNpcs.length - 1 && (
                            <div className="ml-[64px] mr-3.5 h-px bg-hairline/55" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Pinned Sidebar Footer */}
            <div className="safe-bottom shrink-0 border-t border-hairline/55 px-4 py-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={onOpenWorldbook}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-high disabled:opacity-40 nc-card"
                >
                  <BookOpen className="h-3.5 w-3.5 text-accent" />
                  <span>世界书</span>
                </button>
                <button
                  type="button"
                  disabled={isStreaming}
                  onClick={() => onOpenCharacters()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-high disabled:opacity-40 nc-card"
                >
                  <Users className="h-3.5 w-3.5 text-sage" />
                  <span>全部角色</span>
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Right / Main Reading & Composer Pane */}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile / Tablet Portrait Compact Dynamic Pill HUD (more reading room!) */}
          {!viewport.isTwoPane && (
            <div className={`mx-auto w-full ${readingMaxWidth} shrink-0 px-3 pt-2 pb-1`}>
              <div className="overflow-hidden rounded-[20px] bg-surface nc-card">
                <div className="flex items-center gap-2 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setCapsuleExpanded((v) => !v)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-semibold text-ink">
                        {sceneTitle}
                      </div>
                      {sceneMeta && (
                        <div className="truncate text-[10px] text-ink-3">{sceneMeta}</div>
                      )}
                    </div>
                  </button>

                  {syncingRounds.length > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-medium text-on-sage-soft">
                      <Loader2 className="h-2.5 w-2.5 animate-spin text-sage" />
                      同步
                    </span>
                  )}

                  {presentNpcs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCapsuleExpanded((v) => !v)}
                      className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-on-sage-soft"
                    >
                      {presentNpcs.length} 人
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setPlayerSheetOpen(true)}
                    className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface-low py-0.5 pr-2 pl-0.5 transition-colors hover:bg-surface-high"
                    title="查看主角状态"
                  >
                    <EditorialAvatar name={playerName} size={24} />
                    {primaryPlayerFields[0] && (
                      <span
                        className="tabular-nums text-[11px] font-semibold"
                        style={{ color: primaryPlayerFields[0].color }}
                      >
                        {primaryPlayerFields[0].formattedCompact}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCapsuleExpanded((v) => !v)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-surface-low"
                    aria-label={capsuleExpanded ? '收起场景面板' : '展开场景面板'}
                  >
                    {capsuleExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {capsuleExpanded && (
                  <div className="space-y-2.5 border-t border-hairline/55 px-3.5 py-3">
                    <button
                      type="button"
                      onClick={() => setPlayerSheetOpen(true)}
                      className="flex w-full items-center gap-2.5 rounded-2xl bg-surface-low px-3 py-2 text-left"
                    >
                      <EditorialAvatar name={playerName} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-ink">{playerName}</div>
                        <div className="truncate text-[10px] text-ink-3">
                          {record.player.class || '主角'}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        {primaryPlayerFields.map((f) => (
                          <div
                            key={f.definition.key}
                            className="rounded-xl bg-surface px-2 py-1 text-center"
                          >
                            <div className="text-[9px] text-ink-3">{f.definition.label}</div>
                            <div
                              className="tabular-nums text-[11px] font-semibold"
                              style={{ color: f.color }}
                            >
                              {f.formattedCompact}
                            </div>
                          </div>
                        ))}
                      </div>
                    </button>

                    {currentGoal && (
                      <div className="flex items-center gap-2 rounded-xl bg-surface-low px-3 py-2 text-xs text-ink">
                        <Flag className="h-3.5 w-3.5 shrink-0 text-accent" />
                        <span className="truncate">{currentGoal}</span>
                      </div>
                    )}

                    {presentNpcs.length > 0 && (
                      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                        {presentNpcs.map((card) => {
                          const rel = card.relationships[playerName] ?? {
                            favor: card.favor,
                            trust: 0,
                            stage: card.relationship_status || '初识',
                          };
                          return (
                            <button
                              key={card.id || card.name}
                              type="button"
                              onClick={() => setSelectedNpcName(card.name)}
                              className="flex w-44 shrink-0 items-center gap-2.5 rounded-2xl bg-surface-low p-2.5 text-left transition-colors hover:bg-surface-high"
                            >
                              <EditorialAvatar name={card.name} size={32} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-semibold text-ink">
                                  {card.name}
                                </div>
                                <div className="truncate text-[10px] text-sage">
                                  {rel.stage} · {formatFavor(rel.favor)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Narrative Scroll Canvas */}
          <div className="relative min-h-0 flex-1">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="h-full overflow-y-auto px-4 pt-5 pb-16 sm:px-7"
            >
              <div className={`mx-auto w-full ${readingMaxWidth} space-y-7`}>
                {/* Opening Scene Banner if Round 0 */}
                {record.narratives.length === 0 && !isStreaming && (
                  <div className="rounded-[24px] bg-surface p-5.5 nc-card">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-on-accent-soft">
                      <span>序幕 · {sceneTitle}</span>
                    </div>
                    <p className="nc-prose mt-3.5 whitespace-pre-wrap border-l-2 border-prose-rule pl-3.5 text-ink">
                      {record.story.scene_description ||
                        record.world.description ||
                        '世界已经准备就绪。在下方描述你的第一步行动，开始故事。'}
                    </p>
                    {record.story.pending_events.length > 0 && (
                      <div className="mt-4 space-y-1.5 border-t border-hairline/55 pt-3.5">
                        <div className="text-[11px] font-semibold text-ink-2">当前待办</div>
                        {record.story.pending_events.map((ev) => (
                          <div key={ev} className="flex items-start gap-2 text-xs leading-5 text-ink/85">
                            <span className="text-accent">·</span>
                            <span>{ev}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Story Rounds */}
                {record.narratives.map((entry) => {
                  const paragraphs = entry.narrative
                    .split(/\n+/)
                    .map((p) => p.trim())
                    .filter(Boolean);
                  const hasCheckpoint = Boolean(record.checkpoints[entry.turn]);
                  return (
                    <article key={entry.turn} className="space-y-5">
                      {/* Player Action Bubble (Apple Messages / Gemini style) */}
                      <div className="flex flex-col items-end">
                        <div className="mb-1 text-[11px] text-ink-3">
                          {playerName} · 第{entry.turn}轮
                        </div>
                        <div className="max-w-[85%] rounded-[22px] rounded-tr-md border border-bubble-border/75 bg-bubble px-4 py-2.5 text-[14px] leading-6 text-ink">
                          {entry.user_input}
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-ink-3">
                          <button
                            type="button"
                            onClick={() => void handleCopy(entry.user_input)}
                            className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                          >
                            <Copy className="h-3 w-3" />
                            <span>复制</span>
                          </button>
                          {hasCheckpoint && !isStreaming && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingEntry(entry);
                                setEditedActionText(entry.user_input);
                              }}
                              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                            >
                              <Edit2 className="h-3 w-3" />
                              <span>修改</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Round Editorial Header + Narrative Prose */}
                      <div>
                        <div className="mb-3.5 flex items-center gap-3">
                          <span className="rounded-full bg-surface-low px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
                            第 {entry.turn} 轮
                          </span>
                          <div className="h-px flex-1 bg-hairline/60" />
                          <button
                            type="button"
                            onClick={() => void handleCopy(entry.narrative)}
                            className="inline-flex items-center gap-1 text-[11px] text-ink-3 transition-colors hover:text-ink"
                          >
                            <Copy className="h-3 w-3" />
                            <span>复制正文</span>
                          </button>
                          {hasCheckpoint && !isStreaming && (
                            <button
                              type="button"
                              onClick={() => setPendingRegen(entry)}
                              className="inline-flex items-center gap-1 text-[11px] text-ink-3 transition-colors hover:text-accent"
                            >
                              <RefreshCw className="h-3 w-3" />
                              <span>重新生成</span>
                            </button>
                          )}
                        </div>

                        <div className="nc-prose space-y-4 text-ink">
                          {paragraphs.map((para, pIdx) => (
                            <p
                              key={pIdx}
                              className={pIdx === 0 ? 'border-l-2 border-prose-rule pl-3.5' : ''}
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}

                {/* Live Streaming Output */}
                {isStreaming && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-ink-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                      <span>{statusText || '正在续写剧情...'}</span>
                    </div>
                    {streamingText && (
                      <div className="nc-prose space-y-4 whitespace-pre-wrap text-ink">
                        <p className="border-l-2 border-accent/65 pl-3.5">
                          {streamingText}
                          <span className="streaming-cursor" />
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Gradient Fade Scrim + Floating "最新" Scroll Pill */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-canvas to-transparent" />
            {showJumpLatest && (
              <button
                type="button"
                onClick={() => {
                  setAutoFollow(true);
                  scrollToBottom(true);
                }}
                className="nc-elevated absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-hairline/70 bg-surface-high/95 px-3.5 py-1.5 text-xs font-medium text-ink backdrop-blur-md transition-transform hover:scale-105"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>最新</span>
              </button>
            )}
          </div>

          {/* Error & Sync Retry Banners */}
          {errorMsg && (
            <div className={`mx-auto w-full ${readingMaxWidth} px-3 pb-1.5`}>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-danger-soft px-3.5 py-2 text-xs text-on-danger-soft">
                <span className="break-all">{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="shrink-0 font-semibold text-accent"
                >
                  关闭
                </button>
              </div>
            </div>
          )}

          {failedRounds.length > 0 && (
            <div className={`mx-auto w-full ${readingMaxWidth} px-3 pb-1.5`}>
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-accent-soft px-3.5 py-2 text-xs text-on-accent-soft">
                <span>第 {failedRounds.join('、')} 轮后台状态同步失败，可继续游玩或点击重试</span>
                <button
                  type="button"
                  onClick={() => void engineRef.current?.retryBackgroundSync()}
                  className="shrink-0 font-semibold text-accent hover:underline"
                >
                  重试同步
                </button>
              </div>
            </div>
          )}

          {/* Quick Suggestion Chips + Gemini-Style Floating Pill Composer */}
          <div className="safe-bottom shrink-0 bg-canvas px-3 pt-1 pb-3 sm:px-5">
            <div className={`mx-auto w-full ${readingMaxWidth} space-y-2.5`}>
              {!isStreaming && suggestions.length > 0 && (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                  {suggestions.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setInput(chip)}
                      title={chip}
                      className="max-w-[260px] shrink-0 truncate rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-ink/90 transition-all hover:bg-accent-soft hover:text-on-accent-soft sm:max-w-[340px] nc-card"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              <div className="nc-elevated flex items-end gap-2 rounded-[28px] border border-hairline/75 bg-surface py-1.5 pr-2 pl-4.5 transition-all focus-within:border-accent/70 focus-within:ring-2 focus-within:ring-accent/15">
                <textarea
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder={
                    viewport.isExpanded
                      ? '描述你的下一步行动...（Enter 发送 · Shift+Enter 换行）'
                      : '描述你的下一步行动...'
                  }
                  disabled={isStreaming}
                  className="max-h-36 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-sm leading-6 text-ink placeholder-ink-3 outline-none"
                />
                {isStreaming ? (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.cancelStream()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger transition-all hover:brightness-105"
                    title="停止生成"
                    aria-label="停止生成"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!input.trim()}
                    onClick={() => void handleSend()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-all hover:brightness-105 active:scale-95 disabled:bg-surface-high disabled:text-ink-3"
                    title="发送行动"
                    aria-label="发送行动"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Player Detail Modal */}
      <ModalSheet
        open={playerSheetOpen}
        title={playerName}
        subtitle={record.player.class || '主角档案'}
        onClose={() => setPlayerSheetOpen(false)}
      >
        <div className="space-y-4">
          {currentGoal && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-accent-soft/80 p-3.5 text-xs text-on-accent-soft">
              <Flag className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div>
                <div className="font-semibold text-accent">当前目标</div>
                <div className="mt-0.5 leading-5">{currentGoal}</div>
              </div>
            </div>
          )}

          {record.player.inventory.length > 0 && (
            <div className="rounded-2xl bg-surface p-4 nc-card">
              <div className="mb-2 text-xs font-semibold text-accent">随身物品</div>
              <div className="flex flex-wrap gap-1.5">
                {record.player.inventory.map((item) => (
                  <span
                    key={item.name}
                    className="rounded-full bg-surface-low px-3 py-1 text-xs text-ink"
                  >
                    {item.name}
                    {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(() => {
            const grouped = groupedFieldsForPlayer(record.player, record.world.character_fields);
            return (['status', 'ability', 'profile', 'identity'] as FieldGroup[]).map((g) => {
              const fields = grouped[g];
              if (!fields.length) return null;
              return (
                <div key={g} className="rounded-2xl bg-surface p-4 nc-card">
                  <div className="mb-2.5 text-xs font-semibold text-accent">{GROUP_TITLES[g]}</div>
                  <div className="space-y-2.5">
                    {fields.map((f) => (
                      <div key={f.definition.key} className="flex justify-between gap-3 text-xs">
                        <span className="shrink-0 text-ink-2">{f.definition.label}</span>
                        <span
                          className="tabular-nums text-right font-semibold"
                          style={{ color: f.color }}
                        >
                          {f.formattedDetail}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </ModalSheet>

      {/* NPC Quick Detail Modal */}
      <ModalSheet
        open={Boolean(selectedNpcCard)}
        title={selectedNpcCard?.name}
        subtitle={selectedNpcCard?.occupation || '角色档案'}
        onClose={() => setSelectedNpcName(null)}
        footer={
          selectedNpcCard && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const name = selectedNpcCard.name;
                  setSelectedNpcName(null);
                  onOpenCharacters(name);
                }}
                className="rounded-full bg-sage-soft px-4 py-2 text-xs font-semibold text-on-sage-soft hover:brightness-105"
              >
                打开完整档案 / 编辑口吻
              </button>
            </div>
          )
        }
      >
        {selectedNpcCard && (
          <div className="space-y-4">
            {(() => {
              const rel = selectedNpcCard.relationships[playerName] ?? {
                favor: selectedNpcCard.favor,
                trust: 0,
                stage: selectedNpcCard.relationship_status || '初识',
              };
              const grouped = groupedFieldsForNpc(
                selectedNpcCard,
                playerName,
                record.world.character_fields,
              );
              return (
                <>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-sage nc-card">
                      {rel.stage}
                    </span>
                    <span
                      className="tabular-nums rounded-full bg-surface px-3 py-1 text-xs font-semibold nc-card"
                      style={{ color: favorColor(rel.favor) }}
                    >
                      好感 {formatFavor(rel.favor)}
                    </span>
                    <span
                      className="tabular-nums rounded-full bg-surface px-3 py-1 text-xs font-semibold nc-card"
                      style={{ color: trustColor(rel.trust) }}
                    >
                      信任 {rel.trust}/100
                    </span>
                  </div>

                  {selectedNpcCard.lore.secrets.length > 0 && (
                    <div className="rounded-2xl bg-accent-soft/80 p-3.5 text-xs text-on-accent-soft">
                      <div className="font-semibold text-accent">幕后设定（角色不会主动透露）</div>
                      <ul className="mt-1.5 space-y-1">
                        {selectedNpcCard.lore.secrets.map((s) => (
                          <li key={s}>· {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(['status', 'profile', 'identity'] as FieldGroup[]).map((g) => {
                    const fields = grouped[g];
                    if (!fields.length) return null;
                    return (
                      <div key={g} className="rounded-2xl bg-surface p-4 nc-card">
                        <div className="mb-2.5 text-xs font-semibold text-accent">
                          {GROUP_TITLES[g]}
                        </div>
                        <div className="space-y-2">
                          {fields.map((f) => (
                            <div
                              key={f.definition.key}
                              className="flex justify-between gap-3 text-xs"
                            >
                              <span className="shrink-0 text-ink-2">{f.definition.label}</span>
                              <span className="text-right text-ink">{f.formattedDetail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </>
              );
            })()}
          </div>
        )}
      </ModalSheet>

      {/* Narration Settings Sheet */}
      <ModalSheet
        open={narrationSheetOpen}
        title="本故事叙事偏好"
        onClose={() => setNarrationSheetOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNarrationSheetOpen(false)}
              className="rounded-full px-4 py-2 text-xs text-ink-2 hover:bg-surface-high"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveNarration}
              className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-on-accent"
            >
              保存设置
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-ink-2">叙事视角</label>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-canvas p-1">
              {(
                [
                  ['third_limited', '第三人称限知'],
                  ['second', '第二人称（“你”）'],
                ] as [NarrationPov, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDraftPov(val)}
                  className={`rounded-full py-2 text-xs font-medium transition-all ${
                    draftPov === val ? 'bg-accent text-on-accent shadow-sm' : 'text-ink-2'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-ink-2">本故事每轮篇幅</label>
            <div className="grid grid-cols-4 gap-1 rounded-full bg-canvas p-1">
              {(
                [
                  ['', '跟随全局'],
                  ['short', '简短'],
                  ['standard', '标准'],
                  ['detailed', '详细'],
                ] as [LengthPreference | '', string][]
              ).map(([val, label]) => (
                <button
                  key={val || 'default'}
                  type="button"
                  onClick={() => setDraftLen(val)}
                  className={`rounded-full py-1.5 text-xs font-medium transition-all ${
                    draftLen === val ? 'bg-accent text-on-accent shadow-sm' : 'text-ink-2'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-ink-2">文风创造力（全局）</label>
            <div className="grid grid-cols-3 gap-1 rounded-full bg-canvas p-1">
              {(
                [
                  ['steady', '稳定 0.65'],
                  ['balanced', '平衡 0.85'],
                  ['vivid', '奔放 1.0'],
                ] as [CreativityLevel, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setDraftCreativity(val)}
                  className={`rounded-full py-1.5 text-xs font-medium transition-all ${
                    draftCreativity === val ? 'bg-accent text-on-accent shadow-sm' : 'text-ink-2'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-ink-2">
              文风参考片段（可选，最多 800 字，仅模仿语气与节奏）
            </label>
            <textarea
              rows={4}
              value={draftStyleSample}
              onChange={(e) => setDraftStyleSample(e.target.value.slice(0, 800))}
              placeholder="贴一段你喜欢的小说文风段落..."
              className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-xs leading-6 text-ink outline-none focus:border-accent"
            />
          </div>
        </div>
      </ModalSheet>

      {/* Perf Metrics Modal */}
      <ModalSheet
        open={perfSheetOpen}
        title="Engine V2 性能与缓存监控"
        subtitle={`当前同步至第 ${record.sync_status.synced_round} 轮 · 章节记忆 ${record.chapters.length} 段`}
        onClose={() => setPerfSheetOpen(false)}
      >
        <div className="space-y-2.5">
          {getRecentMetrics().length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-3">本次会话尚未产生模型调用记录。</div>
          ) : (
            getRecentMetrics().map((m, idx) => (
              <div key={`${m.timestamp}-${idx}`} className="rounded-2xl bg-surface p-3 text-xs nc-card">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">
                    {m.stage} · {m.model}
                  </span>
                  <span className={m.ok ? 'text-sage' : 'text-danger'}>
                    {m.ok ? `TTFT ${m.ttft_ms}ms / 总 ${m.total_ms}ms` : '失败'}
                  </span>
                </div>
                <div className="tabular-nums mt-1 text-[11px] text-ink-2">
                  Prompt {m.prompt_tokens} · Cached {m.cached_tokens} · Output {m.completion_tokens}
                </div>
                {m.error && <div className="mt-1 text-[11px] text-danger">{m.error}</div>}
              </div>
            ))
          )}
        </div>
      </ModalSheet>

      {/* Confirm Regenerate Modal */}
      <ModalSheet
        open={Boolean(pendingRegen)}
        title={`重新生成第 ${pendingRegen?.turn ?? ''} 轮？`}
        onClose={() => setPendingRegen(null)}
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingRegen(null)}
              className="rounded-full px-4 py-2 text-xs text-ink-2 hover:bg-surface-high"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleConfirmRegen}
              className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-on-accent"
            >
              重新生成
            </button>
          </div>
        }
      >
        <p className="text-xs leading-6 text-ink-2">
          将回溯到第 {pendingRegen?.turn} 轮开始前的检查点，并替换该轮及之后的旧剧情、角色和世界状态。
        </p>
      </ModalSheet>

      {/* Edit Action Modal */}
      <ModalSheet
        open={Boolean(editingEntry)}
        title={`修改第 ${editingEntry?.turn ?? ''} 轮行动`}
        onClose={() => setEditingEntry(null)}
        maxWidthClass="sm:max-w-lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingEntry(null)}
              className="rounded-full px-4 py-2 text-xs text-ink-2 hover:bg-surface-high"
            >
              取消
            </button>
            <button
              type="button"
              disabled={!editedActionText.trim()}
              onClick={handleConfirmEdit}
              className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-on-accent disabled:opacity-40"
            >
              保存并重新生成
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <textarea
            rows={5}
            value={editedActionText}
            onChange={(e) => setEditedActionText(e.target.value)}
            className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm leading-6 text-ink outline-none focus:border-accent"
          />
          <p className="text-xs leading-5 text-ink-2">
            保存后会回溯到本轮开始前的检查点，并根据修改后的行动重新生成；本轮之后的旧分支将被替换。
          </p>
        </div>
      </ModalSheet>
    </div>
  );
}
