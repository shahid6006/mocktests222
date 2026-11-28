import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { ALL_QUESTIONS } from '../data';
import {
  DifficultyLevel,
  QuestionType,
  SECTION_META,
  SECTION_ORDER,
  SectionId,
} from '../types/exam';

interface CustomDrillBuilderProps {
  attemptedQuestionIds: Set<string>;
  onLaunchCustomDrill: (params: {
    difficulty: DifficultyLevel | 'mixed';
    sections: SectionId[];
    questionTypes: QuestionType[];
    count: number;
    durationMinutes: number;
    preferFresh: boolean;
  }) => void;
}

const COUNTS = [10, 25, 50, 100];
const DURATIONS = [15, 30, 60, 120];
const QUESTION_TYPES: Array<{ id: QuestionType; label: string }> = [
  { id: 'direct', label: 'Direct Conceptual' },
  { id: 'statement', label: 'Statement-Based' },
  { id: 'incorrect', label: 'Incorrect / Exception' },
  { id: 'match', label: 'Match the Following' },
];

export function CustomDrillBuilder({
  attemptedQuestionIds,
  onLaunchCustomDrill,
}: CustomDrillBuilderProps) {
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'mixed'>('mixed');
  const [selectedSections, setSelectedSections] = useState<SectionId[]>([...SECTION_ORDER]);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>([
    'direct',
    'statement',
    'incorrect',
    'match',
  ]);
  const [count, setCount] = useState<number>(25);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [preferFresh, setPreferFresh] = useState<boolean>(true);

  const availablePoolCount = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (difficulty !== 'mixed' && q.difficulty !== difficulty) return false;
      if (!selectedSections.includes(q.section)) return false;
      return selectedTypes.includes(q.questionType);
    }).length;
  }, [difficulty, selectedSections, selectedTypes]);

  const freshCount = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (difficulty !== 'mixed' && q.difficulty !== difficulty) return false;
      if (!selectedSections.includes(q.section)) return false;
      if (!selectedTypes.includes(q.questionType)) return false;
      return !attemptedQuestionIds.has(q.id);
    }).length;
  }, [difficulty, selectedSections, selectedTypes, attemptedQuestionIds]);

  const toggleSection = (sec: SectionId) => {
    setSelectedSections((prev) => {
      if (prev.includes(sec)) {
        return prev.length > 1 ? prev.filter((s) => s !== sec) : prev;
      }
      return [...prev, sec];
    });
  };

  const toggleType = (qt: QuestionType) => {
    setSelectedTypes((prev) => {
      if (prev.includes(qt)) {
        return prev.length > 1 ? prev.filter((t) => t !== qt) : prev;
      }
      return [...prev, qt];
    });
  };

  const effectiveCount = Math.min(count, availablePoolCount);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Custom Sectional & Format Drill
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Target weak syllabus subjects, difficulty tiers, or specific question formats (such as
          Hard Statement-Only drills) into a timed CBT practice set.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        {/* Difficulty */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-slate-700">Difficulty Tier</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                { id: 'mixed', label: 'Mixed All Tiers' },
                { id: 'easy', label: 'Easy' },
                { id: 'medium', label: 'Medium' },
                { id: 'hard', label: 'Hard' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDifficulty(opt.id)}
                className={`rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  difficulty === opt.id
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Question Format */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">
              Question Format (Select at least 1)
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setDifficulty('hard');
                  setSelectedTypes(['statement']);
                  setCount(25);
                }}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Preset: Hard Statement-Only
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedTypes(['direct', 'statement', 'incorrect', 'match'])
                }
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                All Formats
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {QUESTION_TYPES.map((qt) => {
              const active = selectedTypes.includes(qt.id);
              return (
                <button
                  key={qt.id}
                  type="button"
                  onClick={() => toggleType(qt.id)}
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate pr-2">{qt.label}</span>
                  <span
                    className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center text-[10px] font-bold ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">
              Syllabus Sections (Select at least 1)
            </label>
            <button
              type="button"
              onClick={() => setSelectedSections([...SECTION_ORDER])}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Select All 5
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SECTION_ORDER.map((sec) => {
              const active = selectedSections.includes(sec);
              const meta = SECTION_META[sec];
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => toggleSection(sec)}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold">{meta.shortLabel}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-mono-tabular">
                      {ALL_QUESTIONS.filter((q) => q.section === sec).length} total Qs
                    </p>
                  </div>
                  <span
                    className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                      active
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count & Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700">
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCount(c)}
                  className={`rounded-lg border py-2 text-xs font-mono-tabular font-semibold cursor-pointer ${
                    count === c
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700">
              Timer Duration (Minutes)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationMinutes(d)}
                  className={`rounded-lg border py-2 text-xs font-mono-tabular font-semibold cursor-pointer ${
                    durationMinutes === d
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Freshness Toggle */}
        <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Prioritize Unattempted Questions
            </p>
            <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
              {freshCount} unattempted out of {availablePoolCount} matching questions
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferFresh}
            onChange={(e) => setPreferFresh(e.target.checked)}
            className="h-4 w-4 accent-blue-700"
          />
        </label>

        {/* Launch Row */}
        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-600 font-mono-tabular">
            Ready: <span className="font-semibold text-slate-900">{effectiveCount} MCQs</span> ·{' '}
            <span>{durationMinutes} Mins</span> · <span>+1 / −0.25 Marking</span>
          </div>
          <button
            type="button"
            disabled={effectiveCount === 0}
            onClick={() =>
              onLaunchCustomDrill({
                difficulty,
                sections: selectedSections,
                questionTypes: selectedTypes,
                count: effectiveCount,
                durationMinutes,
                preferFresh,
              })
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            Launch Custom Drill
          </button>
        </div>
      </div>
    </div>
  );
}
