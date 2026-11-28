import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Headphones,
  LayoutList,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Volume2,
} from 'lucide-react';
import { QUESTION_BY_ID } from '../data';
import {
  CandidateProfile,
  CompletedAttempt,
  PacingTag,
  Question,
  SECTION_META,
  SECTION_ORDER,
  SectionId,
  VaultEntry,
} from '../types/exam';
import { ActiveQueueItem, StudyNotesMap, VoicePlayMode } from '../types/voice';
import {
  computeQuestionTypeStats,
  computeSectionStats,
  computeSubTopicStats,
  formatDuration,
  getCutoffBenchmark,
} from '../utils/analytics';
import { buildAudioSectionsForQuestion } from '../utils/explanationParser';
import { loadStudyNotes, saveStudyNotes } from '../utils/voiceStorage';
import { useVoiceTutor } from '../hooks/useVoiceTutor';
import { SmartQuestionReviewCard } from './SmartQuestionReviewCard';
import { VoiceSettingsPanel } from './VoiceSettingsPanel';

interface AttemptReportProps {
  attempt: CompletedAttempt;
  profile: CandidateProfile;
  vault: Record<string, VaultEntry>;
  onToggleBookmark: (questionId: string) => void;
  onBack: () => void;
  onRetrySamePaper: () => void;
}

type SolutionFilter = 'all' | 'correct' | 'wrong' | 'unattempted' | 'bookmarked' | 'marked';
type StudyViewMode = 'list' | 'focus';

