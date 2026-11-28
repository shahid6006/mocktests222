import { StudyNotesMap, VoiceSettings } from '../types/voice';
import { idbSet } from './offlinePersistence';

const VOICE_SETTINGS_KEY = 'jkssb_constable_voice_settings_v1';
const STUDY_NOTES_KEY = 'jkssb_constable_study_notes_v1';

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceURI: '',
  language: 'en',
  rate: 1.0,
  pitch: 1.0,
  volume: 1.0,
  autoReadOnOpen: false,
  autoExplainAllOptions: false,
  autoPlayNextQuestion: false,
  explanationStyle: 'exam_tutor',
};

function clamp(val: number, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function loadVoiceSettings(): VoiceSettings {
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_KEY);
    if (!raw) return DEFAULT_VOICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_VOICE_SETTINGS;

    const style =
      parsed.explanationStyle === 'concise' ||
      parsed.explanationStyle === 'detailed' ||
      parsed.explanationStyle === 'exam_tutor'
        ? parsed.explanationStyle
        : DEFAULT_VOICE_SETTINGS.explanationStyle;

    return {
      voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
      language: typeof parsed.language === 'string' ? parsed.language : 'en',
      rate: Number(clamp(parsed.rate ?? 1.0, 0.6, 1.8, 1.0).toFixed(2)),
      pitch: Number(clamp(parsed.pitch ?? 1.0, 0.6, 1.5, 1.0).toFixed(2)),
      volume: Number(clamp(parsed.volume ?? 1.0, 0.1, 1.0, 1.0).toFixed(2)),
      autoReadOnOpen: Boolean(parsed.autoReadOnOpen),
      autoExplainAllOptions: Boolean(parsed.autoExplainAllOptions),
      autoPlayNextQuestion: Boolean(parsed.autoPlayNextQuestion),
      explanationStyle: style,
    };
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export function saveVoiceSettings(settings: VoiceSettings): void {
  try {
    localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors safely
  }
  void idbSet('voice_settings_v1', settings);
}

export function loadStudyNotes(): StudyNotesMap {
  try {
    const raw = localStorage.getItem(STUDY_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: StudyNotesMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string' && v.trim().length > 0) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveStudyNotes(notes: StudyNotesMap): void {
  try {
    localStorage.setItem(STUDY_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors safely
  }
  void idbSet('study_notes_v1', notes);
}
