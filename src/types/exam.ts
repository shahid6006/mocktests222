export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type SectionId = 'gk_ca' | 'jk_ut' | 'num_reason' | 'english' | 'computer';

export type QuestionType = 'direct' | 'statement' | 'incorrect' | 'match';

export interface MatchPair {
  leftLabel: string;
  leftText: string;
  rightLabel: string;
  rightText: string;
}

export interface MatchData {
  listITitle: string;
  listIITitle: string;
  pairs: MatchPair[];
}

export interface Question {
  id: string; // E0001-E1000, M1001-M2000, H2001-H3000
  difficulty: DifficultyLevel;
  testIndex: number; // 1..10
  section: SectionId;
  subTopic: string;
  questionType: QuestionType;
  stem: string;
  statements?: string[];
  matchData?: MatchData;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  isSupplementary?: boolean;
}

/**
 * Compact authoring tuple format for clean, zero-boilerplate data modules.
 * [subTopic, questionType, stem, options, correctIndex, explanation, statements?, matchData?]
 */
export type CompactQuestion = [
  subTopic: string,
  questionType: QuestionType,
  stem: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
  statements?: string[],
  matchData?: MatchData
];

export type OMRStatus =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked'
  | 'answered_marked';

export type PacingTag = 'Optimal' | 'Slow/Overtime' | 'Rushed';

export interface QuestionAttemptState {
  questionId: string;
  selectedOption: 0 | 1 | 2 | 3 | null;
  markedForReview: boolean;
  visited: boolean;
  timeSpentSeconds: number;
}

export interface ExamConfig {
  mode: 'full_mock' | 'custom_drill' | 'vault_retry';
  testId: string; // e.g., "easy-1", "custom-171...", "vault-..."
  title: string;
  difficulty: DifficultyLevel | 'mixed';
  durationSeconds: number;
  questionIds: string[];
}

export interface InProgressExam {
  config: ExamConfig;
  startedAt: number;
  remainingSeconds: number;
  currentIndex: number;
  states: Record<string, QuestionAttemptState>;
}

export interface QuestionResultRecord {
  questionId: string;
  section: SectionId;
  subTopic: string;
  questionType: QuestionType;
  selectedOption: 0 | 1 | 2 | 3 | null;
  correctIndex: 0 | 1 | 2 | 3;
  isCorrect: boolean;
  isAttempted: boolean;
  markedForReview: boolean;
  timeSpentSeconds: number;
  pacingTag: PacingTag;
}

export interface CompletedAttempt {
  attemptId: string;
  testId: string;
  title: string;
  mode: 'full_mock' | 'custom_drill' | 'vault_retry';
  difficulty: DifficultyLevel | 'mixed';
  completedAt: number;
  durationSeconds: number;
  timeUsedSeconds: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unattemptedCount: number;
  grossScore: number;
  negativeMarks: number;
  netScore: number;
  accuracyPercent: number;
  attemptRatePercent: number;
  records: QuestionResultRecord[];
}

export interface VaultEntry {
  questionId: string;
  addedAt: number;
  reason: 'wrong' | 'bookmark' | 'both';
  wrongCount: number;
  mastered: boolean;
  lastReviewedAt?: number;
}

export interface CandidateProfile {
  name: string;
  rollNumber: string;
  category: 'OM' | 'RBA' | 'SC' | 'ST' | 'ALC/IB' | 'OBC';
  fontSize: 'sm' | 'md' | 'lg';
}

export interface PersistedAppState {
  version: 1;
  profile: CandidateProfile;
  attempts: CompletedAttempt[];
  vault: Record<string, VaultEntry>;
  inProgress: InProgressExam | null;
}

export const SECTION_META: Record<
  SectionId,
  { label: string; shortLabel: string; count: number; order: number }
> = {
  english: {
    label: 'General English',
    shortLabel: 'General English',
    count: 25,
    order: 1,
  },
  gk_ca: {
    label: 'General Knowledge & Current Affairs (India)',
    shortLabel: 'GK & Current Affairs',
    count: 25,
    order: 2,
  },
  jk_ut: {
    label: 'GK with Special Reference to J&K UT',
    shortLabel: 'J&K UT Special',
    count: 10,
    order: 3,
  },
  num_reason: {
    label: 'Numerical & Reasoning Ability',
    shortLabel: 'Numerical & Reasoning',
    count: 25,
    order: 4,
  },
  computer: {
    label: 'Basic Concepts of Computers',
    shortLabel: 'Computer Concepts',
    count: 15,
    order: 5,
  },
};

export const SECTION_ORDER: SectionId[] = [
  'english',
  'gk_ca',
  'jk_ut',
  'num_reason',
  'computer',
];
