import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { QUESTION_BY_ID } from '../data';
import { CandidateProfile, Question, SECTION_META, VaultEntry } from '../types/exam';
import { ActiveQueueItem, StudyNotesMap, VoicePlayMode } from '../types/voice';
import { buildAudioSectionsForQuestion } from '../utils/explanationParser';
import { loadStudyNotes, saveStudyNotes } from '../utils/voiceStorage';
import { useVoiceTutor } from '../hooks/useVoiceTutor';
import { SmartQuestionReviewCard } from './SmartQuestionReviewCard';
import { VoiceSettingsPanel } from './VoiceSettingsPanel';

interface RevisionVaultProps {
  vault: Record<string, VaultEntry>;
  profile: CandidateProfile;
  onToggleMastered: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onRemoveFromVault: (questionId: string) => void;
  onPracticeVault: (questionIds: string[]) => void;
}

type VaultFilter = 'pending' | 'mastered' | 'wrong' | 'bookmark' | 'all';

export function RevisionVault({
  vault,
  profile,
  onToggleMastered,
  onToggleBookmark,
  onRemoveFromVault,
  onPracticeVault,
}: RevisionVaultProps) {
  const [filter, setFilter] = useState<VaultFilter>('pending');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studyNotes, setStudyNotes] = useState<StudyNotesMap>(() => loadStudyNotes());

  const entries = useMemo(() => {
    return Object.values(vault)
      .filter((entry) => Boolean(QUESTION_BY_ID[entry.questionId]))
      .sort((a, b) => b.addedAt - a.addedAt);
  }, [vault]);

  const pendingIds = useMemo(
    () => entries.filter((e) => !e.mastered).map((e) => e.questionId),
    [entries]
  );

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filter === 'pending') return !e.mastered;
      if (filter === 'mastered') return e.mastered;
      if (filter === 'wrong') return e.reason === 'wrong' || e.reason === 'both';
      if (filter === 'bookmark') return e.reason === 'bookmark' || e.reason === 'both';
      return true;
    });
  }, [entries, filter]);

  const {
    settings,
    updateSettings,
    resetSettings,
    capability,
    selectedResolvedVoice,
    playback,
    playQueue,
    pause,
    resume,
    stop,
    replay,
    next,
    previous,
    testVoice,
  } = useVoiceTutor({
    onActiveQuestionChange: (questionId) => {
      setExpandedId(questionId);
    },
  });

  const handleSaveNote = useCallback((questionId: string, note: string) => {
    setStudyNotes((prev) => {
      const nextMap = { ...prev };
      if (note.trim().length === 0) {
        delete nextMap[questionId];
      } else {
        nextMap[questionId] = note;
      }
      saveStudyNotes(nextMap);
      return nextMap;
    });
  }, []);

  const handlePlayMode = useCallback(
    (
      question: Question,
      questionNumber: number,
      selectedOption: 0 | 1 | 2 | 3 | null,
      mode: VoicePlayMode,
      singleOptionIndex?: 0 | 1 | 2 | 3
    ) => {
      const resolvedMode: VoicePlayMode =
        mode === 'explain_answer' && settings.autoExplainAllOptions
          ? 'explain_all_options'
          : mode;
      const sections = buildAudioSectionsForQuestion({
        question,
        questionNumber,
        selectedOption,
        mode: resolvedMode,
        style: settings.explanationStyle,
        singleOptionIndex,
      });
      playQueue([
        {
          question,
          questionNumber,
          selectedOption,
          mode: resolvedMode,
          sections,
        },
      ]);
    },
    [playQueue, settings.autoExplainAllOptions, settings.explanationStyle]
  );

  const handlePlayVaultQueue = useCallback(() => {
    const items: ActiveQueueItem[] = [];
    filtered.forEach((entry, i) => {
      const q = QUESTION_BY_ID[entry.questionId];
      if (!q) return;
      const sections = buildAudioSectionsForQuestion({
        question: q,
        questionNumber: i + 1,
        selectedOption: null,
        mode: 'playlist_all',
        style: settings.explanationStyle,
      });
      items.push({
        question: q,
        questionNumber: i + 1,
        selectedOption: null,
        mode: 'playlist_all',
        sections,
      });
    });
    if (items.length > 0) {
      playQueue(items);
    }
  }, [filtered, playQueue, settings.explanationStyle]);

  const activeQueueItem = playback.queue[playback.queueIndex];
  const activeQueueSectionsCount = activeQueueItem?.sections.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Revision Vault</h1>
          <p className="mt-1 text-sm text-slate-600">
            Incorrect answers from submitted papers are logged automatically alongside bookmarked
            questions. Retrying and answering correctly marks items as mastered.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!capability.supported || filtered.length === 0}
            onClick={handlePlayVaultQueue}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-2.5 text-xs font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Listen to View ({filtered.length})
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Voice ({settings.rate.toFixed(2)}×)
          </button>

          <button
            type="button"
            disabled={pendingIds.length === 0}
            onClick={() => {
              stop();
              onPracticeVault(pendingIds.slice(0, 50));
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            Practice Pending ({Math.min(pendingIds.length, 50)})
          </button>
        </div>
      </div>

      {(playback.status !== 'idle' || playback.errorMessage) && (
        <div className="sticky top-2 z-30 rounded-xl border border-blue-600 bg-slate-900 text-white px-4 py-3 shadow-lg space-y-2">
          {playback.errorMessage && playback.status === 'idle' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{playback.errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={stop}
                className="rounded-lg border border-slate-600 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                  <span className="font-semibold text-blue-300">
                    {playback.status === 'paused' ? 'Paused' : 'Speaking Offline'}
                  </span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="font-mono-tabular font-semibold">
                    {activeQueueItem?.question.id ?? '-'} ({playback.queueIndex + 1}/
                    {playback.queue.length})
                  </span>
                  <span aria-hidden="true" className="text-slate-500">
                    ·
                  </span>
                  <span className="text-slate-200 truncate">
                    Section {playback.sectionIndex + 1}/{activeQueueSectionsCount}:{' '}
                    {playback.activeSectionLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {playback.status === 'playing' ? (
                    <button
                      type="button"
                      onClick={pause}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resume}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Resume
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={stop}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/60 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-950/60 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="h-3.5 w-3.5" />
                    Stop
                  </button>

                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay
                  </button>

                  <button
                    type="button"
                    onClick={previous}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                    Prev
                  </button>

                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    Next
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {activeQueueSectionsCount > 0 && (
                <div className="h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-400 transition-all"
                    style={{
                      width: `${Math.round(
                        ((playback.sectionIndex + 1) / activeQueueSectionsCount) * 100
                      )}%`,
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
        {(
          [
            { id: 'pending', label: `Pending (${pendingIds.length})` },
            {
              id: 'mastered',
              label: `Mastered (${entries.filter((e) => e.mastered).length})`,
            },
            {
              id: 'wrong',
              label: `Mistakes (${entries.filter((e) => e.reason !== 'bookmark').length})`,
            },
            {
              id: 'bookmark',
              label: `Bookmarked (${entries.filter((e) => e.reason !== 'wrong').length})`,
            },
            { id: 'all', label: `All (${entries.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              filter === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">No items in this view</p>
          <p className="text-xs text-slate-500">
            Wrong responses from mock tests or bookmarked questions will appear here for focused
            revision.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry, idx) => {
            const q = QUESTION_BY_ID[entry.questionId];
            if (!q) return null;
            const isOpen = expandedId === q.id;
            const isBookmarked = entry.reason === 'bookmark' || entry.reason === 'both';

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono-tabular">
                      <span className="font-bold text-slate-900">{q.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{SECTION_META[q.section].shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{q.subTopic}</span>
                      <span aria-hidden="true">·</span>
                      <span>Missed {entry.wrongCount}x</span>
                      {entry.mastered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans font-semibold text-emerald-700">Mastered</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-900">{q.stem}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : q.id)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      {isOpen ? 'Hide Solution' : 'View Smart Solution'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleMastered(q.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        entry.mastered
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {entry.mastered ? 'Mastered' : 'Mark Mastered'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      aria-label="Toggle bookmark"
                      className={`rounded-lg border p-1.5 cursor-pointer ${
                        isBookmarked
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFromVault(q.id)}
                      aria-label="Remove from vault"
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-rose-700 hover:border-rose-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="pt-2">
                    <SmartQuestionReviewCard
                      key={q.id}
                      question={q}
                      questionNumber={idx + 1}
                      selectedOption={null}
                      profile={profile}
                      isBookmarked={isBookmarked}
                      onToggleBookmark={onToggleBookmark}
                      studyNote={studyNotes[q.id] ?? ''}
                      onSaveNote={handleSaveNote}
                      speechSupported={capability.supported}
                      playback={playback}
                      onPlayMode={handlePlayMode}
                      onPause={pause}
                      onResume={resume}
                      onStop={stop}
                      onReplay={replay}
                      onNext={next}
                      onPrevious={previous}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <VoiceSettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        capability={capability}
        selectedResolvedVoice={selectedResolvedVoice}
        onUpdateSettings={updateSettings}
        onResetSettings={resetSettings}
        onTestVoice={() => testVoice()}
      />
    </div>
  );
}
