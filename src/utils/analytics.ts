import {
  CandidateProfile,
  CompletedAttempt,
  DifficultyLevel,
  PacingTag,
  Question,
  QuestionAttemptState,
  QuestionResultRecord,
  QuestionType,
  SECTION_META,
  SECTION_ORDER,
  SectionId,
} from '../types/exam';

export function classifyPacing(
  timeSpentSeconds: number,
  section: SectionId,
  isAttempted: boolean
): PacingTag {
  if (!isAttempted) {
    return timeSpentSeconds > 75 ? 'Slow/Overtime' : 'Optimal';
  }
  const fastThreshold = section === 'num_reason' ? 18 : 10;
  const slowThreshold = section === 'num_reason' ? 105 : 75;
  if (timeSpentSeconds < fastThreshold) return 'Rushed';
  if (timeSpentSeconds > slowThreshold) return 'Slow/Overtime';
  return 'Optimal';
}

export function evaluateExamAttempt(
  attemptId: string,
  testId: string,
  title: string,
  mode: 'full_mock' | 'custom_drill' | 'vault_retry',
  difficulty: DifficultyLevel | 'mixed',
  durationSeconds: number,
  remainingSeconds: number,
  orderedQuestions: Question[],
  states: Record<string, QuestionAttemptState>
): CompletedAttempt {
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;

  const records: QuestionResultRecord[] = orderedQuestions.map((q) => {
    const st = states[q.id];
    const selected = st?.selectedOption ?? null;
    const isAttempted = selected !== null;
    const isCorrect = isAttempted && selected === q.correctIndex;
    const timeSpentSeconds = st?.timeSpentSeconds ?? 0;

    if (!isAttempted) unattemptedCount++;
    else if (isCorrect) correctCount++;
    else wrongCount++;

    return {
      questionId: q.id,
      section: q.section,
      subTopic: q.subTopic,
      questionType: q.questionType,
      selectedOption: selected,
      correctIndex: q.correctIndex,
      isCorrect,
      isAttempted,
      markedForReview: Boolean(st?.markedForReview),
      timeSpentSeconds,
      pacingTag: classifyPacing(timeSpentSeconds, q.section, isAttempted),
    };
  });

  const grossScore = Number((correctCount * 1.0).toFixed(2));
  const negativeMarks = Number((wrongCount * 0.25).toFixed(2));
  const netScore = Number((grossScore - negativeMarks).toFixed(2));
  const attempted = correctCount + wrongCount;
  const accuracyPercent =
    attempted > 0 ? Number(((correctCount / attempted) * 100).toFixed(1)) : 0;
  const attemptRatePercent =
    orderedQuestions.length > 0
      ? Number(((attempted / orderedQuestions.length) * 100).toFixed(1))
      : 0;

  return {
    attemptId,
    testId,
    title,
    mode,
    difficulty,
    completedAt: Date.now(),
    durationSeconds,
    timeUsedSeconds: Math.max(0, durationSeconds - remainingSeconds),
    totalQuestions: orderedQuestions.length,
    correctCount,
    wrongCount,
    unattemptedCount,
    grossScore,
    negativeMarks,
    netScore,
    accuracyPercent,
    attemptRatePercent,
    records,
  };
}

export interface SectionStat {
  section: SectionId;
  label: string;
  total: number;
  correct: number;
  wrong: number;
  unattempted: number;
  netScore: number;
  accuracy: number;
  avgTimeSeconds: number;
}

export function computeSectionStats(attempt: CompletedAttempt): SectionStat[] {
  const bySection = new Map<SectionId, QuestionResultRecord[]>();
  for (const sec of SECTION_ORDER) bySection.set(sec, []);
  for (const rec of attempt.records) {
    bySection.get(rec.section)?.push(rec);
  }

  return SECTION_ORDER.map((sec) => {
    const recs = bySection.get(sec) ?? [];
    const correct = recs.filter((r) => r.isCorrect).length;
    const wrong = recs.filter((r) => r.isAttempted && !r.isCorrect).length;
    const unattempted = recs.length - correct - wrong;
    const attempted = correct + wrong;
    const totalTime = recs.reduce((acc, r) => acc + r.timeSpentSeconds, 0);
    return {
      section: sec,
      label: SECTION_META[sec].label,
      total: recs.length,
      correct,
      wrong,
      unattempted,
      netScore: Number((correct - wrong * 0.25).toFixed(2)),
      accuracy: attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0,
      avgTimeSeconds: recs.length > 0 ? Math.round(totalTime / recs.length) : 0,
    };
  }).filter((s) => s.total > 0);
}

