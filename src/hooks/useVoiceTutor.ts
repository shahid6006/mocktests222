import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveQueueItem,
  AudioSectionId,
  VoiceCapabilityInfo,
  VoiceOptionInfo,
  VoiceSettings,
} from '../types/voice';
import { DEFAULT_VOICE_SETTINGS, loadVoiceSettings, saveVoiceSettings } from '../utils/voiceStorage';

interface UseVoiceTutorOptions {
  onActiveQuestionChange?: (questionId: string) => void;
  onSingleItemComplete?: (completedQuestionId: string) => void;
}

export interface VoicePlaybackState {
  status: 'idle' | 'playing' | 'paused';
  queue: ActiveQueueItem[];
  queueIndex: number;
  sectionIndex: number;
  activeQuestionId: string | null;
  activeSectionId: AudioSectionId | null;
  activeSectionLabel: string | null;
  errorMessage: string | null;
}

const INITIAL_PLAYBACK: VoicePlaybackState = {
  status: 'idle',
  queue: [],
  queueIndex: 0,
  sectionIndex: 0,
  activeQuestionId: null,
  activeSectionId: null,
  activeSectionLabel: null,
  errorMessage: null,
};

function chunkTextSafely(text: string, maxLen = 240): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  let remaining = clean;
  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf('. ', maxLen);
    if (splitAt < maxLen * 0.45) splitAt = remaining.lastIndexOf('; ', maxLen);
    if (splitAt < maxLen * 0.45) splitAt = remaining.lastIndexOf(', ', maxLen);
    if (splitAt < maxLen * 0.45) splitAt = remaining.lastIndexOf(' ', maxLen);
    if (splitAt <= 0) splitAt = maxLen;

    const head = remaining.slice(0, splitAt + 1).trim();
    if (head) chunks.push(head);
    remaining = remaining.slice(splitAt + 1).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

function readBrowserVoices(): VoiceOptionInfo[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const raw = window.speechSynthesis.getVoices();
    return raw.map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang || 'unknown',
      localService: Boolean(v.localService),
      defaultVoice: Boolean(v.default),
    }));
  } catch {
    return [];
  }
}

