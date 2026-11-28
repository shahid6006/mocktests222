import { Question } from '../types/exam';
import {
  AudioSectionItem,
  ExplanationStyle,
  OptionBreakdown,
  StructuredExplanation,
  VoicePlayMode,
} from '../types/voice';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'only',
  'both',
  'all',
  'none',
  'one',
  'two',
  'three',
  'four',
  'are',
  'was',
  'were',
  'has',
  'have',
  'had',
  'not',
  'but',
  'into',
  'onto',
  'over',
  'under',
  'near',
  'which',
  'what',
  'who',
  'whom',
  'whose',
  'when',
  'where',
  'why',
  'how',
  'option',
  'statement',
  'conclusion',
  'correct',
  'incorrect',
  'answer',
  'true',
  'false',
]);

/**
 * Splits explanation text into readable sentences while respecting decimals (e.g. 12.5, 1.18),
 * initials/abbreviations (Dr., St., Pt., U.S.), and dotted sequences.
 */
function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Protect common abbreviations and numbers with decimals
  const protectedText = cleaned
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2')
    .replace(/\b(Dr|Mr|Mrs|Ms|St|Pt|Maj|Brig|Gen|Col|Capt|Prof|Rs|Art|Sec|No|e\.g|i\.e|vs|etc)\./gi, '$1__DOT__');

  const parts = protectedText.split(/(?<=[.!?])\s+(?=[A-Z0-9"“‘(\[])/);
  return parts
    .map((p) => p.replace(/__DOT__/g, '.').trim())
    .filter((p) => p.length > 0);
}

/**
 * Extracts distinctive searchable keywords/numbers from an option string so we can
 * match real factual clauses stored inside `question.explanation` without inventing anything.
 */
function extractOptionTokens(optionText: string, stemText: string): string[] {
  const stemLower = stemText.toLowerCase();
  // Clean parenthetical hints gently while keeping inner words searchable
  const normalized = optionText
    .toLowerCase()
    .replace(/[()[\]{}.,:;'"“”‘’!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return [];

  const tokens = normalized.split(' ').filter((tok) => {
    if (tok.length < 2) return false;
    if (STOP_WORDS.has(tok)) return false;
    // Ignore words that already appear verbatim in the stem unless numeric/code
    if (stemLower.includes(tok) && !/\d/.test(tok) && tok.length < 7) return false;
    return true;
  });

  return Array.from(new Set(tokens));
}

function findMatchingSentencesForOption(
  sentences: string[],
  optionText: string,
  stemText: string
): string[] {
  const cleanOpt = optionText.trim();
  if (!cleanOpt) return [];

  // Direct phrase match first (for short distinct names/terms >= 4 chars)
  const corePhrase = cleanOpt.replace(/\s*\([^)]*\)\s*/g, ' ').trim().toLowerCase();
  const matched: string[] = [];

  for (const s of sentences) {
    const sLower = s.toLowerCase();
    if (corePhrase.length >= 4 && !STOP_WORDS.has(corePhrase) && sLower.includes(corePhrase)) {
      matched.push(s);
      continue;
    }

    const tokens = extractOptionTokens(optionText, stemText);
    if (tokens.length === 0) continue;

    let hitCount = 0;
    for (const tok of tokens) {
      // Exact token boundary check for short tokens/numbers
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      if (re.test(sLower)) {
        hitCount++;
      }
    }

    if ((tokens.length === 1 && hitCount === 1) || (tokens.length >= 2 && hitCount >= Math.min(2, tokens.length))) {
      matched.push(s);
    }
  }

  return Array.from(new Set(matched));
}

function buildMatchOptionExplanation(
  question: Question,
  optionIdx: 0 | 1 | 2 | 3,
  isCorrect: boolean,
  coreExplanation: string
): { text: string; hasSpecificEvidence: boolean } {
  const md = question.matchData;
  if (!md) {
    return {
      text: coreExplanation,
      hasSpecificEvidence: false,
    };
  }

  const optStr = question.options[optionIdx];
  const correctStr = question.options[question.correctIndex];

  // Parse "A-2, B-4, C-1, D-3" pairings
  const parseMappings = (str: string): Record<string, string> => {
    const map: Record<string, string> = {};
    const tokens = str.split(/[,;]/).map((t) => t.trim());
    for (const tok of tokens) {
      const m = tok.match(/^([A-D])\s*[-–:]\s*(\d+)$/i);
      if (m) map[m[1].toUpperCase()] = m[2];
    }
    return map;
  };

  const optMap = parseMappings(optStr);
  const correctMap = parseMappings(correctStr);

  if (Object.keys(optMap).length === 0 || Object.keys(correctMap).length === 0) {
    return {
      text: isCorrect
        ? `Correct pairing (${optStr}). ${coreExplanation}`
        : `Incorrect pairing (${optStr}); the verified match is ${correctStr}.`,
      hasSpecificEvidence: false,
    };
  }

  const rightLookup = new Map<string, string>();
  const leftLookup = new Map<string, string>();
  for (const p of md.pairs) {
    leftLookup.set(p.leftLabel.toUpperCase(), p.leftText);
    rightLookup.set(p.rightLabel, p.rightText);
  }

  if (isCorrect) {
    const summaryPairs = Object.entries(correctMap)
      .map(([l, r]) => `${l} (${leftLookup.get(l) ?? l}) -> ${r} (${rightLookup.get(r) ?? r})`)
      .join('; ');
    return {
      text: `Correct pairing: ${summaryPairs}. ${coreExplanation}`,
      hasSpecificEvidence: true,
    };
  }

  const mismatched: string[] = [];
  for (const [l, chosenR] of Object.entries(optMap)) {
    const trueR = correctMap[l];
    if (trueR && chosenR !== trueR) {
      const lText = leftLookup.get(l) ?? l;
      const chosenRText = rightLookup.get(chosenR) ?? chosenR;
      const trueRText = rightLookup.get(trueR) ?? trueR;
      mismatched.push(
        `${l} (${lText}) is paired with ${chosenR} (${chosenRText}), whereas it correctly matches ${trueR} (${trueRText})`
      );
    }
  }

  return {
    text:
      mismatched.length > 0
        ? `Incorrect match sequence: ${mismatched.join('; ')}.`
        : `This combination (${optStr}) does not align with the verified matching (${correctStr}).`,
    hasSpecificEvidence: true,
  };
}

function buildStatementContextNote(
  question: Question,
  optionText: string,
  coreSentences: string[]
): string | null {
  if (!question.statements || question.statements.length === 0) return null;

  // Check if option refers to "Conclusion I / II" or "Statement 1 / 2"
  const optLower = optionText.toLowerCase();
  const matchingSents: string[] = [];

  if (optLower.includes('only one') || optLower.includes('only two') || optLower.includes('all three') || optLower.includes('none')) {
    return coreSentences.join(' ');
  }

  for (const s of coreSentences) {
    const sLower = s.toLowerCase();
    if (optLower.includes('conclusion i') && sLower.includes('conclusion i')) {
      matchingSents.push(s);
    } else if (optLower.includes('conclusion ii') && sLower.includes('conclusion ii')) {
      matchingSents.push(s);
    } else if (optLower.includes('a and r') && (sLower.includes('assertion') || sLower.includes('reason') || sLower.includes('both'))) {
      matchingSents.push(s);
    }
  }

  return matchingSents.length > 0 ? Array.from(new Set(matchingSents)).join(' ') : null;
}

/**
 * Generates a structured, 100% locally grounded explanation breakdown for a question
 * without inventing any external facts when data is missing.
 */
export function buildStructuredExplanation(
  question: Question,
  selectedOption: 0 | 1 | 2 | 3 | null
): StructuredExplanation {
  const correctLetter = LETTERS[question.correctIndex];
  const correctText = question.options[question.correctIndex];
  const selectedLetter = selectedOption !== null ? LETTERS[selectedOption] : null;
  const selectedText = selectedOption !== null ? question.options[selectedOption] : null;

  const outcome: 'correct' | 'wrong' | 'unattempted' =
    selectedOption === null
      ? 'unattempted'
      : selectedOption === question.correctIndex
        ? 'correct'
        : 'wrong';

  const raw = (question.explanation ?? '').trim();
  if (!raw) {
    const missingMsg = 'Explanation not available';
    const emptyBreakdown = ([0, 1, 2, 3] as const).map((idx) => {
      const isCorrect = idx === question.correctIndex;
      const isSelected = selectedOption === idx;
      const statusTag: OptionBreakdown['statusTag'] = isCorrect
        ? isSelected
          ? 'Your Correct Choice'
          : 'Correct Answer'
        : isSelected
          ? 'Your Incorrect Choice'
          : 'Incorrect Option';
      return {
        optionIndex: idx,
        letter: LETTERS[idx],
        text: question.options[idx],
        isCorrect,
        isSelected,
        statusTag,
        explanation: missingMsg,
        hasSpecificEvidence: false,
      };
    }) as [OptionBreakdown, OptionBreakdown, OptionBreakdown, OptionBreakdown];

    return {
      questionId: question.id,
      hasExplanation: false,
      selectedOptionText: selectedText,
      selectedOptionLetter: selectedLetter,
      correctOptionText: correctText,
      correctOptionLetter: correctLetter,
      outcome,
      whyCorrect: missingMsg,
      whySelectedWrong: outcome === 'wrong' ? missingMsg : null,
      optionsBreakdown: emptyBreakdown,
      quickRecap: missingMsg,
      rawExplanation: '',
    };
  }

  // Extract trailing "Revision Recap: ..." cleanly if present
  const recapMatch = raw.match(/\bRevision Recap:\s*(.+)$/i);
  const quickRecap = recapMatch
    ? recapMatch[1].trim()
    : '';
  const coreExplanation = recapMatch
    ? raw.slice(0, recapMatch.index).trim()
    : raw;

  const sentences = splitSentences(coreExplanation);

  // Sentences explaining the correct option specifically (usually first 1–2 sentences + matched ones)
  const correctMatched = findMatchingSentencesForOption(sentences, correctText, question.stem);
  const firstSentence = sentences[0] ?? coreExplanation;
  const whyCorrectSentences = Array.from(
    new Set([firstSentence, ...correctMatched])
  );
  const whyCorrect =
    whyCorrectSentences.length > 0 ? whyCorrectSentences.join(' ') : coreExplanation;

  const optionsBreakdown = ([0, 1, 2, 3] as const).map((idx) => {
    const optText = question.options[idx];
    const letter = LETTERS[idx];
    const isCorrect = idx === question.correctIndex;
    const isSelected = selectedOption === idx;

    const statusTag: OptionBreakdown['statusTag'] = isCorrect
      ? isSelected
        ? 'Your Correct Choice'
        : 'Correct Answer'
      : isSelected
        ? 'Your Incorrect Choice'
        : 'Incorrect Option';

    // 1. Match-table questions have deterministic pair breakdowns
    if (question.questionType === 'match' && question.matchData) {
      const m = buildMatchOptionExplanation(question, idx, isCorrect, coreExplanation);
      return {
        optionIndex: idx,
        letter,
        text: optText,
        isCorrect,
        isSelected,
        statusTag,
        explanation: m.text,
        hasSpecificEvidence: m.hasSpecificEvidence,
      };
    }

    // 2. Correct option explanation
    if (isCorrect) {
      return {
        optionIndex: idx,
        letter,
        text: optText,
        isCorrect,
        isSelected,
        statusTag,
        explanation: whyCorrect,
        hasSpecificEvidence: true,
      };
    }

    // 3. Look for sentences inside stored explanation that explicitly discuss this option / context
    const matchedForOpt = findMatchingSentencesForOption(sentences, optText, question.stem).filter(
      (s) => s !== firstSentence || sentences.length === 1
    );

    if (matchedForOpt.length > 0) {
      return {
        optionIndex: idx,
        letter,
        text: optText,
        isCorrect,
        isSelected,
        statusTag,
        explanation: matchedForOpt.join(' '),
        hasSpecificEvidence: true,
      };
    }

    // 4. Statement / Assertion-Reason / Incorrect-type contextual link
    const stmtNote = buildStatementContextNote(question, optText, sentences);
    if (stmtNote) {
      return {
        optionIndex: idx,
        letter,
        text: optText,
        isCorrect,
        isSelected,
        statusTag,
        explanation:
          question.questionType === 'incorrect'
            ? `This statement is factually valid in context and therefore not the incorrect choice. ${stmtNote}`
            : `Based on the statements above: ${stmtNote}`,
        hasSpecificEvidence: true,
      };
    }

    // 5. General distractor sentences mentioning "other options / remaining choices"
    const genericDistractorSents = sentences.filter((s) =>
      /\b(other|remaining|distractor|else|whereas|unlike|incorrect|wrong)\b/i.test(s)
    );
    if (genericDistractorSents.length > 0 && sentences.length > 1) {
      const filteredGeneric = genericDistractorSents.filter((s) => s !== firstSentence);
      if (filteredGeneric.length > 0) {
        return {
          optionIndex: idx,
          letter,
          text: optText,
          isCorrect,
          isSelected,
          statusTag,
          explanation: `"${optText}" does not satisfy the question's condition for ${question.subTopic}. ${filteredGeneric.join(' ')}`,
          hasSpecificEvidence: false,
        };
      }
    }

    // 6. Purely grounded fallback without inventing unverified facts
    if (question.questionType === 'incorrect') {
      return {
        optionIndex: idx,
        letter,
        text: optText,
        isCorrect,
        isSelected,
        statusTag,
        explanation: `This statement is factually accurate in context, whereas the question asks you to spot the single incorrect statement (${correctLetter}: "${correctText}").`,
        hasSpecificEvidence: false,
      };
    }

    return {
      optionIndex: idx,
      letter,
      text: optText,
      isCorrect,
      isSelected,
      statusTag,
      explanation: `"${optText}" does not match the verified requirement in ${question.subTopic}; the correct choice is ${correctLetter} ("${correctText}").`,
      hasSpecificEvidence: false,
    };
  }) as [OptionBreakdown, OptionBreakdown, OptionBreakdown, OptionBreakdown];

  // Build focused diagnosis when the candidate picked a wrong option
  let whySelectedWrong: string | null = null;
  if (outcome === 'wrong' && selectedOption !== null) {
    const selectedBd = optionsBreakdown[selectedOption];
    if (selectedBd.hasSpecificEvidence) {
      whySelectedWrong = `You chose Option ${selectedBd.letter} ("${selectedBd.text}"). ${selectedBd.explanation}`;
    } else {
      whySelectedWrong = `You chose Option ${selectedBd.letter} ("${selectedBd.text}"), which does not satisfy what the question asks under ${question.subTopic}. The correct choice is Option ${correctLetter} ("${correctText}") because: ${whyCorrect}`;
    }
  }

  const resolvedRecap =
    quickRecap ||
    `${question.subTopic}: Remember that "${correctText}" is correct — ${firstSentence}`;

  return {
    questionId: question.id,
    hasExplanation: true,
    selectedOptionText: selectedText,
    selectedOptionLetter: selectedLetter,
    correctOptionText: correctText,
    correctOptionLetter: correctLetter,
    outcome,
    whyCorrect,
    whySelectedWrong,
    optionsBreakdown,
    quickRecap: resolvedRecap,
    rawExplanation: raw,
  };
}

function cleanForSpeech(text: string): string {
  return text
    .replace(/___+/g, 'blank')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/->/g, ' leads to ')
    .replace(/<->/g, ' versus ')
    .replace(/−/g, ' minus ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildQuestionSpokenText(question: Question, questionNumber: number): string {
  const parts: string[] = [`Question ${questionNumber}. ${cleanForSpeech(question.stem)}`];

  if (question.statements && question.statements.length > 0) {
    parts.push(
      question.statements.map((st) => cleanForSpeech(st)).join('. ')
    );
  }

  if (question.matchData && question.matchData.pairs.length > 0) {
    const pairsText = question.matchData.pairs
      .map(
        (p) =>
          `${p.leftLabel}: ${cleanForSpeech(p.leftText)}, paired in list two with ${p.rightLabel}: ${cleanForSpeech(p.rightText)}`
      )
      .join('. ');
    parts.push(pairsText);
  }

  const optsText = question.options
    .map((o, idx) => `Option ${LETTERS[idx]}: ${cleanForSpeech(o)}`)
    .join('. ');
  parts.push(optsText);

  return parts.join('. ');
}

/**
 * Builds the exact multi-section speech queue for a given question and voice mode,
 * keeping each section focused so playback highlights cleanly and never stalls mobile TTS.
 */
export function buildAudioSectionsForQuestion(params: {
  question: Question;
  questionNumber: number;
  selectedOption: 0 | 1 | 2 | 3 | null;
  mode: VoicePlayMode;
  style: ExplanationStyle;
  singleOptionIndex?: 0 | 1 | 2 | 3;
}): AudioSectionItem[] {
  const { question, questionNumber, selectedOption, mode, style, singleOptionIndex } = params;
  const parsed = buildStructuredExplanation(question, selectedOption);

  if (!parsed.hasExplanation && mode !== 'read_question') {
    return [
      {
        id: 'why_correct',
        label: 'Explanation Status',
        text: `Question ${questionNumber}. Explanation not available for this question.`,
      },
    ];
  }

  const tutorPrefix =
    style === 'exam_tutor' ? `Let us review Question ${questionNumber}. ` : '';

  const sectionQuestion: AudioSectionItem = {
    id: 'question',
    label: '1. Question & Options',
    text: buildQuestionSpokenText(question, questionNumber),
  };

  const sectionSelected: AudioSectionItem = {
    id: 'selected',
    label: '2. Your Selected Answer',
    text:
      parsed.outcome === 'unattempted'
        ? `You left Question ${questionNumber} unattempted.`
        : parsed.outcome === 'correct'
          ? `You selected Option ${parsed.selectedOptionLetter}: ${cleanForSpeech(parsed.selectedOptionText ?? '')}, which is correct.`
          : `You selected Option ${parsed.selectedOptionLetter}: ${cleanForSpeech(parsed.selectedOptionText ?? '')}, which was incorrect.`,
  };

  const sectionCorrect: AudioSectionItem = {
    id: 'correct',
    label: '3. Correct Answer',
    text: `The correct answer is Option ${parsed.correctOptionLetter}: ${cleanForSpeech(parsed.correctOptionText)}.`,
  };

  const sectionWhyCorrect: AudioSectionItem = {
    id: 'why_correct',
    label: '4. Why Correct Answer is Correct',
    text: `${tutorPrefix}${cleanForSpeech(parsed.whyCorrect)}`,
  };

  const optionSections: AudioSectionItem[] = parsed.optionsBreakdown.map((bd, idx) => ({
    id: `option_${idx}` as AudioSectionItem['id'],
    label: `${5 + idx}. Option ${bd.letter} (${bd.statusTag})`,
    text: `Option ${bd.letter}, ${cleanForSpeech(bd.text)}. ${cleanForSpeech(bd.explanation)}`,
  }));

  const sectionRecap: AudioSectionItem = {
    id: 'recap',
    label: '9. Quick Concept Recap',
    text: `Quick concept recap: ${cleanForSpeech(parsed.quickRecap)}`,
  };

  switch (mode) {
    case 'read_question':
      return [sectionQuestion];

    case 'correct_only':
      return [sectionCorrect];

    case 'single_option': {
      const idx = singleOptionIndex ?? 0;
      return [optionSections[idx]];
    }

    case 'wrong_options_only': {
      return optionSections.filter((_, idx) => idx !== question.correctIndex);
    }

    case 'explain_mistake': {
      if (parsed.outcome === 'correct') {
        return [
          sectionSelected,
          {
            id: 'why_correct',
            label: 'Concept Confirmation',
            text: `You answered this question correctly. ${cleanForSpeech(parsed.whyCorrect)}`,
          },
          sectionRecap,
        ];
      }
      if (parsed.outcome === 'unattempted') {
        return [
          sectionSelected,
          sectionCorrect,
          sectionWhyCorrect,
          sectionRecap,
        ];
      }
      return [
        sectionSelected,
        sectionCorrect,
        {
          id: 'why_correct',
          label: 'Why Your Choice Was Wrong',
          text: cleanForSpeech(parsed.whySelectedWrong ?? parsed.whyCorrect),
        },
        sectionRecap,
      ];
    }

    case 'explain_answer': {
      if (style === 'concise') {
        return [sectionCorrect, sectionWhyCorrect];
      }
      if (parsed.outcome === 'wrong') {
        return [
          sectionSelected,
          sectionCorrect,
          {
            id: 'why_correct',
            label: 'Concept & Mistake Diagnosis',
            text: `${cleanForSpeech(parsed.whySelectedWrong ?? parsed.whyCorrect)}`,
          },
          sectionRecap,
        ];
      }
      return [sectionSelected, sectionCorrect, sectionWhyCorrect, sectionRecap];
    }

    case 'explain_all_options':
      return [
        sectionQuestion,
        sectionSelected,
        sectionCorrect,
        sectionWhyCorrect,
        ...optionSections,
        sectionRecap,
      ];

    case 'playlist_wrong':
      return [
        {
          ...sectionQuestion,
          text: `Question ${questionNumber}, ${question.subTopic}. ${cleanForSpeech(question.stem)}`,
        },
        sectionSelected,
        sectionCorrect,
        {
          id: 'why_correct',
          label: 'Mistake & Concept Explanation',
          text: cleanForSpeech(parsed.whySelectedWrong ?? parsed.whyCorrect),
        },
        sectionRecap,
      ];

    case 'playlist_all':
      if (style === 'concise') {
        return [
          {
            ...sectionQuestion,
            text: `Question ${questionNumber}. ${cleanForSpeech(question.stem)}`,
          },
          sectionCorrect,
          sectionWhyCorrect,
        ];
      }
      return [
        {
          ...sectionQuestion,
          text: `Question ${questionNumber}. ${cleanForSpeech(question.stem)}`,
        },
        sectionSelected,
        sectionCorrect,
        sectionWhyCorrect,
        ...(style === 'detailed' ? optionSections : []),
        sectionRecap,
      ];
  }
}
