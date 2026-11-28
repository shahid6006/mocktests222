import {
  CompactQuestion,
  DifficultyLevel,
  Question,
  SECTION_META,
  SectionId,
} from '../types/exam';

const PREFIX: Record<DifficultyLevel, string> = {
  easy: 'E',
  medium: 'M',
  hard: 'H',
};

const OFFSET: Record<DifficultyLevel, number> = {
  easy: 0,
  medium: 1000,
  hard: 2000,
};

const SECTION_START_IN_TEST: Record<SectionId, number> = {
  gk_ca: 0,
  jk_ut: 25,
  num_reason: 50,
  english: 75,
  computer: 90,
};

function hasOrderSensitiveOptions(options: [string, string, string, string]): boolean {
  const joined = options.join(' ').toLowerCase();
  return (
    joined.includes('both ') ||
    joined.includes('neither ') ||
    joined.includes('only one') ||
    joined.includes('only two') ||
    joined.includes('all three') ||
    joined.includes('all four') ||
    joined.includes('none of') ||
    joined.includes('only conclusion') ||
    joined.includes('only i ') ||
    joined.includes('only ii') ||
    joined.includes('only statement') ||
    joined.includes('1 and 2') ||
    joined.includes('a is true') ||
    joined.includes('no article')
  );
}

/**
 * Deterministic option rotation based on serial number so correct answers
 * distribute evenly (~25% each) across A, B, C, D while preserving semantic order
 * on canonical statement/logic option sets.
 */
function rotateOptions(
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  seed: number
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  if (hasOrderSensitiveOptions(options)) {
    return { options, correctIndex };
  }
  const shift = ((seed * 7 + 3) % 4 + 4) % 4;
  if (shift === 0) return { options, correctIndex };

  const rotated: [string, string, string, string] = [
    options[(4 - shift) % 4],
    options[(5 - shift) % 4],
    options[(6 - shift) % 4],
    options[(7 - shift) % 4],
  ];
  const newCorrect = ((correctIndex + shift) % 4) as 0 | 1 | 2 | 3;
  return { options: rotated, correctIndex: newCorrect };
}

/**
 * Hydrates compact question pools per (difficulty, section) into full Question objects
 * with deterministic IDs (E0001-E1000, M1001-M2000, H2001-H3000) and exact
 * 25/25/25/15/10 per-test distribution across Tests 1..10.
 */
export function buildLevelQuestions(
  difficulty: DifficultyLevel,
  pools: Record<SectionId, CompactQuestion[]>
): Question[] {
  const result: Question[] = [];
  const prefix = PREFIX[difficulty];
  const baseOffset = OFFSET[difficulty];

  const sections: SectionId[] = [
    'gk_ca',
    'jk_ut',
    'num_reason',
    'english',
    'computer',
  ];

  for (let testIdx = 1; testIdx <= 10; testIdx++) {
    for (const sec of sections) {
      const perTestCount = SECTION_META[sec].count;
      const sliceStart = (testIdx - 1) * perTestCount;
      const sliceEnd = sliceStart + perTestCount;
      const slice = pools[sec].slice(sliceStart, sliceEnd);

      slice.forEach((cq, localIdx) => {
        const positionInTest = SECTION_START_IN_TEST[sec] + localIdx + 1;
        const serialNum = baseOffset + (testIdx - 1) * 100 + positionInTest;
        const id = `${prefix}${String(serialNum).padStart(4, '0')}`;
        const { options, correctIndex } = rotateOptions(cq[3], cq[4], serialNum);

        result.push({
          id,
          difficulty,
          testIndex: testIdx,
          section: sec,
          subTopic: cq[0],
          questionType: cq[1],
          stem: cq[2],
          options,
          correctIndex,
          explanation: cq[5],
          ...(cq[6] ? { statements: cq[6] } : {}),
          ...(cq[7] ? { matchData: cq[7] } : {}),
        });
      });
    }
  }

  return result;
}