export function useVoiceTutor(options: UseVoiceTutorOptions = {}) {
  const { onActiveQuestionChange, onSingleItemComplete } = options;

  const [settings, setSettingsState] = useState<VoiceSettings>(() => loadVoiceSettings());
  const [voices, setVoices] = useState<VoiceOptionInfo[]>(() => readBrowserVoices());
  const [voicesLoaded, setVoicesLoaded] = useState<boolean>(() => readBrowserVoices().length > 0);
  const [playback, setPlayback] = useState<VoicePlaybackState>(INITIAL_PLAYBACK);

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const playbackRef = useRef(playback);
  playbackRef.current = playback;

  const onActiveQuestionChangeRef = useRef(onActiveQuestionChange);
  onActiveQuestionChangeRef.current = onActiveQuestionChange;

  const onSingleItemCompleteRef = useRef(onSingleItemComplete);
  onSingleItemCompleteRef.current = onSingleItemComplete;

  const tokenRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Persist voice settings automatically
  useEffect(() => {
    saveVoiceSettings(settings);
  }, [settings]);

  // Listen to speechSynthesis voiceschanged cleanly without duplicate listeners
  useEffect(() => {
    if (!isSupported) return;

    const syncVoices = () => {
      const list = readBrowserVoices();
      setVoices(list);
      if (list.length > 0) {
        setVoicesLoaded(true);
      }
    };

    syncVoices();

    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoices);
    } else {
      synth.onvoiceschanged = syncVoices;
    }

    // Fallback poll for Android/Desktop Chromium where voices sometimes populate asynchronously
    const t1 = window.setTimeout(syncVoices, 250);
    const t2 = window.setTimeout(() => {
      syncVoices();
      setVoicesLoaded(true);
    }, 900);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', syncVoices);
      } else if (synth.onvoiceschanged === syncVoices) {
        synth.onvoiceschanged = null;
      }
    };
  }, [isSupported]);

  const capability: VoiceCapabilityInfo = useMemo(() => {
    const langSet = new Set<string>();
    let localVoiceCount = 0;
    let englishVoiceCount = 0;
    for (const v of voices) {
      if (v.lang) langSet.add(v.lang);
      if (v.localService) localVoiceCount++;
      if (v.lang.toLowerCase().startsWith('en')) englishVoiceCount++;
    }
    const availableLanguages = Array.from(langSet).sort((a, b) => a.localeCompare(b));
    return {
      supported: isSupported,
      voicesLoaded,
      totalVoices: voices.length,
      localVoiceCount,
      englishVoiceCount,
      availableLanguages,
      voices,
    };
  }, [isSupported, voices, voicesLoaded]);

  const resolveNativeVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (!isSupported) return null;
    try {
      const nativeVoices = window.speechSynthesis.getVoices();
      if (nativeVoices.length === 0) return null;

      const cur = settingsRef.current;
      if (cur.voiceURI) {
        const exact = nativeVoices.find((v) => v.voiceURI === cur.voiceURI);
        if (exact) return exact;
      }

      const langFilter = cur.language.toLowerCase();
      const matchingLang =
        langFilter && langFilter !== 'all'
          ? nativeVoices.filter((v) => v.lang.toLowerCase().startsWith(langFilter))
          : nativeVoices;

      const pool = matchingLang.length > 0 ? matchingLang : nativeVoices;

      // Prefer local offline-ready voices first, then English Indian/GB/US, then default
      const localEnIn = pool.find(
        (v) => v.localService && v.lang.toLowerCase().startsWith('en-in')
      );
      if (localEnIn) return localEnIn;

      const localPreferred = pool.find((v) => v.localService);
      if (localPreferred) return localPreferred;

      const englishAny = pool.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (englishAny) return englishAny;

      return pool[0] ?? null;
    } catch {
      return null;
    }
  }, [isSupported]);

  const clearScheduledAndCancelSpeech = useCallback(() => {
    tokenRef.current += 1;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (activeUtteranceRef.current) {
      activeUtteranceRef.current.onend = null;
      activeUtteranceRef.current.onerror = null;
      activeUtteranceRef.current = null;
    }
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel failure cleanly
      }
    }
  }, [isSupported]);

  const stop = useCallback(() => {
    clearScheduledAndCancelSpeech();
    setPlayback(INITIAL_PLAYBACK);
  }, [clearScheduledAndCancelSpeech]);

  // Stop speech cleanly whenever the consuming review screen unmounts
  useEffect(() => {
    return () => {
      clearScheduledAndCancelSpeech();
    };
  }, [clearScheduledAndCancelSpeech]);

  const speakStep = useCallback(
    (queue: ActiveQueueItem[], qIdx: number, secIdx: number, subChunkIdx = 0) => {
      if (!isSupported) {
        setPlayback({
          ...INITIAL_PLAYBACK,
          errorMessage:
            'Offline speech is unavailable because this browser does not support the Web Speech Synthesis API.',
        });
        return;
      }

      const item = queue[qIdx];
      if (!item) {
        setPlayback(INITIAL_PLAYBACK);
        return;
      }
      const section = item.sections[secIdx];
      if (!section) {
        setPlayback(INITIAL_PLAYBACK);
        return;
      }

      const chunks = chunkTextSafely(section.text);
      if (chunks.length === 0) {
        // Advance safely if an empty chunk occurs
        if (secIdx + 1 < item.sections.length) {
          speakStep(queue, qIdx, secIdx + 1, 0);
        } else if (qIdx + 1 < queue.length) {
          speakStep(queue, qIdx + 1, 0, 0);
        } else {
          setPlayback(INITIAL_PLAYBACK);
        }
        return;
      }

      const chunkText = chunks[subChunkIdx] ?? chunks[0];
      const activeToken = ++tokenRef.current;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (activeUtteranceRef.current) {
        activeUtteranceRef.current.onend = null;
        activeUtteranceRef.current.onerror = null;
        activeUtteranceRef.current = null;
      }

      if (subChunkIdx === 0 && secIdx === 0) {
        onActiveQuestionChangeRef.current?.(item.question.id);
      }

      setPlayback({
        status: 'playing',
        queue,
        queueIndex: qIdx,
        sectionIndex: secIdx,
        activeQuestionId: item.question.id,
        activeSectionId: section.id,
        activeSectionLabel: section.label,
        errorMessage: null,
      });

      const launchUtterance = () => {
        if (tokenRef.current !== activeToken) return;

        try {
          const utterance = new window.SpeechSynthesisUtterance(chunkText);
          const cur = settingsRef.current;
          const chosenVoice = resolveNativeVoice();
          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          } else if (cur.language && cur.language !== 'all') {
            utterance.lang = cur.language === 'en' ? 'en-IN' : cur.language;
          } else {
            utterance.lang = 'en-IN';
          }

          utterance.rate = cur.rate;
          utterance.pitch = cur.pitch;
          utterance.volume = cur.volume;

          utterance.onend = () => {
            if (tokenRef.current !== activeToken) return;
            activeUtteranceRef.current = null;

            if (subChunkIdx + 1 < chunks.length) {
              speakStep(queue, qIdx, secIdx, subChunkIdx + 1);
            } else if (secIdx + 1 < item.sections.length) {
              speakStep(queue, qIdx, secIdx + 1, 0);
            } else if (qIdx + 1 < queue.length) {
              speakStep(queue, qIdx + 1, 0, 0);
            } else {
              const finishedId = item.question.id;
              const wasPlaylist =
                item.mode === 'playlist_all' || item.mode === 'playlist_wrong';
              setPlayback(INITIAL_PLAYBACK);
              if (!wasPlaylist && queue.length === 1) {
                onSingleItemCompleteRef.current?.(finishedId);
              }
            }
          };

          utterance.onerror = (ev) => {
            if (tokenRef.current !== activeToken) return;
            activeUtteranceRef.current = null;
            const errCode = (ev as SpeechSynthesisErrorEvent).error;
            if (errCode === 'canceled' || errCode === 'interrupted') {
              return;
            }
            setPlayback({
              ...INITIAL_PLAYBACK,
              errorMessage:
                errCode === 'not-allowed'
                  ? 'Audio playback was blocked by browser autoplay rules. Tap a Play button directly to start voice playback.'
                  : 'Offline speech playback could not start. Check that an English offline voice pack is installed in your device speech settings.',
            });
          };

          activeUtteranceRef.current = utterance;
          window.speechSynthesis.speak(utterance);
        } catch {
          setPlayback({
            ...INITIAL_PLAYBACK,
            errorMessage:
              'SpeechSynthesis failed to initialize. Ensure your device speech engine has an active voice installed.',
          });
        }
      };

      // Cancel previous utterances cleanly, wait briefly so Chromium doesn't drop speak()
      if (subChunkIdx === 0) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        timerRef.current = window.setTimeout(launchUtterance, 45);
      } else {
        launchUtterance();
      }
    },
    [isSupported, resolveNativeVoice]
  );

  const playQueue = useCallback(
    (items: ActiveQueueItem[]) => {
      if (items.length === 0) {
        stop();
        return;
      }
      speakStep(items, 0, 0, 0);
    },
    [speakStep, stop]
  );

  const pause = useCallback(() => {
    if (!isSupported) return;
    if (playbackRef.current.status !== 'playing') return;
    try {
      window.speechSynthesis.pause();
    } catch {
      // Some mobile browsers ignore pause(); cancelling stops cleanly without corrupting queue index
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setPlayback((prev) => ({ ...prev, status: 'paused' }));
  }, [isSupported]);

  const resume = useCallback(() => {
    if (!isSupported) return;
    const cur = playbackRef.current;
    if (cur.status !== 'paused') return;

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setPlayback((prev) => ({ ...prev, status: 'playing' }));
        return;
      }
    } catch {
      // Fallback to re-speaking active section
    }
    speakStep(cur.queue, cur.queueIndex, cur.sectionIndex, 0);
  }, [isSupported, speakStep]);

  const replay = useCallback(() => {
    const cur = playbackRef.current;
    if (cur.queue.length === 0) return;
    speakStep(cur.queue, cur.queueIndex, 0, 0);
  }, [speakStep]);

  const next = useCallback(() => {
    const cur = playbackRef.current;
    if (cur.queue.length === 0) return;
    const item = cur.queue[cur.queueIndex];
    if (!item) return;

    if (cur.sectionIndex + 1 < item.sections.length) {
      speakStep(cur.queue, cur.queueIndex, cur.sectionIndex + 1, 0);
    } else if (cur.queueIndex + 1 < cur.queue.length) {
      speakStep(cur.queue, cur.queueIndex + 1, 0, 0);
    } else {
      stop();
    }
  }, [speakStep, stop]);

  const previous = useCallback(() => {
    const cur = playbackRef.current;
    if (cur.queue.length === 0) return;

    if (cur.sectionIndex > 0) {
      speakStep(cur.queue, cur.queueIndex, cur.sectionIndex - 1, 0);
    } else if (cur.queueIndex > 0) {
      const prevIdx = cur.queueIndex - 1;
      const prevItem = cur.queue[prevIdx];
      const lastSec = Math.max(0, (prevItem?.sections.length ?? 1) - 1);
      speakStep(cur.queue, prevIdx, lastSec, 0);
    } else {
      speakStep(cur.queue, 0, 0, 0);
    }
  }, [speakStep]);

  const jumpToQuestionInQueue = useCallback(
    (qIdx: number) => {
      const cur = playbackRef.current;
      if (qIdx < 0 || qIdx >= cur.queue.length) return;
      speakStep(cur.queue, qIdx, 0, 0);
    },
    [speakStep]
  );

  const testVoice = useCallback(
    (sampleText = 'Offline Voice Tutor ready. Let us review your answer step by step.') => {
      if (!isSupported) {
        setPlayback((prev) => ({
          ...prev,
          errorMessage:
            'SpeechSynthesis is not supported in this browser. Written explanations remain fully available offline.',
        }));
        return;
      }

      const activeToken = ++tokenRef.current;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }

      timerRef.current = window.setTimeout(() => {
        if (tokenRef.current !== activeToken) return;
        try {
          const utt = new window.SpeechSynthesisUtterance(sampleText);
          const cur = settingsRef.current;
          const v = resolveNativeVoice();
          if (v) {
            utt.voice = v;
            utt.lang = v.lang;
          } else {
            utt.lang = cur.language && cur.language !== 'all' ? cur.language : 'en-IN';
          }
          utt.rate = cur.rate;
          utt.pitch = cur.pitch;
          utt.volume = cur.volume;
          utt.onerror = () => {
            if (tokenRef.current !== activeToken) return;
            setPlayback((prev) => ({
              ...prev,
              errorMessage:
                'Test voice failed. Install or select an offline speech voice in your device settings.',
            }));
          };
          window.speechSynthesis.speak(utt);
        } catch {
          // Ignore
        }
      }, 45);
    },
    [isSupported, resolveNativeVoice]
  );

  const updateSettings = useCallback((patch: Partial<VoiceSettings>) => {
    setSettingsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettingsState(DEFAULT_VOICE_SETTINGS);
  }, []);

  return {
    settings,
    updateSettings,
    resetSettings,
    capability,
    selectedResolvedVoice: resolveNativeVoice(),
    playback,
    playQueue,
    pause,
    resume,
    stop,
    replay,
    next,
    previous,
    jumpToQuestionInQueue,
    testVoice,
  };
}
