import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data';
import {
  CandidateProfile,
  CompletedAttempt,
  DifficultyLevel,
  InProgressExam,
  SECTION_META,
  SECTION_ORDER,
} from '../types/exam';
import { formatDuration, getCutoffBenchmark } from '../utils/analytics';
import { DedupReport, validateBankFull } from '../utils/dedupValidator';

interface PortalDashboardProps {
  profile: CandidateProfile;
  attempts: CompletedAttempt[];
  vaultCount: number;
  inProgress: InProgressExam | null;
  onUpdateProfile: (profile: CandidateProfile) => void;
  onStartMockTest: (difficulty: DifficultyLevel, testIndex: number) => void;
  onResumeInProgress: () => void;
  onDiscardInProgress: () => void;
  onViewAttemptReport: (attempt: CompletedAttempt) => void;
  onOpenCustomDrill: () => void;
}

const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; subtitle: string; focus: string }
> = {
  easy: {
    label: 'Easy Tier',
    subtitle: 'Foundational Recall & Direct Concepts',
    focus: 'Tests 1–10 · Direct statutory, historical, arithmetic, and basic IT fundamentals',
  },
  medium: {
    label: 'Medium Tier',
    subtitle: 'JKSSB Standard Exam Simulation',
    focus: 'Tests 1–10 · Applied reasoning, J&K reorganization depth, and multi-rule grammar',
  },
  hard: {
    label: 'Hard Tier',
    subtitle: 'Analytical Multi-Statement & Match Sets',
    focus: 'Tests 1–10 · Statement evaluation, exception traps, and high-order quantitative logic',
  },
};

const CATEGORIES: CandidateProfile['category'][] = ['OM', 'RBA', 'SC', 'ST', 'ALC/IB', 'OBC'];

