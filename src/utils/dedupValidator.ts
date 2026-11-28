import { Question, SECTION_META, SectionId } from '../types/exam';

export interface DedupReport {
  totalQuestions: number;
  mockQuestionsCount: number;
  supplementaryCount: number;
  valid: boolean;
  stemDuplicates: Array<{ idA: string; idB: string; stem: string }>;
  optionSetDuplicates: Array<{ idA: string; idB: string; key: string }>;
  highSimilarityPairs: Array<{ idA: string; idB: string; similarity: number }>;
  maxSimilarityObserved: number;
  blueprintErrors: string[];
  levelCounts: Record<'easy' | 'medium' | 'hard', number>;
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’`"]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic 64-bit FNV-1a hex hash for fast offline stem and option-set verification.
 */
export function fnv1a64(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function getWordTrigrams(normalized: string): Set<string> {
  const words = normalized.split(' ').filter((w) => w.length > 0);
  const set = new Set<string>();
  if (words.length < 3) {
    for (const w of words) set.add(w);
    return set;
  }
  for (let i = 0; i <= words.length - 3; i++) {
    set.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }
  return set;
}

function getWordSet(normalized: string): Set<string> {
  return new Set(normalized.split(' ').filter((w) => w.length > 0));
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function buildCanonicalQuestionText(q: Question): string {
  const parts = [q.stem];
  if (q.statements && q.statements.length > 0) {
    parts.push(q.statements.join(' '));
  }
  if (q.matchData) {
    parts.push(
      q.matchData.pairs.map((p) => `${p.leftText} ${p.rightText}`).join(' ')
    );
  }
  return normalizeText(parts.join(' '));
}

function buildOptionSetKey(q: Question): string {
  const sortedOpts = q.options.map((o) => normalizeText(o)).sort();
  // For multi-statement or match questions that use canonical code options
  // (e.g. "Only one / Only two" or "A-1, B-2..."), include the statements/pairs
  // so different topics sharing canonical choice syntax are properly distinguished.
  if (q.questionType === 'statement' && q.statements && q.statements.length > 0) {
    const stmtKey = q.statements.map((s) => normalizeText(s)).sort().join('|');
    return `${sortedOpts.join('||')}::${stmtKey}`;
  }
  if (q.questionType === 'match' && q.matchData) {
    const pairKey = q.matchData.pairs
      .map((p) => `${normalizeText(p.leftText)}=${normalizeText(p.rightText)}`)
      .sort()
      .join('|');
    return `${sortedOpts.join('||')}::${pairKey}`;
  }
  return sortedOpts.join('||');
}

/**
 * Fast startup integrity validator (O(N)) checking counts, blueprints, stem hashes, and option-set hashes.
 */
export function validateBankFast(questions: Question[]): {
  valid: boolean;
  totalQuestions: number;
  errors: string[];
} {
  const errors: string[] = [];
  const stemMap = new Map<string, string>();
  const optMap = new Map<string, string>();
  const idSet = new Set<string>();

  const testSectionCounts = new Map<string, Record<SectionId, number>>();
  let mockQuestionsCount = 0;
  let supplementaryCount = 0;

  for (const q of questions) {
    if (idSet.has(q.id)) {
      errors.push(`Duplicate ID: ${q.id}`);
    }
    idSet.add(q.id);

    const stemHash = fnv1a64(buildCanonicalQuestionText(q));
    const prevStem = stemMap.get(stemHash);
    if (prevStem) {
      errors.push(`Duplicate stem hash between ${prevStem} and ${q.id}`);
    } else {
      stemMap.set(stemHash, q.id);
    }

    const optHash = fnv1a64(buildOptionSetKey(q));
    const prevOpt = optMap.get(optHash);
    if (prevOpt) {
      errors.push(`Duplicate option-set hash between ${prevOpt} and ${q.id}`);
    } else {
      optMap.set(optHash, q.id);
    }

    if (q.isSupplementary) {
      supplementaryCount++;
      continue;
    }

    mockQuestionsCount++;
    const testKey = `${q.difficulty}-${q.testIndex}`;
    let counts = testSectionCounts.get(testKey);
    if (!counts) {
      counts = { gk_ca: 0, jk_ut: 0, num_reason: 0, english: 0, computer: 0 };
      testSectionCounts.set(testKey, counts);
    }
    counts[q.section]++;
  }

  if (mockQuestionsCount !== 3000) {
    errors.push(`Expected 3000 official mock questions, got ${mockQuestionsCount}`);
  }
  if (questions.length !== 3750) {
    errors.push(`Expected 3750 total bank questions, got ${questions.length}`);
  }

  for (const level of ['easy', 'medium', 'hard'] as const) {
    for (let t = 1; t <= 10; t++) {
      const key = `${level}-${t}`;
      const counts = testSectionCounts.get(key);
      if (!counts) {
        errors.push(`Missing test ${key}`);
        continue;
      }
      for (const sec of Object.keys(SECTION_META) as SectionId[]) {
        const expected = SECTION_META[sec].count;
        if (counts[sec] !== expected) {
          errors.push(`Test ${key} section ${sec}: expected ${expected}, got ${counts[sec]}`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    totalQuestions: questions.length,
    errors,
  };
}

/**
 * Full Semantic & Trigram/Jaccard Deduplication Validator (checks pairwise similarity < 0.45).
 * Uses an inverted token index so checking all 3,750 x 3,750 pairs completes in milliseconds.
 */
export function validateBankFull(questions: Question[]): DedupReport {
  const stemDuplicates: Array<{ idA: string; idB: string; stem: string }> = [];
  const optionSetDuplicates: Array<{ idA: string; idB: string; key: string }> = [];
  const highSimilarityPairs: Array<{ idA: string; idB: string; similarity: number }> = [];
  const blueprintErrors: string[] = [];

  const fast = validateBankFast(questions);
  blueprintErrors.push(...fast.errors.filter((e) => !e.startsWith('Duplicate')));

  const stemHashMap = new Map<string, Question>();
  const optHashMap = new Map<string, Question>();

  const levelCounts: Record<'easy' | 'medium' | 'hard', number> = {
    easy: 0,
    medium: 0,
    hard: 0,
  };

  const stopWords = new Set([
    'the', 'is', 'in', 'of', 'to', 'and', 'a', 'for', 'on', 'with', 'which',
    'following', 'below', 'given', 'statements', 'statement', 'are', 'correct',
    'incorrect', 'not', 'what', 'who', 'where', 'when', 'how', 'from', 'by',
    'as', 'at', 'an', 'it', 'that', 'this', 'be', 'or', 'was', 'were',
  ]);

  const docs = questions.map((q) => {
    levelCounts[q.difficulty]++;
    const norm = buildCanonicalQuestionText(q);
    const stemHash = fnv1a64(norm);
    const existingStem = stemHashMap.get(stemHash);
    if (existingStem) {
      stemDuplicates.push({ idA: existingStem.id, idB: q.id, stem: q.stem });
    } else {
      stemHashMap.set(stemHash, q);
    }

    const optKey = buildOptionSetKey(q);
    const optHash = fnv1a64(optKey);
    const existingOpt = optHashMap.get(optHash);
    if (existingOpt) {
      optionSetDuplicates.push({ idA: existingOpt.id, idB: q.id, key: optKey });
    } else {
      optHashMap.set(optHash, q);
    }

    const words = getWordSet(norm);
    const contentTokens = new Set<string>();
    for (const w of words) {
      if (!stopWords.has(w)) contentTokens.add(w);
    }
    const trigrams = getWordTrigrams(norm);
    return { q, words, contentTokens, trigrams };
  });

  // Inverted index on content tokens to prune zero-overlap pairs cleanly
  const tokenToIndices = new Map<string, number[]>();
  docs.forEach((doc, idx) => {
    for (const tok of doc.contentTokens) {
      let arr = tokenToIndices.get(tok);
      if (!arr) {
        arr = [];
        tokenToIndices.set(tok, arr);
      }
      arr.push(idx);
    }
  });

  let maxSimilarityObserved = 0;
  const checkedPairs = new Set<number>();

  for (let i = 0; i < docs.length; i++) {
    const docA = docs[i];
    const candidateCounts = new Map<number, number>();
    for (const tok of docA.contentTokens) {
      const list = tokenToIndices.get(tok);
      if (!list) continue;
      for (const j of list) {
        if (j <= i) continue;
        candidateCounts.set(j, (candidateCounts.get(j) ?? 0) + 1);
      }
    }

    for (const [j, shared] of candidateCounts.entries()) {
      if (shared < 2) continue;
      const pairKey = i * 8192 + j;
      if (checkedPairs.has(pairKey)) continue;
      checkedPairs.add(pairKey);

      const docB = docs[j];
      const wordSim = jaccardSimilarity(docA.words, docB.words);
      const trigramSim = jaccardSimilarity(docA.trigrams, docB.trigrams);
      const combinedSim = Math.max(wordSim, trigramSim);

      if (combinedSim > maxSimilarityObserved) {
        maxSimilarityObserved = combinedSim;
      }
      if (combinedSim >= 0.45) {
        highSimilarityPairs.push({
          idA: docA.q.id,
          idB: docB.q.id,
          similarity: Number(combinedSim.toFixed(3)),
        });
      }
    }
  }

  const mockQuestionsCount = questions.filter((q) => !q.isSupplementary).length;
  const supplementaryCount = questions.length - mockQuestionsCount;

  return {
    totalQuestions: questions.length,
    mockQuestionsCount,
    supplementaryCount,
    valid:
      stemDuplicates.length === 0 &&
      optionSetDuplicates.length === 0 &&
      highSimilarityPairs.length === 0 &&
      blueprintErrors.length === 0 &&
      mockQuestionsCount === 3000 &&
      questions.length === 3750,
    stemDuplicates,
    optionSetDuplicates,
    highSimilarityPairs,
    maxSimilarityObserved: Number(maxSimilarityObserved.toFixed(3)),
    blueprintErrors,
    levelCounts,
  };
}
