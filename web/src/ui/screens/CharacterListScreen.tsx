import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Edit3, Lock, Search, X } from 'lucide-react';
import { groupedFieldsForNpc } from '../../domain/characterFields';
import { favorColor, formatFavor, trustColor } from '../../domain/palette';
import { updateCharacterSpeechProfile } from '../../storage/storyRepository';
import type { CharacterCard, FieldGroup, StoryRecord } from '../../types/models';
import { EditorialAvatar } from '../components/EditorialAvatar';
import { ModalSheet } from '../components/ModalSheet';

interface CharacterListScreenProps {
  record: StoryRecord;
  initialSelectedName?: string | null;
  onBack: () => void;
  onRecordChange: (next: StoryRecord) => void;
}

const GROUP_LABELS: Record<FieldGroup, string> = {
  status: '当前状态',
  relationship: '与主角的关系',
  ability: '能力与成长',
  identity: '基础信息',
  profile: '人物画像',
};

export function CharacterListScreen({
  record,
  initialSelectedName = null,
  onBack,
  onRecordChange,
}: CharacterListScreenProps) {
  const [selectedName, setSelectedName] = useState<string | null>(initialSelectedName);
  const [query, setQuery] = useState('');
  const [onlyPresent, setOnlyPresent] = useState(false);
  const [speechModalOpen, setSpeechModalOpen] = useState(false);
  const [speechStyle, setSpeechStyle] = useState('');
  const [sampleLines, setSampleLines] = useState('');

  const playerName = record.player.name || '主角';
  const selectedCard = selectedName
    ? record.characters.find((c) => c.name === selectedName || c.id === selectedName) ?? null
    : null;

  const filteredCharacters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return record.characters.filter((card) => {
      const inScene = record.story.active_characters.includes(card.name);
      if (onlyPresent && !inScene) return false;
      if (!q) return true;
      const rel = card.relationships[playerName]?.stage ?? card.relationship_status;
      return (
        card.name.toLowerCase().includes(q) ||
        card.occupation.toLowerCase().includes(q) ||
        rel.toLowerCase().includes(q) ||
        card.background.toLowerCase().includes(q) ||
        card.lore.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [record.characters, record.story.active_characters, onlyPresent, query, playerName]);

  const openSpeechEditor = (card: CharacterCard) => {
    setSpeechStyle(card.lore.speech_style);
    setSampleLines(card.lore.sample_dialogues.join('\n'));
    setSpeechModalOpen(true);
  };

  const handleSaveSpeech = async () => {
    if (!selectedCard) return;
    const samples = sampleLines
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const updated = await updateCharacterSpeechProfile(
      record.id,
      selectedCard.id || selectedCard.name,
      speechStyle,
      samples,
    );
    onRecordChange(updated);
    setSpeechModalOpen(false);
  };

  if (selectedCard) {
    const rel = selectedCard.relationships[playerName] ?? {
      favor: selectedCard.favor,
      trust: 0,
      stage: selectedCard.relationship_status || '初识',
    };
    const grouped = groupedFieldsForNpc(selectedCard, playerName, record.world.character_fields);
    const secrets = [
      ...selectedCard.lore.secrets.filter((s) => s.trim()),
      ...(selectedCard.kink.trim() ? [selectedCard.kink.trim()] : []),
    ];

    return (
      <div className="safe-top safe-bottom flex min-h-full flex-col bg-canvas">
        <header className="glass-bar sticky top-0 z-20 border-b border-hairline/55">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedName(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"
                aria-label="返回角色列表"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h1 className="text-lg font-semibold tracking-tight text-ink">{selectedCard.name}</h1>
            </div>
            <button
              type="button"
              onClick={() => openSpeechEditor(selectedCard)}
              className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3.5 py-1.5 text-xs font-semibold text-on-sage-soft transition-all hover:brightness-105"
            >
              <Edit3 className="h-3.5 w-3.5 text-sage" />
              <span>编辑口吻</span>
            </button>
          </div>
        </header>

        {/* Two-column Editorial Dossier on Tablet/Desktop Landscape */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left sticky column: Hero + Secrets + Speech */}
            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="rounded-[24px] bg-surface p-5 nc-card">
                <div className="flex items-center gap-3.5">
                  <EditorialAvatar name={selectedCard.name} size={54} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-lg font-bold tracking-tight text-ink">
                        {selectedCard.name}
                      </h2>
                      <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-medium text-on-sage-soft">
                        {selectedCard.status === 'pool' ? '暂离' : '活跃'}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-2">
                      {[
                        selectedCard.occupation,
                        selectedCard.age > 0 ? `${selectedCard.age}岁` : '',
                        selectedCard.gender,
                      ]
                        .filter(Boolean)
                        .join(' · ') || '身份未知'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-surface-low px-3 py-1 text-xs font-medium text-sage">
                    {rel.stage}
                  </span>
                  <span
                    className="tabular-nums rounded-full bg-surface-low px-3 py-1 text-xs font-semibold"
                    style={{ color: favorColor(rel.favor) }}
                  >
                    好感 {formatFavor(rel.favor)}
                  </span>
                  <span
                    className="tabular-nums rounded-full bg-surface-low px-3 py-1 text-xs font-semibold"
                    style={{ color: trustColor(rel.trust) }}
                  >
                    信任 {rel.trust}/100
                  </span>
                </div>
              </div>

              {secrets.length > 0 && (
                <div className="rounded-[22px] bg-accent-soft/80 p-4.5 nc-card">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                    <Lock className="h-3.5 w-3.5" />
                    <span>幕后设定（角色不会主动透露）</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-6 text-on-accent-soft/90">
                    {secrets.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(selectedCard.lore.speech_style || selectedCard.lore.sample_dialogues.length > 0) && (
                <div className="rounded-[22px] bg-surface p-4.5 nc-card">
                  <div className="text-xs font-semibold text-accent">说话口吻与台词示范</div>
                  {selectedCard.lore.speech_style && (
                    <p className="mt-2 text-xs leading-6 text-ink/90">
                      {selectedCard.lore.speech_style}
                    </p>
                  )}
                  {selectedCard.lore.sample_dialogues.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      {selectedCard.lore.sample_dialogues.map((line) => (
                        <div
                          key={line}
                          className="rounded-xl bg-surface-low px-3.5 py-2.5 text-xs leading-5 text-ink-2"
                        >
                          「{line}」
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Apple-style Inset Grouped Dossier Cards */}
            <div className="flex flex-col gap-4 lg:col-span-8">
              {(['status', 'relationship', 'profile', 'ability', 'identity'] as FieldGroup[]).map(
                (groupKey) => {
                  const fields = grouped[groupKey];
                  if (!fields.length) return null;
                  return (
                    <section key={groupKey} className="rounded-[22px] bg-surface p-5 nc-card">
                      <h3 className="mb-3 text-xs font-semibold tracking-wider text-accent">
                        {GROUP_LABELS[groupKey]}
                      </h3>
                      <div className="space-y-3">
                        {fields.map((f, idx) => {
                          const isLong =
                            f.formattedDetail.length > 18 ||
                            ['appearance', 'personality', 'background', 'skills'].includes(
                              f.definition.key,
                            );
                          if (isLong) {
                            return (
                              <div key={f.definition.key} className="space-y-1.5">
                                <div className="text-xs font-medium text-ink-2">
                                  {f.definition.label}
                                </div>
                                <div className="rounded-xl bg-surface-low px-3.5 py-2.5 text-xs leading-6 text-ink">
                                  {f.formattedDetail}
                                </div>
                              </div>
                            );
                          }
                          return (
                            <div key={f.definition.key}>
                              <div className="flex items-center justify-between gap-4 text-sm">
                                <span className="text-xs text-ink-2">{f.definition.label}</span>
                                <span
                                  className="tabular-nums text-right text-xs font-semibold"
                                  style={{ color: f.color }}
                                >
                                  {f.formattedDetail}
                                </span>
                              </div>
                              {idx < fields.length - 1 && (
                                <div className="mt-2.5 h-px bg-hairline/45" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                },
              )}

              {selectedCard.memories.length > 0 && (
                <section className="rounded-[22px] bg-surface p-5 nc-card">
                  <h3 className="mb-3 text-xs font-semibold tracking-wider text-accent">
                    角色记忆（{selectedCard.memories.length} 条）
                  </h3>
                  <div className="space-y-2">
                    {[...selectedCard.memories].reverse().map((m, idx) => (
                      <div
                        key={`${m.turn}-${idx}`}
                        className="flex items-start justify-between gap-3 rounded-xl bg-surface-low px-3.5 py-2.5 text-xs"
                      >
                        <span className="leading-5 text-ink">{m.text}</span>
                        <span className="shrink-0 text-[11px] text-ink-3">第{m.turn}轮</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </main>

        <ModalSheet
          open={speechModalOpen}
          title={`编辑 ${selectedCard.name} 的说话口吻`}
          onClose={() => setSpeechModalOpen(false)}
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSpeechModalOpen(false)}
                className="rounded-full px-4 py-2 text-xs text-ink-2 hover:bg-surface-high"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSaveSpeech}
                className="rounded-full bg-accent px-5 py-2 text-xs font-semibold text-on-accent"
              >
                保存口吻
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs text-ink-2">说话风格描述</label>
              <textarea
                rows={3}
                value={speechStyle}
                onChange={(e) => setSpeechStyle(e.target.value)}
                placeholder="例如：语速偏慢，爱先反问再给答案，熟人面前常带半句玩笑..."
                className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink-2">
                示例台词（每行一句，最多 6 句）
              </label>
              <textarea
                rows={5}
                value={sampleLines}
                onChange={(e) => setSampleLines(e.target.value)}
                placeholder="每行写一句最能代表该角色语气的台词..."
                className="w-full rounded-xl border border-hairline/70 bg-surface px-3.5 py-2.5 text-sm leading-6 text-ink outline-none focus:border-accent"
              />
            </div>
          </div>
        </ModalSheet>
      </div>
    );
  }

  return (
    <div className="safe-top safe-bottom flex min-h-full flex-col bg-canvas">
      <header className="glass-bar sticky top-0 z-20 border-b border-hairline/55">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2.5 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            aria-label="返回"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold tracking-tight text-ink">全部角色</h1>
          <span className="rounded-full bg-surface-low px-2.5 py-0.5 text-xs font-medium text-ink-2">
            {record.characters.length} 人
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6">
        {/* Native Search Pill + Present Filter */}
        {record.characters.length > 0 && (
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索人物姓名、称号、门派或关系..."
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

            <div className="inline-flex self-start rounded-full bg-surface-low p-1 sm:self-auto">
              <button
                type="button"
                onClick={() => setOnlyPresent(false)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                  !onlyPresent ? 'bg-accent text-on-accent shadow-sm' : 'text-ink-2 hover:text-ink'
                }`}
              >
                全部 ({record.characters.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyPresent(true)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all ${
                  onlyPresent ? 'bg-accent text-on-accent shadow-sm' : 'text-ink-2 hover:text-ink'
                }`}
              >
                在场 ({record.story.active_characters.length})
              </button>
            </div>
          </div>
        )}

        {filteredCharacters.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-hairline bg-surface-low/65 px-6 py-16 text-center text-sm text-ink-2">
            {query.trim() || onlyPresent
              ? '当前筛选条件下没有匹配的角色。'
              : '暂无已记录的 NPC，剧情中与新人物互动后将自动建档。'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {filteredCharacters.map((card) => {
              const rel = card.relationships[playerName] ?? {
                favor: card.favor,
                trust: 0,
                stage: card.relationship_status || '初识',
              };
              const inScene = record.story.active_characters.includes(card.name);
              return (
                <button
                  key={card.id || card.name}
                  type="button"
                  onClick={() => setSelectedName(card.name)}
                  className="flex items-center gap-3.5 rounded-[22px] bg-surface p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-surface-high/65 nc-card"
                >
                  <EditorialAvatar name={card.name} size={46} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[15px] font-semibold text-ink">
                        {card.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-surface-low px-2 py-0.5 text-[10px] font-medium text-sage">
                        {rel.stage}
                      </span>
                      {inScene && (
                        <span className="shrink-0 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-on-sage-soft">
                          在场
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-ink-2">
                      {card.occupation || '身份未知'}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2.5 text-xs">
                      <span className="tabular-nums">
                        <span className="text-ink-3">好感 </span>
                        <span style={{ color: favorColor(rel.favor) }} className="font-semibold">
                          {formatFavor(rel.favor)}
                        </span>
                      </span>
                      <span className="text-ink-3/50">·</span>
                      <span className="tabular-nums">
                        <span className="text-ink-3">信任 </span>
                        <span style={{ color: trustColor(rel.trust) }} className="font-semibold">
                          {rel.trust}/100
                        </span>
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-3" />
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