export function AttemptReport({
  attempt,
  profile,
  vault,
  onToggleBookmark,
  onBack,
  onRetrySamePaper,
}: AttemptReportProps) {
  const [filter, setFilter] = useState<SolutionFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [studyView, setStudyView] = useState<StudyViewMode>('list');
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(
    attempt.records[0]?.questionId ?? null
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studyNotes, setStudyNotes] = useState<StudyNotesMap>(() => loadStudyNotes());

  const sectionStats = useMemo(() => computeSectionStats(attempt), [attempt]);
  const qTypeStats = useMemo(() => computeQuestionTypeStats(attempt.records), [attempt.records]);
  const subTopicStats = useMemo(() => computeSubTopicStats(attempt.records), [attempt.records]);
  const cutoff = useMemo(
    () => getCutoffBenchmark(attempt.difficulty, profile.category, attempt.totalQuestions),
    [attempt.difficulty, attempt.totalQuestions, profile.category]
  );

  const availableSections = useMemo(() => {
    const present = new Set(attempt.records.map((r) => r.section));
    return SECTION_ORDER.filter((s) => present.has(s));
  }, [attempt.records]);

  const pacingSummary = useMemo(() => {
    const counts: Record<PacingTag, number> = {
      Optimal: 0,
      Rushed: 0,
      'Slow/Overtime': 0,
    };
    for (const r of attempt.records) counts[r.pacingTag] += 1;
    return counts;
  }, [attempt.records]);

  const bookmarkedCount = useMemo(() => {
    return attempt.records.filter((r) => {
      const entry = vault[r.questionId];
      return Boolean(entry && (entry.reason === 'bookmark' || entry.reason === 'both'));
    }).length;
  }, [attempt.records, vault]);

  const filteredRecords = useMemo(() => {
    return attempt.records
      .map((rec, idx) => ({ rec, idx }))
      .filter(({ rec }) => {
        if (sectionFilter !== 'all' && rec.section !== sectionFilter) return false;
        if (filter === 'correct') return rec.isCorrect;
        if (filter === 'wrong') return rec.isAttempted && !rec.isCorrect;
        if (filter === 'unattempted') return !rec.isAttempted;
        if (filter === 'marked') return rec.markedForReview;
        if (filter === 'bookmarked') {
          const entry = vault[rec.questionId];
          return Boolean(entry && (entry.reason === 'bookmark' || entry.reason === 'both'));
        }
        return true;
      });
  }, [attempt.records, filter, sectionFilter, vault]);

  const wrongPlaylistRecords = useMemo(() => {
    return attempt.records
      .map((rec, idx) => ({ rec, idx }))
      .filter(({ rec }) => {
        if (sectionFilter !== 'all' && rec.section !== sectionFilter) return false;
        return rec.isAttempted && !rec.isCorrect;
      });
  }, [attempt.records, sectionFilter]);

  // Refs so callbacks inside useVoiceTutor always see fresh filteredRecords & studyView
  const filteredRecordsRef = useRef(filteredRecords);
  filteredRecordsRef.current = filteredRecords;

  const studyViewRef = useRef(studyView);
  studyViewRef.current = studyView;

  const playNextAutoRef = useRef<((completedQuestionId: string) => void) | null>(null);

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
      if (studyViewRef.current === 'focus') {
        setFocusedQuestionId(questionId);
      } else {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(`review-q-${questionId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      }
    },
    onSingleItemComplete: (completedQuestionId) => {
      playNextAutoRef.current?.(completedQuestionId);
    },
  });

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Wire auto-play next question when explicitly opted-in by the user
  useEffect(() => {
    playNextAutoRef.current = (completedQuestionId: string) => {
      const curSettings = settingsRef.current;
      if (!curSettings.autoPlayNextQuestion || studyViewRef.current !== 'focus') return;

      const list = filteredRecordsRef.current;
      const curIdx = list.findIndex((item) => item.rec.questionId === completedQuestionId);
      if (curIdx === -1 || curIdx + 1 >= list.length) return;

      const nextEntry = list[curIdx + 1];
      const nextQ = QUESTION_BY_ID[nextEntry.rec.questionId];
      if (!nextQ) return;

      setFocusedQuestionId(nextQ.id);
      const mode: VoicePlayMode = curSettings.autoExplainAllOptions
        ? 'explain_all_options'
        : 'explain_answer';
      const sections = buildAudioSectionsForQuestion({
        question: nextQ,
        questionNumber: nextEntry.idx + 1,
        selectedOption: nextEntry.rec.selectedOption,
        mode,
        style: curSettings.explanationStyle,
      });
      playQueue([
        {
          question: nextQ,
          questionNumber: nextEntry.idx + 1,
          selectedOption: nextEntry.rec.selectedOption,
          mode,
          sections,
        },
      ]);
    };
  }, [playQueue]);

  // Keep focusedQuestionId valid when filters change
  useEffect(() => {
    if (filteredRecords.length === 0) {
      setFocusedQuestionId(null);
      return;
    }
    if (!focusedQuestionId || !filteredRecords.some((f) => f.rec.questionId === focusedQuestionId)) {
      setFocusedQuestionId(filteredRecords[0].rec.questionId);
    }
  }, [filteredRecords, focusedQuestionId]);

  const focusedPosition = useMemo(() => {
    if (filteredRecords.length === 0) return -1;
    const idx = filteredRecords.findIndex((f) => f.rec.questionId === focusedQuestionId);
    return idx === -1 ? 0 : idx;
  }, [filteredRecords, focusedQuestionId]);

  const handleStepFocused = useCallback(
    (delta: -1 | 1) => {
      if (filteredRecords.length === 0) return;
      const nextPos = Math.max(0, Math.min(filteredRecords.length - 1, focusedPosition + delta));
      const target = filteredRecords[nextPos];
      if (!target) return;
      setFocusedQuestionId(target.rec.questionId);

      if (settings.autoReadOnOpen && capability.supported) {
        const q = QUESTION_BY_ID[target.rec.questionId];
        if (!q) return;
        const mode: VoicePlayMode = settings.autoExplainAllOptions
          ? 'explain_all_options'
          : 'explain_answer';
        const sections = buildAudioSectionsForQuestion({
          question: q,
          questionNumber: target.idx + 1,
          selectedOption: target.rec.selectedOption,
          mode,
          style: settings.explanationStyle,
        });
        playQueue([
          {
            question: q,
            questionNumber: target.idx + 1,
            selectedOption: target.rec.selectedOption,
            mode,
            sections,
          },
        ]);
      } else if (playback.status !== 'idle') {
        stop();
      }
    },
    [
      capability.supported,
      filteredRecords,
      focusedPosition,
      playQueue,
      playback.status,
      settings.autoExplainAllOptions,
      settings.autoReadOnOpen,
      settings.explanationStyle,
      stop,
    ]
  );

  // Keyboard navigation in Focused Tutor View
  useEffect(() => {
    if (studyView !== 'focus' || settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepFocused(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepFocused(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepFocused, settingsOpen, studyView]);

  const handleSaveNote = useCallback((questionId: string, note: string) => {
    setStudyNotes((prev) => {
      const next = { ...prev };
      if (note.trim().length === 0) {
        delete next[questionId];
      } else {
        next[questionId] = note;
      }
      saveStudyNotes(next);
      return next;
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

  const handlePlayPlaylist = useCallback(
    (
      items: { rec: CompletedAttempt['records'][number]; idx: number }[],
      mode: 'playlist_wrong' | 'playlist_all'
    ) => {
      const queueItems: ActiveQueueItem[] = [];
      for (const { rec, idx } of items) {
        const q = QUESTION_BY_ID[rec.questionId];
        if (!q) continue;
        const sections = buildAudioSectionsForQuestion({
          question: q,
          questionNumber: idx + 1,
          selectedOption: rec.selectedOption,
          mode,
          style: settings.explanationStyle,
        });
        queueItems.push({
          question: q,
          questionNumber: idx + 1,
          selectedOption: rec.selectedOption,
          mode,
          sections,
        });
      }
      if (queueItems.length > 0) {
        playQueue(queueItems);
      }
    },
    [playQueue, settings.explanationStyle]
  );

  const handleEnterFocusView = useCallback(() => {
    setStudyView('focus');
    if (filteredRecords.length > 0 && !focusedQuestionId) {
      setFocusedQuestionId(filteredRecords[0].rec.questionId);
    }
  }, [filteredRecords, focusedQuestionId]);

  const clearedCutoff = attempt.netScore >= cutoff.targetScore;
  const scoreDelta = Number((attempt.netScore - cutoff.targetScore).toFixed(2));
  const readinessPct =
    attempt.totalQuestions > 0
      ? Math.max(0, Math.min(100, Math.round((attempt.netScore / attempt.totalQuestions) * 100)))
      : 0;
  const targetPct =
    attempt.totalQuestions > 0
      ? Math.max(0, Math.min(100, Math.round((cutoff.targetScore / attempt.totalQuestions) * 100)))
      : 0;

  const activeQueueItem = playback.queue[playback.queueIndex];
  const activeQueueSectionsCount = activeQueueItem?.sections.length ?? 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              stop();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portal
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900">{attempt.title}</h1>
          <p className="text-xs text-slate-500 font-mono-tabular">
            Completed {new Date(attempt.completedAt).toLocaleString()} · Difficulty:{' '}
            {attempt.difficulty.toUpperCase()} · Time Used:{' '}
            {formatDuration(attempt.timeUsedSeconds)} / {formatDuration(attempt.durationSeconds)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            stop();
            onRetrySamePaper();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retake This Paper
        </button>
      </div>

      {/* KPI Summary & Cut-Off Readiness Meter */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 col-span-2 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Net Score (+1.00 / −0.25)</p>
              <p className="mt-1 font-mono-tabular text-3xl font-bold text-slate-900">
                {attempt.netScore.toFixed(2)}
                <span className="text-sm font-normal text-slate-400">
                  {' '}
                  / {attempt.totalQuestions}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">{cutoff.bandLabel}</p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  clearedCutoff ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {clearedCutoff ? 'Above Cut-Off' : 'Below Cut-Off'} ({cutoff.targetScore}) ·{' '}
                {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta}
              </p>
            </div>
          </div>

          {/* Predicted Cut-Off Readiness Meter */}
          <div className="mt-4 space-y-1.5">
            <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  clearedCutoff ? 'bg-emerald-600' : 'bg-blue-700'
                }`}
                style={{ width: `${readinessPct}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                style={{ left: `${targetPct}%` }}
                title={`Target Cut-Off: ${cutoff.targetScore}`}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 font-mono-tabular">
              <span>0</span>
              <span>Target: {cutoff.targetScore}</span>
              <span>{attempt.totalQuestions}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Accuracy & Attempt</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-slate-900">
            {attempt.accuracyPercent}%
          </p>
          <p className="mt-2 text-xs text-slate-600 font-mono-tabular">
            Attempt Rate: {attempt.attemptRatePercent}%
          </p>
          <p className="mt-1 text-xs text-rose-700 font-mono-tabular">
            Negative Loss: −{attempt.negativeMarks.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Response Counts</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            <span className="text-emerald-700">{attempt.correctCount}</span>
            <span className="text-slate-300 mx-1.5">/</span>
            <span className="text-rose-700">{attempt.wrongCount}</span>
          </p>
          <p className="mt-2 text-xs text-slate-600 font-mono-tabular">
            Gross: +{attempt.grossScore.toFixed(2)} · Skipped: {attempt.unattemptedCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-500">Pacing Telemetry</p>
          <div className="mt-2 space-y-1.5 text-xs font-mono-tabular">
            <div className="flex justify-between">
              <span className="text-emerald-700 font-medium">Optimal</span>
              <span className="font-semibold text-slate-900">{pacingSummary.Optimal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700 font-medium">Rushed</span>
              <span className="font-semibold text-slate-900">{pacingSummary.Rushed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-rose-700 font-medium">Slow / Overtime</span>
              <span className="font-semibold text-slate-900">
                {pacingSummary['Slow/Overtime']}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section-wise & Question-Type Analytics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">
            Section-Wise Breakdown
          </h2>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Section</th>
                <th className="py-2 px-2 font-semibold text-right">Q</th>
                <th className="py-2 px-2 font-semibold text-right">Right</th>
                <th className="py-2 px-2 font-semibold text-right">Wrong</th>
                <th className="py-2 px-2 font-semibold text-right">Net</th>
                <th className="py-2 px-2 font-semibold text-right">Acc</th>
                <th className="py-2 pl-2 font-semibold text-right">Avg Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono-tabular">
              {sectionStats.map((s) => (
                <tr key={s.section}>
                  <td className="py-2.5 pr-3 font-sans font-medium text-slate-900">{s.label}</td>
                  <td className="py-2.5 px-2 text-right text-slate-600">{s.total}</td>
                  <td className="py-2.5 px-2 text-right text-emerald-700 font-semibold">
                    {s.correct}
                  </td>
                  <td className="py-2.5 px-2 text-right text-rose-700 font-semibold">{s.wrong}</td>
                  <td className="py-2.5 px-2 text-right font-bold text-slate-900">
                    {s.netScore.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-slate-700">{s.accuracy}%</td>
                  <td className="py-2.5 pl-2 text-right text-slate-600">{s.avgTimeSeconds}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 overflow-x-auto">
          <h2 className="font-display text-base font-bold text-slate-900 mb-4">
            Question-Type Matrix & Weakest Sub-Topics
          </h2>
          <div className="space-y-5">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Question Format</th>
                  <th className="py-1.5 px-2 font-semibold text-right">R / W</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Avg Time</th>
                  <th className="py-1.5 pl-2 font-semibold text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-tabular">
                {qTypeStats
                  .filter((qt) => qt.total > 0)
                  .map((qt) => (
                    <tr key={qt.type}>
                      <td className="py-2 pr-2 font-sans font-medium text-slate-800">
                        {qt.label}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-600">
                        {qt.correct} / {qt.wrong}
                      </td>
                      <td className="py-2 px-2 text-right text-slate-600">
                        {qt.avgTimeSeconds}s
                      </td>
                      <td className="py-2 pl-2 text-right font-semibold text-slate-900">
                        {qt.accuracy}%
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            {subTopicStats.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-semibold text-slate-600">
                  Top 5 Weakest Sub-Topics Heatmap
                </p>
                <div className="space-y-2">
                  {subTopicStats.slice(0, 5).map((st) => {
                    const heatCls =
                      st.accuracy < 40
                        ? 'bg-rose-600'
                        : st.accuracy < 70
                          ? 'bg-amber-500'
                          : 'bg-emerald-600';
                    return (
                      <div key={`${st.section}-${st.subTopic}`} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-700 truncate pr-2">
                            {st.subTopic}{' '}
                            <span className="text-slate-400">
                              ({SECTION_META[st.section].shortLabel})
                            </span>
                          </span>
                          <span className="font-mono-tabular font-semibold text-slate-900 shrink-0">
                            {st.accuracy}% · {st.netImpact >= 0 ? `+${st.netImpact}` : st.netImpact}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${heatCls}`}
                            style={{ width: `${Math.max(6, st.accuracy)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Smart Answer Review & Offline Voice Tutor */}
      <section className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Smart Answer Review &amp; Offline Voice Tutor ({filteredRecords.length})
              </h2>
              <p className="text-xs text-slate-500">
                Inspect every option A–D, diagnose mistakes, save local revision notes, or listen
                hands-free offline.
              </p>
            </div>

            {/* Voice Tutor Playlist & Settings Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!capability.supported || wrongPlaylistRecords.length === 0}
                onClick={() => handlePlayPlaylist(wrongPlaylistRecords, 'playlist_wrong')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Headphones className="h-3.5 w-3.5" />
                Listen to Wrong Answers ({wrongPlaylistRecords.length})
              </button>

              <button
                type="button"
                disabled={!capability.supported || filteredRecords.length === 0}
                onClick={() => handlePlayPlaylist(filteredRecords, 'playlist_all')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Listen to Entire Review ({filteredRecords.length})
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Voice Settings ({settings.rate.toFixed(2)}×)
              </button>
            </div>
          </div>

          {!capability.supported && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 flex items-center gap-2 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Web Speech API is not supported in this browser. All written Smart Answer
                Explanations, option breakdowns, and local notes continue to work 100% offline.
              </span>
            </div>
          )}

          {/* Filters + Study View Switcher */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value as SectionId | 'all')}
                aria-label="Filter solutions by section"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="all">All Sections</option>
                {availableSections.map((sec) => (
                  <option key={sec} value={sec}>
                    {SECTION_META[sec].shortLabel}
                  </option>
                ))}
              </select>

              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
                {(
                  [
                    { id: 'all', label: `All (${attempt.records.length})` },
                    { id: 'wrong', label: `Wrong (${attempt.wrongCount})` },
                    { id: 'unattempted', label: `Skipped (${attempt.unattemptedCount})` },
                    { id: 'correct', label: `Correct (${attempt.correctCount})` },
                    { id: 'bookmarked', label: `Bookmarked (${bookmarkedCount})` },
                    {
                      id: 'marked',
                      label: `Marked (${attempt.records.filter((r) => r.markedForReview).length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List vs Focused Tutor View */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 self-start xl:self-auto">
              <button
                type="button"
                onClick={() => setStudyView('list')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  studyView === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                List View
              </button>
              <button
                type="button"
                onClick={handleEnterFocusView}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  studyView === 'focus'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Focused Tutor View
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Active Audio Queue Player Bar */}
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
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-blue-300">
                        {playback.status === 'paused' ? 'Paused' : 'Speaking Offline'}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="font-mono-tabular font-semibold">
                        Q{activeQueueItem?.questionNumber ?? '-'} ({playback.queueIndex + 1}/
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

        {filteredRecords.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              No questions match this review filter
            </p>
            <p className="text-xs text-slate-500">
              Switch back to All Questions or change your section filter to inspect explanations.
            </p>
          </div>
        ) : studyView === 'focus' ? (
          (() => {
            const currentEntry = filteredRecords[focusedPosition] ?? filteredRecords[0];
            const q = currentEntry ? QUESTION_BY_ID[currentEntry.rec.questionId] : null;
            if (!currentEntry || !q) return null;
            const isBookmarked = Boolean(
              vault[q.id] && (vault[q.id].reason === 'bookmark' || vault[q.id].reason === 'both')
            );

            return (
              <div className="space-y-4">
                {/* Focused Stepper Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <button
                    type="button"
                    disabled={focusedPosition <= 0}
                    onClick={() => handleStepFocused(-1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous Question
                  </button>

                  <div className="text-xs font-mono-tabular text-slate-600 text-center">
                    <span className="font-bold text-slate-900">
                      Reviewing {focusedPosition + 1} of {filteredRecords.length}
                    </span>{' '}
                    · Paper Q{currentEntry.idx + 1} · Tip: Use Left/Right Arrow Keys
                  </div>

                  <button
                    type="button"
                    disabled={focusedPosition >= filteredRecords.length - 1}
                    onClick={() => handleStepFocused(1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    Next Question
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <SmartQuestionReviewCard
                  key={q.id}
                  domId={`review-q-${q.id}`}
                  question={q}
                  questionNumber={currentEntry.idx + 1}
                  selectedOption={currentEntry.rec.selectedOption}
                  timeSpentSeconds={currentEntry.rec.timeSpentSeconds}
                  pacingTag={currentEntry.rec.pacingTag}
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
            );
          })()
        ) : (
          <div className="space-y-4">
            {filteredRecords.map(({ rec, idx }) => {
              const q = QUESTION_BY_ID[rec.questionId];
              if (!q) return null;
              const isBookmarked = Boolean(
                vault[q.id] && (vault[q.id].reason === 'bookmark' || vault[q.id].reason === 'both')
              );

              return (
                <SmartQuestionReviewCard
                  key={q.id}
                  domId={`review-q-${q.id}`}
                  question={q}
                  questionNumber={idx + 1}
                  selectedOption={rec.selectedOption}
                  timeSpentSeconds={rec.timeSpentSeconds}
                  pacingTag={rec.pacingTag}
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
              );
            })}
          </div>
        )}
      </section>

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
