import { DifficultyLevel, Question, QuestionType, SectionId } from '../types/exam';
import { buildLevelQuestions } from './loader';

import { EASY_GK_CA_1 } from './easy/gkCaPart1';
import { EASY_GK_CA_2 } from './easy/gkCaPart2';
import { EASY_JK_UT_1 } from './easy/jkUtPart1';
import { EASY_JK_UT_2 } from './easy/jkUtPart2';
import { EASY_NUM_REASON_1 } from './easy/numReasonPart1';
import { EASY_NUM_REASON_2 } from './easy/numReasonPart2';
import { EASY_ENGLISH } from './easy/english';
import { EASY_COMPUTER } from './easy/computer';

import { MEDIUM_GK_CA_1 } from './medium/gkCaPart1';
import { MEDIUM_GK_CA_2 } from './medium/gkCaPart2';
import { MEDIUM_JK_UT_1 } from './medium/jkUtPart1';
import { MEDIUM_JK_UT_2 } from './medium/jkUtPart2';
import { MEDIUM_NUM_REASON_1 } from './medium/numReasonPart1';
import { MEDIUM_NUM_REASON_2 } from './medium/numReasonPart2';
import { MEDIUM_ENGLISH } from './medium/english';
import { MEDIUM_COMPUTER } from './medium/computer';

import { HARD_GK_CA_1 } from './hard/gkCaPart1';
import { HARD_GK_CA_2 } from './hard/gkCaPart2';
import { HARD_JK_UT_1 } from './hard/jkUtPart1';
import { HARD_JK_UT_2 } from './hard/jkUtPart2';
import { HARD_NUM_REASON_1 } from './hard/numReasonPart1';
import { HARD_NUM_REASON_2 } from './hard/numReasonPart2';
import { HARD_ENGLISH } from './hard/english';
import { HARD_COMPUTER } from './hard/computer';

import { EXPANSION_ENGLISH_EASY } from './expansion/englishEasy';
import { EXPANSION_ENGLISH_MEDIUM } from './expansion/englishMedium';
import { EXPANSION_ENGLISH_HARD } from './expansion/englishHard';
import { EXPANSION_COMPUTER_EASY } from './expansion/computerEasy';
import { EXPANSION_COMPUTER_MEDIUM } from './expansion/computerMedium';
import { EXPANSION_COMPUTER_HARD } from './expansion/computerHard';
import {
  EXPANSION_JK_UT_EASY,
  EXPANSION_JK_UT_MEDIUM,
  EXPANSION_JK_UT_HARD,
} from './expansion/jkUtExpansion';
import {
  EXPANSION_NUM_REASON_EASY,
  EXPANSION_NUM_REASON_MEDIUM,
  EXPANSION_NUM_REASON_HARD,
} from './expansion/numReasonExpansion';
import { EXPANSION_GK_CA_EASY } from './expansion/gkCaExpansionEasy';
import { EXPANSION_GK_CA_MEDIUM } from './expansion/gkCaExpansionMedium';
import { EXPANSION_GK_CA_HARD } from './expansion/gkCaExpansionHard';

export const EASY_QUESTIONS: Question[] = buildLevelQuestions(
  'easy',
  {
    gk_ca: [...EASY_GK_CA_1, ...EASY_GK_CA_2],
    jk_ut: [...EASY_JK_UT_1, ...EASY_JK_UT_2],
    num_reason: [...EASY_NUM_REASON_1, ...EASY_NUM_REASON_2],
    english: EASY_ENGLISH,
    computer: EASY_COMPUTER,
  },
  {
    gk_ca: EXPANSION_GK_CA_EASY,
    jk_ut: EXPANSION_JK_UT_EASY,
    num_reason: EXPANSION_NUM_REASON_EASY,
    english: EXPANSION_ENGLISH_EASY,
    computer: EXPANSION_COMPUTER_EASY,
  }
);

export const MEDIUM_QUESTIONS: Question[] = buildLevelQuestions(
  'medium',
  {
    gk_ca: [...MEDIUM_GK_CA_1, ...MEDIUM_GK_CA_2],
    jk_ut: [...MEDIUM_JK_UT_1, ...MEDIUM_JK_UT_2],
    num_reason: [...MEDIUM_NUM_REASON_1, ...MEDIUM_NUM_REASON_2],
    english: MEDIUM_ENGLISH,
    computer: MEDIUM_COMPUTER,
  },
  {
    gk_ca: EXPANSION_GK_CA_MEDIUM,
    jk_ut: EXPANSION_JK_UT_MEDIUM,
    num_reason: EXPANSION_NUM_REASON_MEDIUM,
    english: EXPANSION_ENGLISH_MEDIUM,
    computer: EXPANSION_COMPUTER_MEDIUM,
  }
);

export const HARD_QUESTIONS: Question[] = buildLevelQuestions(
  'hard',
  {
    gk_ca: [...HARD_GK_CA_1, ...HARD_GK_CA_2],
    jk_ut: [...HARD_JK_UT_1, ...HARD_JK_UT_2],
    num_reason: [...HARD_NUM_REASON_1, ...HARD_NUM_REASON_2],
    english: HARD_ENGLISH,
    computer: HARD_COMPUTER,
  },
  {
    gk_ca: EXPANSION_GK_CA_HARD,
    jk_ut: EXPANSION_JK_UT_HARD,
    num_reason: EXPANSION_NUM_REASON_HARD,
    english: EXPANSION_ENGLISH_HARD,
    computer: EXPANSION_COMPUTER_HARD,
  }
);

export const ALL_QUESTIONS: Question[] = [
  ...EASY_QUESTIONS,
  ...MEDIUM_QUESTIONS,
  ...HARD_QUESTIONS,
];

export const MOCK_QUESTIONS: Question[] = ALL_QUESTIONS.filter((q) => !q.isSupplementary);
export const SUPPLEMENTARY_QUESTIONS: Question[] = ALL_QUESTIONS.filter(
  (q) => Boolean(q.isSupplementary)
);

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getQuestionsForMockTest(
  difficulty: DifficultyLevel,
  testIndex: number
): Question[] {
  return ALL_QUESTIONS.filter(
    (q) => q.difficulty === difficulty && q.testIndex === testIndex && !q.isSupplementary
  );
}

export function getQuestionsByIds(ids: string[]): Question[] {
  return ids
    .map((id) => QUESTION_BY_ID[id])
    .filter((q): q is Question => Boolean(q));
}

export function buildCustomDrillQuestionIds(params: {
  difficulty: DifficultyLevel | 'mixed';
  sections: SectionId[];
  questionTypes?: QuestionType[];
  count: number;
  excludeIds?: Set<string>;
}): string[] {
  const pool = ALL_QUESTIONS.filter((q) => {
    if (params.difficulty !== 'mixed' && q.difficulty !== params.difficulty) {
      return false;
    }
    if (!params.sections.includes(q.section)) {
      return false;
    }
    if (
      params.questionTypes &&
      params.questionTypes.length > 0 &&
      !params.questionTypes.includes(q.questionType)
    ) {
      return false;
    }
    return true;
  });

  // Prefer unattempted/non-excluded questions first, then shuffle deterministically-randomly
  const preferred = params.excludeIds
    ? pool.filter((q) => !params.excludeIds!.has(q.id))
    : pool;
  const fallback = params.excludeIds
    ? pool.filter((q) => params.excludeIds!.has(q.id))
    : [];

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const combined = [...shuffle(preferred), ...shuffle(fallback)];
  return combined.slice(0, params.count).map((q) => q.id);
}