export function PortalDashboard({
  profile,
  attempts,
  vaultCount,
  inProgress,
  onUpdateProfile,
  onStartMockTest,
  onResumeInProgress,
  onDiscardInProgress,
  onViewAttemptReport,
  onOpenCustomDrill,
}: PortalDashboardProps) {
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('medium');
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState<CandidateProfile>(profile);
  const [integrityReport, setIntegrityReport] = useState<DedupReport | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);

  const attemptStatsByTestId = useMemo(() => {
    const map = new Map<
      string,
      { count: number; bestScore: number; latest: CompletedAttempt }
    >();
    for (const att of attempts) {
      const existing = map.get(att.testId);
      if (!existing) {
        map.set(att.testId, { count: 1, bestScore: att.netScore, latest: att });
      } else {
        existing.count += 1;
        if (att.netScore > existing.bestScore) existing.bestScore = att.netScore;
        if (att.completedAt > existing.latest.completedAt) existing.latest = att;
      }
    }
    return map;
  }, [attempts]);

  const completedFullMocks = useMemo(() => {
    const uniqueIds = new Set(
      attempts.filter((a) => a.mode === 'full_mock').map((a) => a.testId)
    );
    return uniqueIds.size;
  }, [attempts]);

  const averageAccuracy = useMemo(() => {
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((acc, a) => acc + a.accuracyPercent, 0);
    return Number((sum / attempts.length).toFixed(1));
  }, [attempts]);

  const cutoffInfo = getCutoffBenchmark(selectedLevel, profile.category, 100);

  const handleRunIntegrityAudit = () => {
    const report = validateBankFull(ALL_QUESTIONS);
    setIntegrityReport(report);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...draftProfile,
      name: draftProfile.name.trim() || 'Candidate',
      rollNumber: draftProfile.rollNumber.trim() || 'JKP-2026-0001',
    });
    setEditingProfile(false);
  };

  return (
    <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>JKSSB Police Constable CBT</span>
              <span aria-hidden="true">·</span>
              <span>30 Full-Length Mock Papers</span>
              <span aria-hidden="true">·</span>
              <span>Offline Bank</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Full-Length Computer-Based Test Suite for JKSSB Police Constable
            </h1>

            <p className="text-[15px] leading-relaxed text-slate-600 max-w-2xl">
              Practice across 3,750 curated questions (30 Official Mock Papers + 750 Supplementary
              Practice MCQs) structured to the official 100-question, 120-minute exam pattern with
              +1 / −0.25 negative marking, 5-state OMR navigation, per-question pacing diagnostics,
              and an automated revision vault.
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartMockTest(selectedLevel, 1)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Launch {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} Mock 1
              </button>
              <button
                type="button"
                onClick={onOpenCustomDrill}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Build Custom Drill
              </button>
            </div>

            <button
              type="button"
              onClick={handleRunIntegrityAudit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              Verify 3,750-Question Bank
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[240px]">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_cbt_portal_1795843374338.jpg"
              alt="Examination reading hall prepared for computer-based mock testing"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover opacity-90"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center p-8 text-slate-300">
              <BookOpen className="h-10 w-10 text-slate-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex flex-col justify-end p-6">
            <p className="text-xs font-medium text-slate-300">
              Official Exam Blueprint · 120 Minutes · 100 Marks
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              25 English · 25 GK & CA · 10 J&K UT · 25 Numerical & Reasoning · 15 Computer
            </p>
          </div>
        </div>
      </section>

      {/* Active In-Progress Banner */}
      {inProgress && (
        <section className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-blue-800">Saved Session Ready to Resume</p>
            <h2 className="text-base font-bold text-slate-900">{inProgress.config.title}</h2>
            <p className="text-xs text-slate-600 font-mono-tabular">
              Time Remaining: {formatDuration(inProgress.remainingSeconds)} · Question{' '}
              {inProgress.currentIndex + 1} of {inProgress.config.questionIds.length}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onDiscardInProgress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Discard
            </button>
            <button
              type="button"
              onClick={onResumeInProgress}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer whitespace-nowrap"
            >
              Resume Exam
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Candidate Profile & Summary Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
              {!avatarImgFailed ? (
                <img
                  src="/src/assets/images/avatar_candidate_1795843374779.jpg"
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-slate-500" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{profile.name}</p>
              <p className="text-xs text-slate-500 font-mono-tabular truncate">
                Roll: {profile.rollNumber} · Category: {profile.category} · Font:{' '}
                {profile.fontSize.toUpperCase()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraftProfile(profile);
              setEditingProfile(true);
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Edit Candidate
          </button>
        </div>

        <div className="lg:col-span-6 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Mocks Completed</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
              {completedFullMocks}
              <span className="text-sm font-normal text-slate-400"> / 30</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Mean Accuracy</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
              {averageAccuracy}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Revision Vault</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
              {vaultCount}
            </p>
          </div>
        </div>
      </section>

      {/* Mock Test Catalog */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Full-Length Mock Papers
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {DIFFICULTY_META[selectedLevel].focus} · Target Benchmark ({profile.category}):{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {cutoffInfo.targetScore} / 100
              </span>
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 self-start"
            role="tablist"
            aria-label="Difficulty tiers"
          >
            {(['easy', 'medium', 'hard'] as DifficultyLevel[]).map((lvl) => {
              const active = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {DIFFICULTY_META[lvl].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((testIdx) => {
            const testId = `${selectedLevel}-${testIdx}`;
            const stat = attemptStatsByTestId.get(testId);
            const clearedTarget = stat ? stat.bestScore >= cutoffInfo.targetScore : false;

            return (
              <div
                key={testId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500 font-mono-tabular">
                      Mock {String(testIdx).padStart(2, '0')} · {selectedLevel.toUpperCase()}
                    </span>
                    {stat && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          clearedTarget ? 'text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {stat.count}x
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Constable Paper #{testIdx}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      100 MCQs · 120 Mins · +1 / −0.25
                    </p>
                  </div>

                  {stat ? (
                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Best Net Score</span>
                        <span className="font-mono-tabular font-bold text-slate-900">
                          {stat.bestScore.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-slate-500">Last Accuracy</span>
                        <span className="font-mono-tabular font-medium text-slate-700">
                          {stat.latest.accuracyPercent}%
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                      Not attempted yet
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartMockTest(selectedLevel, testIdx)}
                    className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {stat ? 'Retake Test' : 'Start Test'}
                  </button>
                  {stat && (
                    <button
                      type="button"
                      onClick={() => onViewAttemptReport(stat.latest)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      Report
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Syllabus Blueprint Footer Reference */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-base font-bold text-slate-900">
          JKSSB Police Constable Syllabus Weightage (Per Mock Paper)
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SECTION_ORDER.map((secId) => {
            const meta = SECTION_META[secId];
            return (
              <div key={secId} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
                <p className="text-xs text-slate-500 font-mono-tabular">
                  Section {meta.order} · {meta.count} Questions
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{meta.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Candidate Profile Modal */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-profile-title" className="font-display text-lg font-bold text-slate-900">
                Candidate Settings
              </h2>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={draftProfile.name}
                  onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Roll Number
                </label>
                <input
                  type="text"
                  value={draftProfile.rollNumber}
                  onChange={(e) =>
                    setDraftProfile({ ...draftProfile, rollNumber: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-tabular text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Reservation Category (Benchmark Calibration)
                </label>
                <select
                  value={draftProfile.category}
                  onChange={(e) =>
                    setDraftProfile({
                      ...draftProfile,
                      category: e.target.value as CandidateProfile['category'],
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Exam Question Text Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['sm', 'md', 'lg'] as CandidateProfile['fontSize'][]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setDraftProfile({ ...draftProfile, fontSize: sz })}
                      className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                        draftProfile.fontSize === sz
                          ? 'border-blue-700 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {sz === 'sm' ? 'Compact' : sz === 'md' ? 'Standard' : 'Large'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bank Integrity Modal */}
      {integrityReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bank-audit-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="bank-audit-title" className="font-display text-lg font-bold text-slate-900">
                Offline Question Bank Audit
              </h2>
              <button
                type="button"
                onClick={() => setIntegrityReport(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close audit modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Total Questions</p>
                <p className="font-mono-tabular text-xl font-bold text-slate-900">
                  {integrityReport.totalQuestions}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Stem Duplicates</p>
                <p className="font-mono-tabular text-xl font-bold text-emerald-700">
                  {integrityReport.stemDuplicates.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Option Duplicates</p>
                <p className="font-mono-tabular text-xl font-bold text-emerald-700">
                  {integrityReport.optionSetDuplicates.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Pairs &ge; 0.45 Sim</p>
                <p className="font-mono-tabular text-xl font-bold text-emerald-700">
                  {integrityReport.highSimilarityPairs.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Max Jaccard Sim</p>
                <p className="font-mono-tabular text-xl font-bold text-slate-900">
                  {integrityReport.maxSimilarityObserved}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Blueprint Errors</p>
                <p className="font-mono-tabular text-xl font-bold text-emerald-700">
                  {integrityReport.blueprintErrors.length}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Verified offline via FNV-1a 64-bit stem hashing and trigram Jaccard similarity
              indexing across {integrityReport.mockQuestionsCount.toLocaleString()} official mock
              questions (25 English, 25 GK & CA, 10 J&K UT, 25 Numerical & Reasoning, 15 Computer
              per test across 30 papers) plus{' '}
              {integrityReport.supplementaryCount.toLocaleString()} supplementary practice MCQs.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIntegrityReport(null)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