export interface SubTopicStat {
  subTopic: string;
  section: SectionId;
  total: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  netImpact: number;
}

export function computeSubTopicStats(records: QuestionResultRecord[]): SubTopicStat[] {
  const map = new Map<string, { section: SectionId; recs: QuestionResultRecord[] }>();
  for (const r of records) {
    const key = `${r.section}::${r.subTopic}`;
    let entry = map.get(key);
    if (!entry) {
      entry = { section: r.section, recs: [] };
      map.set(key, entry);
    }
    entry.recs.push(r);
  }

  const list: SubTopicStat[] = [];
  for (const [key, entry] of map.entries()) {
    const subTopic = key.split('::')[1];
    const correct = entry.recs.filter((r) => r.isCorrect).length;
    const wrong = entry.recs.filter((r) => r.isAttempted && !r.isCorrect).length;
    const unattempted = entry.recs.length - correct - wrong;
    const attempted = correct + wrong;
    const accuracy =
      attempted > 0
        ? Number(((correct / attempted) * 100).toFixed(1))
        : 0;
    const netImpact = Number((correct - wrong * 0.25).toFixed(2));
    list.push({
      subTopic,
      section: entry.section,
      total: entry.recs.length,
      correct,
      wrong,
      unattempted,
      accuracy,
      netImpact,
    });
  }

  return list.sort((a, b) => {
    const scoreA = a.total > 0 ? a.netImpact / a.total : 0;
    const scoreB = b.total > 0 ? b.netImpact / b.total : 0;
    return scoreA - scoreB;
  });
}

export interface QuestionTypeStat {
  type: QuestionType;
  label: string;
  total: number;
  correct: number;
  wrong: number;
  unattempted: number;
  accuracy: number;
  avgTimeSeconds: number;
}

const QTYPE_LABELS: Record<QuestionType, string> = {
  direct: 'Direct Conceptual',
  statement: 'Statement-Based',
  incorrect: 'Incorrect / Exception',
  match: 'Match the Following',
};

export function computeQuestionTypeStats(
  records: QuestionResultRecord[]
): QuestionTypeStat[] {
  const types: QuestionType[] = ['direct', 'statement', 'incorrect', 'match'];
  return types.map((type) => {
    const recs = records.filter((r) => r.questionType === type);
    const correct = recs.filter((r) => r.isCorrect).length;
    const wrong = recs.filter((r) => r.isAttempted && !r.isCorrect).length;
    const unattempted = recs.length - correct - wrong;
    const attempted = correct + wrong;
    const totalTime = recs.reduce((a, b) => a + b.timeSpentSeconds, 0);
    return {
      type,
      label: QTYPE_LABELS[type],
      total: recs.length,
      correct,
      wrong,
      unattempted,
      accuracy: attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0,
      avgTimeSeconds: recs.length > 0 ? Math.round(totalTime / recs.length) : 0,
    };
  });
}

export function getCutoffBenchmark(
  difficulty: DifficultyLevel | 'mixed',
  category: CandidateProfile['category'],
  totalQuestions: number
): { targetScore: number; bandLabel: string } {
  // Base calibrated cutoffs per 100-question JKSSB Police Constable exam
  const baseByDifficulty: Record<DifficultyLevel | 'mixed', number> = {
    easy: 76,
    medium: 66,
    hard: 55,
    mixed: 65,
  };
  const categoryOffset: Record<CandidateProfile['category'], number> = {
    OM: 0,
    RBA: -5,
    OBC: -6,
    'ALC/IB': -7,
    SC: -8,
    ST: -10,
  };
  const base100 = baseByDifficulty[difficulty] + categoryOffset[category];
  const scaled = Number(((base100 / 100) * totalQuestions).toFixed(2));
  return {
    targetScore: scaled,
    bandLabel: `${category} Target (${difficulty.toUpperCase()})`,
  };
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
