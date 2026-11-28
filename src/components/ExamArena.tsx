import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  FileText,
  Flag,
  LayoutGrid,
  Pause,
  Send,
  User,
  X,
} from 'lucide-react';
import {
  CandidateProfile,
  InProgressExam,
  OMRStatus,
  Question,
  QuestionAttemptState,
  SECTION_META,
  SECTION_ORDER,
  SectionId,
  VaultEntry,
} from '../types/exam';
import { formatDuration } from '../utils/analytics';
import { QuestionContent } from './QuestionContent';

interface ExamArenaProps {
  exam: InProgressExam;
  questions: Question[];
  profile: CandidateProfile;
  vault: Record<string, VaultEntry>;
  onChangeFontSize: (fontSize: CandidateProfile['fontSize']) => void;
  onToggleBookmark: (questionId: string) => void;
  onSyncExamProgress: (updated: InProgressExam) => void;
  onPauseAndExit: (updated: InProgressExam) => void;
  onSubmitExam: (finalExam: InProgressExam) => void;
}

export function getOMRStatus(st: QuestionAttemptState | undefined): OMRStatus {
  if (!st || !st.visited) return 'not_visited';
  const hasAnswer = st.selectedOption !== null;
  if (hasAnswer && st.markedForReview) return 'answered_marked';
  if (hasAnswer) return 'answered';
  if (st.markedForReview) return 'marked';
  return 'not_answered';
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ExamArena({
  exam,
  questions,
  profile,
  vault,
  onChangeFontSize,
  onToggleBookmark,
  onSyncExamProgress,
  onPauseAndExit,
  onSubmitExam,
}: ExamArenaProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(exam.currentIndex);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(exam.remainingSeconds);
  const [states, setStates] = useState<Record<string, QuestionAttemptState>>(() => {
    const initial = { ...exam.states };
    const firstQ = questions[exam.currentIndex];
    if (firstQ) {
      initial[firstQ.id] = {
        questionId: firstQ.id,
        selectedOption: initial[firstQ.id]?.selectedOption ?? null,
        markedForReview: initial[firstQ.id]?.markedForReview ?? false,
        visited: true,
        timeSpentSeconds: initial[firstQ.id]?.timeSpentSeconds ?? 0,
      };
    }
    return initial;
  });

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFullPaperModal, setShowFullPaperModal] = useState(false);
  const [fullPaperSection, setFullPaperSection] = useState<SectionId | 'all'>('all');
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);

  const currentQuestion = questions[currentIndex];

  const snapshotRef = useRef({ currentIndex, remainingSeconds, states });
  snapshotRef.current = { currentIndex, remainingSeconds, states };

  const buildSnapshot = useCallback((): InProgressExam => {
    const snap = snapshotRef.current;
    return {
      ...exam,
      currentIndex: snap.currentIndex,
      remainingSeconds: snap.remainingSeconds,
      states: snap.states,
    };
  }, [exam]);

  // Countdown + active-question time tracking every second
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          onSubmitExam({
            ...exam,
            currentIndex: snapshotRef.current.currentIndex,
            remainingSeconds: 0,
            states: snapshotRef.current.states,
          });
          return 0;
        }
        return prev - 1;
      });

      setStates((prevStates) => {
        const q = questions[snapshotRef.current.currentIndex];
        if (!q) return prevStates;
        const existing = prevStates[q.id] ?? {
          questionId: q.id,
          selectedOption: null,
          markedForReview: false,
          visited: true,
          timeSpentSeconds: 0,
        };
        return {
          ...prevStates,
          [q.id]: {
            ...existing,
            visited: true,
            timeSpentSeconds: existing.timeSpentSeconds + 1,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [exam, onSubmitExam, questions]);

  // Persist progress periodically every 5 seconds AND immediately when app is backgrounded/closed
  useEffect(() => {
    const flushNow = () => {
      onSyncExamProgress(buildSnapshot());
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushNow();
      }
    };
    const saver = window.setInterval(flushNow, 5000);
    window.addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(saver);
      window.removeEventListener('pagehide', flushNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [buildSnapshot, onSyncExamProgress]);

  const jumpToQuestion = useCallback(
    (targetIdx: number) => {
      if (targetIdx < 0 || targetIdx >= questions.length) return;
      const targetQ = questions[targetIdx];
      setCurrentIndex(targetIdx);
      setStates((prev) => {
        const existing = prev[targetQ.id];
        if (existing?.visited) return prev;
        return {
          ...prev,
          [targetQ.id]: {
            questionId: targetQ.id,
            selectedOption: existing?.selectedOption ?? null,
            markedForReview: existing?.markedForReview ?? false,
            visited: true,
            timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
          },
        };
      });
      setMobilePaletteOpen(false);
      setShowFullPaperModal(false);
    },
    [questions]
  );

  const selectOption = useCallback(
    (optIdx: 0 | 1 | 2 | 3) => {
      if (!currentQuestion) return;
      setStates((prev) => {
        const existing = prev[currentQuestion.id] ?? {
          questionId: currentQuestion.id,
          selectedOption: null,
          markedForReview: false,
          visited: true,
          timeSpentSeconds: 0,
        };
        return {
          ...prev,
          [currentQuestion.id]: {
            ...existing,
            visited: true,
            selectedOption: optIdx,
          },
        };
      });
    },
    [currentQuestion]
  );

  const clearResponse = useCallback(() => {
    if (!currentQuestion) return;
    setStates((prev) => {
      const existing = prev[currentQuestion.id];
      if (!existing) return prev;
      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          selectedOption: null,
        },
      };
    });
  }, [currentQuestion]);

  const handleSaveAndNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      jumpToQuestion(currentIndex + 1);
    } else {
      setShowSubmitModal(true);
    }
  }, [currentIndex, jumpToQuestion, questions.length]);

  const handleMarkAndNext = useCallback(() => {
    if (!currentQuestion) return;
    setStates((prev) => {
      const existing = prev[currentQuestion.id] ?? {
        questionId: currentQuestion.id,
        selectedOption: null,
        markedForReview: false,
        visited: true,
        timeSpentSeconds: 0,
      };
      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          visited: true,
          markedForReview: !existing.markedForReview,
        },
      };
    });
    if (currentIndex < questions.length - 1) {
      jumpToQuestion(currentIndex + 1);
    }
  }, [currentIndex, currentQuestion, jumpToQuestion, questions.length]);

  // Keyboard shortcuts: 1-4 (select), S (Save & Next), M (Mark for Review), C (Clear), Left/Right Arrows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal || showFullPaperModal) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === '1') selectOption(0);
      else if (key === '2') selectOption(1);
      else if (key === '3') selectOption(2);
      else if (key === '4') selectOption(3);
      else if (key === 's') {
        e.preventDefault();
        handleSaveAndNext();
      } else if (key === 'm') {
        e.preventDefault();
        handleMarkAndNext();
      } else if (key === 'c') {
        e.preventDefault();
        clearResponse();
      } else if (e.key === 'ArrowRight') {
        jumpToQuestion(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        jumpToQuestion(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    clearResponse,
    currentIndex,
    handleMarkAndNext,
    handleSaveAndNext,
    jumpToQuestion,
    selectOption,
    showFullPaperModal,
    showSubmitModal,
  ]);

  const sectionTabs = useMemo(() => {
    const map = new Map<SectionId, { firstIdx: number; total: number; answered: number }>();
    questions.forEach((q, idx) => {
      const existing = map.get(q.section);
      const isAns =
        states[q.id]?.selectedOption !== null && states[q.id]?.selectedOption !== undefined;
      if (!existing) {
        map.set(q.section, { firstIdx: idx, total: 1, answered: isAns ? 1 : 0 });
      } else {
        existing.total += 1;
        if (isAns) existing.answered += 1;
      }
    });
    return SECTION_ORDER.filter((sec) => map.has(sec)).map((sec) => ({
      section: sec,
      label: SECTION_META[sec].shortLabel,
      ...map.get(sec)!,
    }));
  }, [questions, states]);

  const omrCounts = useMemo(() => {
    const counts: Record<OMRStatus, number> = {
      answered: 0,
      not_answered: 0,
      marked: 0,
      answered_marked: 0,
      not_visited: 0,
    };
    for (const q of questions) {
      counts[getOMRStatus(states[q.id])] += 1;
    }
    return counts;
  }, [questions, states]);

  const fullPaperQuestions = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => fullPaperSection === 'all' || q.section === fullPaperSection);
  }, [fullPaperSection, questions]);

  if (!currentQuestion) {
    return (
      <div className="p-8 text-center text-sm text-slate-600">
        No questions loaded for this session.
      </div>
    );
  }

  const activeState = states[currentQuestion.id];
  const isBookmarked = Boolean(
    vault[currentQuestion.id] &&
      (vault[currentQuestion.id].reason === 'bookmark' ||
        vault[currentQuestion.id].reason === 'both')
  );
  const lowTime = remainingSeconds <= 300;

  const renderPaletteGrid = () => (
    <div className="space-y-5">
      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded bg-emerald-600 text-[11px] font-bold text-white shrink-0">
            {omrCounts.answered}
          </span>
          <span className="text-slate-700 truncate">Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded border border-rose-400 bg-rose-50 text-[11px] font-bold text-rose-800 shrink-0">
            {omrCounts.not_answered}
          </span>
          <span className="text-slate-700 truncate">Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded bg-violet-700 text-[11px] font-bold text-white shrink-0">
            {omrCounts.marked}
          </span>
          <span className="text-slate-700 truncate">Marked</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded bg-indigo-700 text-[11px] font-bold text-white ring-2 ring-emerald-400 shrink-0">
            {omrCounts.answered_marked}
          </span>
          <span className="text-slate-700 truncate">Ans & Marked</span>
        </div>
        <div className="flex items-center gap-2 col-span-2">
          <span className="font-mono-tabular inline-flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-slate-100 text-[11px] font-semibold text-slate-600 shrink-0">
            {omrCounts.not_visited}
          </span>
          <span className="text-slate-700">Not Visited</span>
        </div>
      </div>

      {/* Number Grid */}
      <div className="border-t border-slate-200 pt-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-slate-600">
            Question Palette ({questions.length})
          </p>
          <button
            type="button"
            onClick={() => setShowFullPaperModal(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            Question Paper
          </button>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const st = getOMRStatus(states[q.id]);
            const isCurrent = idx === currentIndex;
            let cls = 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200';
            if (st === 'answered') {
              cls = 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700';
            } else if (st === 'not_answered') {
              cls = 'border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100';
            } else if (st === 'marked') {
              cls = 'border-violet-700 bg-violet-700 text-white hover:bg-violet-800';
            } else if (st === 'answered_marked') {
              cls =
                'border-indigo-700 bg-indigo-700 text-white ring-2 ring-emerald-400 hover:bg-indigo-800';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => jumpToQuestion(idx)}
                aria-label={`Question ${idx + 1}, status ${st.replace('_', ' ')}`}
                className={`font-mono-tabular h-9 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${cls} ${
                  isCurrent ? 'outline-2 outline-offset-2 outline-blue-700' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top CBT Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 sm:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 items-center justify-center">
              {!avatarImgFailed ? (
                <img
                  src="/src/assets/images/avatar_candidate_1795843374779.jpg"
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-4 w-4 text-slate-500" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                {exam.config.title}
              </h1>
              <p className="text-xs text-slate-500 font-mono-tabular truncate">
                {profile.name} · {profile.rollNumber} · {profile.category} · +1 / −0.25
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Font size switcher */}
            <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(['sm', 'md', 'lg'] as CandidateProfile['fontSize'][]).map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFontSize(sz)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    profile.fontSize === sz
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {i === 0 ? 'A-' : i === 1 ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFullPaperModal(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              Question Paper
            </button>

            {/* Countdown Timer */}
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono-tabular text-sm font-bold ${
                lowTime
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
              aria-live="polite"
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatDuration(remainingSeconds)}</span>
              {lowTime && <span className="text-[11px] font-semibold">LOW TIME</span>}
            </div>

            <button
              type="button"
              onClick={() => onPauseAndExit(buildSnapshot())}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Pause className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pause & Save</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Test
            </button>
          </div>
        </div>
      </header>

      {/* Section Tabs */}
      <div className="border-b border-slate-200 bg-white px-4 sm:px-6 py-2">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {sectionTabs.map((tab) => {
              const active = tab.section === currentQuestion.section;
              return (
                <button
                  key={tab.section}
                  type="button"
                  onClick={() => jumpToQuestion(tab.firstIdx)}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {tab.answered}/{tab.total}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobilePaletteOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Palette
          </button>
        </div>
      </div>

      {/* Main Split Arena */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Question Workspace */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="space-y-6">
            {/* Question Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono-tabular text-sm font-bold text-slate-900">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{SECTION_META[currentQuestion.section].shortLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.subTopic}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-slate-500">
                  {currentQuestion.id} ({currentQuestion.difficulty.toUpperCase()})
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-tabular text-xs text-slate-500">
                  Time: {formatDuration(activeState?.timeSpentSeconds ?? 0)}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </div>

            <QuestionContent
              question={currentQuestion}
              fontSize={profile.fontSize}
              selectedOption={activeState?.selectedOption ?? null}
              onSelectOption={selectOption}
            />
          </div>

          {/* Action Bar + Shortcut Strip */}
          <div className="mt-8 pt-5 border-t border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleMarkAndNext}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeState?.markedForReview
                      ? 'border-violet-700 bg-violet-50 text-violet-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {activeState?.markedForReview ? 'Unmark & Next' : 'Mark for Review & Next'}
                </button>

                <button
                  type="button"
                  onClick={clearResponse}
                  disabled={
                    activeState?.selectedOption === null ||
                    activeState?.selectedOption === undefined
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear Response
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => jumpToQuestion(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer whitespace-nowrap"
                >
                  {currentIndex === questions.length - 1 ? 'Review & Submit' : 'Save & Next'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="hidden sm:block text-[11px] text-slate-500 font-mono-tabular">
              Shortcuts: 1–4 Select Option · S Save & Next · M Mark for Review · C Clear · ←/→
              Navigate
            </p>
          </div>
        </section>

        {/* Desktop OMR Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 rounded-xl border border-slate-200 bg-white p-5 h-fit sticky top-24">
          {renderPaletteGrid()}
        </aside>
      </main>

      {/* Mobile OMR Palette Drawer */}
      {mobilePaletteOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-80 max-w-full bg-white h-full p-5 overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h2 className="font-display text-sm font-bold text-slate-900">OMR Palette</h2>
              <button
                type="button"
                onClick={() => setMobilePaletteOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderPaletteGrid()}
          </div>
        </div>
      )}

      {/* Question Paper Full View Modal */}
      {showFullPaperModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-paper-title"
        >
          <div className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200">
              <div>
                <h2 id="full-paper-title" className="font-display text-lg font-bold text-slate-900">
                  Question Paper Full View ({fullPaperQuestions.length} Questions)
                </h2>
                <p className="text-xs text-slate-500">
                  Scan all questions and click any item to jump directly to it.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={fullPaperSection}
                  onChange={(e) => setFullPaperSection(e.target.value as SectionId | 'all')}
                  aria-label="Filter full paper by section"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="all">All Sections ({questions.length})</option>
                  {sectionTabs.map((tab) => (
                    <option key={tab.section} value={tab.section}>
                      {tab.label} ({tab.total})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowFullPaperModal(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close question paper view"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {fullPaperQuestions.map(({ q, idx }) => {
                const st = states[q.id];
                const selected = st?.selectedOption;
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 p-4 space-y-2 hover:border-slate-300"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-slate-900">
                        Q{idx + 1} · {SECTION_META[q.section].shortLabel} · {q.subTopic}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-slate-600">
                          {selected !== null && selected !== undefined
                            ? `Selected: ${LETTERS[selected]}`
                            : 'Not answered'}
                        </span>
                        <button
                          type="button"
                          onClick={() => jumpToQuestion(idx)}
                          className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          Jump to Q{idx + 1}
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-800">{q.stem}</p>
                    {q.statements && q.statements.length > 0 && (
                      <div className="text-xs text-slate-600 space-y-0.5 pl-2">
                        {q.statements.map((s, si) => (
                          <p key={si}>{s}</p>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 pt-1">
                      {q.options.map((o, oi) => (
                        <div
                          key={oi}
                          className={`rounded px-2 py-1 ${
                            selected === oi
                              ? 'bg-blue-50 font-semibold text-blue-900'
                              : 'bg-slate-50'
                          }`}
                        >
                          <span className="font-mono-tabular font-semibold mr-1.5">
                            {LETTERS[oi]}.
                          </span>
                          {o}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-exam-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h2 id="submit-exam-title" className="font-display text-lg font-bold text-slate-900">
                  Submit Exam Paper?
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Once submitted, responses are graded immediately under +1 / −0.25 negative
                  marking rules. Note: Answered & Marked items are evaluated as answered.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Answered</p>
                <p className="font-mono-tabular text-lg font-bold text-emerald-700">
                  {omrCounts.answered + omrCounts.answered_marked}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Unattempted</p>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">
                  {omrCounts.not_answered + omrCounts.marked + omrCounts.not_visited}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Marked for Review</p>
                <p className="font-mono-tabular text-lg font-bold text-violet-700">
                  {omrCounts.marked + omrCounts.answered_marked}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Time Remaining</p>
                <p className="font-mono-tabular text-lg font-bold text-slate-900">
                  {formatDuration(remainingSeconds)}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={() => onSubmitExam(buildSnapshot())}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                Confirm & Evaluate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
