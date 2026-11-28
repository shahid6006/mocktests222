import {
  CompactQuestion,
  DifficultyLevel,
  Question,
  SECTION_META,
  SECTION_ORDER,
  SectionId,
} from '../types/exam';

const PREFIX: Record<DifficultyLevel, string> = {
  easy: 'E',
  medium: 'M',
  hard: 'H',
};

const SUPP_PREFIX: Record<DifficultyLevel, string> = {
  easy: 'ES',
  medium: 'MS',
  hard: 'HS',
};

const OFFSET: Record<DifficultyLevel, number> = {
  easy: 0,
  medium: 1000,
  hard: 2000,
};

const SECTION_START_IN_TEST: Record<SectionId, number> = {
  english: 0,
  gk_ca: 25,
  jk_ut: 50,
  num_reason: 60,
  computer: 85,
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
    joined.includes('no article') ||
    options.some((o) => o.trim().toLowerCase() === 'none')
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
 * Distributes contiguous topic-block pools across Tests 1..10 cleanly so every
 * mock test receives balanced coverage rather than single-topic blocks.
 */
function stratifyIntoTenBuckets(
  items: CompactQuestion[],
  alreadyInterleaved: boolean
): CompactQuestion[][] {
  const buckets: CompactQuestion[][] = Array.from({ length: 10 }, () => []);
  if (alreadyInterleaved) {
    const perTest = Math.floor(items.length / 10);
    for (let t = 0; t < 10; t++) {
      buckets[t] = items.slice(t * perTest, (t + 1) * perTest);
    }
    return buckets;
  }

  // Group by subTopic preserving relative order, then deal round-robin across 10 buckets
  const bySubTopic = new Map<string, CompactQuestion[]>();
  for (const item of items) {
    const key = item[0];
    let list = bySubTopic.get(key);
    if (!list) {
      list = [];
      bySubTopic.set(key, list);
    }
    list.push(item);
  }
  let cursor = 0;
  for (const list of bySubTopic.values()) {
    for (const item of list) {
      buckets[cursor % 10].push(item);
      cursor++;
    }
  }
  return buckets;
}

function isHistoryTopic(subTopic: string): boolean {
  const lower = subTopic.toLowerCase();
  return (
    lower.includes('history') ||
    lower.includes('ancient') ||
    lower.includes('medieval') ||
    lower.includes('freedom struggle') ||
    lower.includes('indus valley')
  );
}

function isPolityOrOrgTopic(subTopic: string): boolean {
  const lower = subTopic.toLowerCase();
  return (
    lower.includes('polity') ||
    lower.includes('constitution') ||
    lower.includes('international')
  );
}

/**
 * Selects `keepCount` diverse original questions from a 25-item bucket, moving the
 * remainder cleanly to `displaced` (never deleting any original question).
 */
function selectBalancedOriginals(
  bucket: CompactQuestion[],
  keepCount: number,
  section: SectionId
): { selected: CompactQuestion[]; displaced: CompactQuestion[] } {
  if (bucket.length <= keepCount) {
    return { selected: [...bucket], displaced: [] };
  }

  if (section === 'jk_ut') {
    // Cap J&K UT History at max 1-2 out of the 8 original slots (<= 2 out of 10 total)
    const selected: CompactQuestion[] = [];
    const displaced: CompactQuestion[] = [];
    const subTopicCounts = new Map<string, number>();
    let historyPicked = 0;

    // Pass 1: reserve 1-2 History items so J&K History remains represented but strictly capped
    const nonHistoryRest: CompactQuestion[] = [];
    for (const item of bucket) {
      if (isHistoryTopic(item[0])) {
        if (historyPicked < 2) {
          selected.push(item);
          historyPicked++;
        } else {
          displaced.push(item);
        }
      } else {
        nonHistoryRest.push(item);
      }
    }

    // Pass 2: fill remaining slots with diverse non-history items (max 2 per subTopic first)
    const overflowNonHistory: CompactQuestion[] = [];
    for (const item of nonHistoryRest) {
      if (selected.length < keepCount) {
        const count = subTopicCounts.get(item[0]) ?? 0;
        if (count < 2) {
          selected.push(item);
          subTopicCounts.set(item[0], count + 1);
          continue;
        }
      }
      overflowNonHistory.push(item);
    }

    for (const item of overflowNonHistory) {
      if (selected.length < keepCount) selected.push(item);
      else displaced.push(item);
    }
    return { selected, displaced };
  }

  if (section === 'gk_ca') {
    // Keep up to 19 original GK_CA items: displace excess History/Polity/Intl-Org repeats first
    // while retaining a solid foundation of History and Polity in every test.
    const toDropCount = bucket.length - keepCount; // 6
    const dropIndices = new Set<number>();

    const indexed = bucket.map((item, idx) => ({ item, idx }));
    const historyIndices = indexed.filter((x) => isHistoryTopic(x.item[0])).map((x) => x.idx);
    const polityIndices = indexed.filter((x) => isPolityOrOrgTopic(x.item[0])).map((x) => x.idx);

    // Keep at least 2-3 history and 2-3 polity items, displace surplus from the end
    while (dropIndices.size < toDropCount && historyIndices.length > 3) {
      dropIndices.add(historyIndices.pop()!);
    }
    while (dropIndices.size < toDropCount && polityIndices.length > 3) {
      dropIndices.add(polityIndices.pop()!);
    }
    // If still needing drops, drop highest-frequency subtopics from the end
    const freq = new Map<string, number>();
    for (let i = 0; i < bucket.length; i++) {
      if (!dropIndices.has(i)) {
        freq.set(bucket[i][0], (freq.get(bucket[i][0]) ?? 0) + 1);
      }
    }
    while (dropIndices.size < toDropCount) {
      let bestIdx = -1;
      let bestScore = -1;
      for (let i = bucket.length - 1; i >= 0; i--) {
        if (dropIndices.has(i)) continue;
        const score = freq.get(bucket[i][0]) ?? 0;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      dropIndices.add(bestIdx);
      freq.set(bucket[bestIdx][0], (freq.get(bucket[bestIdx][0]) ?? 1) - 1);
    }

    const selected: CompactQuestion[] = [];
    const displaced: CompactQuestion[] = [];
    bucket.forEach((item, idx) => {
      if (dropIndices.has(idx)) displaced.push(item);
      else selected.push(item);
    });
    return { selected, displaced };
  }

  // num_reason: keep 23 original items, displace 2 highest-frequency/overlapping items
  const toDropCount = bucket.length - keepCount;
  const dropIndices = new Set<number>();
  const freq = new Map<string, number>();
  for (const item of bucket) {
    freq.set(item[0], (freq.get(item[0]) ?? 0) + 1);
  }
  while (dropIndices.size < toDropCount) {
    let bestIdx = -1;
    let bestScore = -1;
    for (let i = bucket.length - 1; i >= 0; i--) {
      if (dropIndices.has(i)) continue;
      const score = freq.get(bucket[i][0]) ?? 0;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    dropIndices.add(bestIdx);
    freq.set(bucket[bestIdx][0], (freq.get(bucket[bestIdx][0]) ?? 1) - 1);
  }

  const selected: CompactQuestion[] = [];
  const displaced: CompactQuestion[] = [];
  bucket.forEach((item, idx) => {
    if (dropIndices.has(idx)) displaced.push(item);
    else selected.push(item);
  });
  return { selected, displaced };
}

function hydrateQuestion(
  cq: CompactQuestion,
  params: {
    id: string;
    difficulty: DifficultyLevel;
    testIndex: number;
    section: SectionId;
    seed: number;
    isSupplementary?: boolean;
  }
): Question {
  const { options, correctIndex } = rotateOptions(cq[3], cq[4], params.seed);
  return {
    id: params.id,
    difficulty: params.difficulty,
    testIndex: params.testIndex,
    section: params.section,
    subTopic: cq[0],
    questionType: cq[1],
    stem: cq[2],
    options,
    correctIndex,
    explanation: cq[5],
    ...(cq[6] ? { statements: cq[6] } : {}),
    ...(cq[7] ? { matchData: cq[7] } : {}),
    ...(params.isSupplementary ? { isSupplementary: true } : {}),
  };
}

/**
 * Hydrates original + expansion question pools per difficulty tier into:
 * 1) 1,000 Official Mock Questions (E0001-E1000, M1001-M2000, H2001-H3000) following
 *    the exact JKSSB Constable 25 English / 25 GK_CA / 10 J&K_UT / 25 Num_Reason / 15 Computer blueprint.
 * 2) 250 Supplementary Practice Questions (ES0001-ES0250, MS1001-MS1250, HS2001-HS2250)
 *    preserving 100% of displaced original questions for Custom Drill & Revision Vault.
 */
export function buildLevelQuestions(
  difficulty: DifficultyLevel,
  originalPools: Record<SectionId, CompactQuestion[]>,
  expansionPools: Record<SectionId, CompactQuestion[]>
): Question[] {
  const mockQuestions: Question[] = [];
  const supplementaryItems: Array<{ section: SectionId; cq: CompactQuestion }> = [];

  const prefix = PREFIX[difficulty];
  const suppPrefix = SUPP_PREFIX[difficulty];
  const baseOffset = OFFSET[difficulty];

  const isInterleavedOrig: Record<SectionId, boolean> = {
    english: difficulty !== 'easy',
    computer: difficulty !== 'easy',
    gk_ca: difficulty === 'hard',
    jk_ut: difficulty === 'hard',
    num_reason: difficulty === 'hard',
  };

  const origBuckets: Record<SectionId, CompactQuestion[][]> = {
    english: stratifyIntoTenBuckets(originalPools.english, isInterleavedOrig.english),
    gk_ca: stratifyIntoTenBuckets(originalPools.gk_ca, isInterleavedOrig.gk_ca),
    jk_ut: stratifyIntoTenBuckets(originalPools.jk_ut, isInterleavedOrig.jk_ut),
    num_reason: stratifyIntoTenBuckets(originalPools.num_reason, isInterleavedOrig.num_reason),
    computer: stratifyIntoTenBuckets(originalPools.computer, isInterleavedOrig.computer),
  };

  const expPerTestCount: Record<SectionId, number> = {
    english: 10,
    gk_ca: 6,
    jk_ut: 2,
    num_reason: 2,
    computer: 5,
  };

  for (let testIdx = 1; testIdx <= 10; testIdx++) {
    for (const sec of SECTION_ORDER) {
      const targetTotal = SECTION_META[sec].count;
      const expCount = expPerTestCount[sec];
      const origKeepCount = targetTotal - expCount;

      const expSlice = expansionPools[sec].slice(
        (testIdx - 1) * expCount,
        testIdx * expCount
      );
      const { selected: origSelected, displaced } = selectBalancedOriginals(
        origBuckets[sec][testIdx - 1],
        origKeepCount,
        sec
      );

      for (const d of displaced) {
        supplementaryItems.push({ section: sec, cq: d });
      }

      const combinedForTest = [...origSelected, ...expSlice];
      combinedForTest.forEach((cq, localIdx) => {
        const positionInTest = SECTION_START_IN_TEST[sec] + localIdx + 1;
        const serialNum = baseOffset + (testIdx - 1) * 100 + positionInTest;
        const id = `${prefix}${String(serialNum).padStart(4, '0')}`;
        mockQuestions.push(
          hydrateQuestion(cq, {
            id,
            difficulty,
            testIndex: testIdx,
            section: sec,
            seed: serialNum,
          })
        );
      });
    }
  }

  const supplementaryQuestions: Question[] = supplementaryItems.map((entry, idx) => {
    const serialNum = baseOffset + idx + 1;
    const id = `${suppPrefix}${String(serialNum).padStart(4, '0')}`;
    return hydrateQuestion(entry.cq, {
      id,
      difficulty,
      testIndex: 0,
      section: entry.section,
      seed: serialNum + 5000,
      isSupplementary: true,
    });
  });

  return [...mockQuestions, ...supplementaryQuestions];
}
