import { Question } from './exam';

export type ExplanationStyle = 'concise' | 'detailed' | 'exam_tutor';

export interface VoiceSettings {
  voiceURI: string;
  language: string; // 'all' | BCP-47 prefix or exact tag e.g. 'en', 'en-IN', 'en-US'
  rate: number; // 0.6 to 1.8
  pitch: number; // 0.6 to 1.5
  volume: number; // 0.1 to 1.0
  autoReadOnOpen: boolean;
  autoExplainAllOptions: boolean;
  autoPlayNextQuestion: boolean;
  explanationStyle: ExplanationStyle;
}

export type AudioSectionId =
  | 'question'
  | 'selected'
  | 'correct'
  | 'why_correct'
  | 'option_0'
  | 'option_1'
  | 'option_2'
  | 'option_3'
  | 'recap';

export interface AudioSectionItem {
  id: AudioSectionId;
  label: string;
  text: string;
}

export interface OptionBreakdown {
  optionIndex: 0 | 1 | 2 | 3;
  letter: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  isSelected: boolean;
  statusTag: 'Correct Answer' | 'Your Incorrect Choice' | 'Your Correct Choice' | 'Incorrect Option';
  explanation: string;
  hasSpecificEvidence: boolean;
}

export interface StructuredExplanation {
  questionId: string;
  hasExplanation: boolean;
  selectedOptionText: string | null;
  selectedOptionLetter: 'A' | 'B' | 'C' | 'D' | null;
  correctOptionText: string;
  correctOptionLetter: 'A' | 'B' | 'C' | 'D';
  outcome: 'correct' | 'wrong' | 'unattempted';
  whyCorrect: string;
  whySelectedWrong: string | null;
  optionsBreakdown: [OptionBreakdown, OptionBreakdown, OptionBreakdown, OptionBreakdown];
  quickRecap: string;
  rawExplanation: string;
}

export type VoicePlayMode =
  | 'read_question'
  | 'explain_answer'
  | 'explain_all_options'
  | 'explain_mistake'
  | 'correct_only'
  | 'wrong_options_only'
  | 'single_option'
  | 'playlist_wrong'
  | 'playlist_all';

export interface ActiveQueueItem {
  question: Question;
  questionNumber: number;
  selectedOption: 0 | 1 | 2 | 3 | null;
  mode: VoicePlayMode;
  sections: AudioSectionItem[];
}

export interface VoiceOptionInfo {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  defaultVoice: boolean;
}

export interface VoiceCapabilityInfo {
  supported: boolean;
  voicesLoaded: boolean;
  totalVoices: number;
  localVoiceCount: number;
  englishVoiceCount: number;
  availableLanguages: string[];
  voices: VoiceOptionInfo[];
}

export type StudyNotesMap = Record<string, string>;
