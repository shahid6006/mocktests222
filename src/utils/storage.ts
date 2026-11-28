import {
  CompletedAttempt,
  InProgressExam,
  PersistedAppState,
  VaultEntry,
} from '../types/exam';
import { idbGet, idbSet } from './offlinePersistence';

const STORAGE_KEY = 'jkssb_constable_cbt_v1';
const IDB_APP_STATE_KEY = 'app_state_v1';

export const DEFAULT_STATE: PersistedAppState = {
  version: 1,
  profile: {
    name: 'Aarav Sharma',
    rollNumber: 'JKP-2026-0418',
    category: 'OM',
    fontSize: 'md',
  },
  attempts: [],
  vault: {},
  inProgress: null,
};

function sanitizeLoadedState(parsed: Partial<PersistedAppState> | null | undefined): PersistedAppState {
  if (!parsed || parsed.version !== 1) return DEFAULT_STATE;
  return {
    version: 1,
    profile: {
      ...DEFAULT_STATE.profile,
      ...(parsed.profile ?? {}),
    },
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    vault: parsed.vault && typeof parsed.vault === 'object' ? parsed.vault : {},
    inProgress: parsed.inProgress ?? null,
  };
}

export function loadAppState(): PersistedAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return sanitizeLoadedState(parsed);
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: PersistedAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
  void idbSet(IDB_APP_STATE_KEY, state);
}

export async function recoverAppStateFromIndexedDB(): Promise<PersistedAppState | null> {
  const stored = await idbGet<Partial<PersistedAppState>>(IDB_APP_STATE_KEY);
  if (!stored || stored.version !== 1) return null;
  const clean = sanitizeLoadedState(stored);
  const hasData =
    clean.attempts.length > 0 ||
    Object.keys(clean.vault).length > 0 ||
    clean.inProgress !== null;
  return hasData ? clean : null;
}

export function recordAttemptIntoVault(
  currentVault: Record<string, VaultEntry>,
  attempt: CompletedAttempt
): Record<string, VaultEntry> {
  const next = { ...currentVault };
  const now = Date.now();
  for (const rec of attempt.records) {
    if (rec.isAttempted && !rec.isCorrect) {
      const existing = next[rec.questionId];
      if (existing) {
        next[rec.questionId] = {
          ...existing,
          reason: existing.reason === 'bookmark' ? 'both' : existing.reason,
          wrongCount: existing.wrongCount + 1,
          mastered: false,
          lastReviewedAt: now,
        };
      } else {
        next[rec.questionId] = {
          questionId: rec.questionId,
          addedAt: now,
          reason: 'wrong',
          wrongCount: 1,
          mastered: false,
        };
      }
    } else if (attempt.mode === 'vault_retry' && rec.isCorrect) {
      const existing = next[rec.questionId];
      if (existing) {
        next[rec.questionId] = {
          ...existing,
          mastered: true,
          lastReviewedAt: now,
        };
      }
    }
  }
  return next;
}

export function toggleBookmarkInVault(
  currentVault: Record<string, VaultEntry>,
  questionId: string
): Record<string, VaultEntry> {
  const next = { ...currentVault };
  const existing = next[questionId];
  const now = Date.now();

  if (!existing) {
    next[questionId] = {
      questionId,
      addedAt: now,
      reason: 'bookmark',
      wrongCount: 0,
      mastered: false,
    };
  } else if (existing.reason === 'bookmark') {
    delete next[questionId];
  } else if (existing.reason === 'both') {
    next[questionId] = {
      ...existing,
      reason: 'wrong',
    };
  } else {
    next[questionId] = {
      ...existing,
      reason: 'both',
    };
  }
  return next;
}

export function exportStateAsJson(state: PersistedAppState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'JKSSB-Constable-CBT',
      data: state,
    },
    null,
    2
  );
}

export function parseImportedBackup(rawJson: string): PersistedAppState | null {
  try {
    const parsed = JSON.parse(rawJson);
    const candidate = parsed?.data ?? parsed;
    if (
      !candidate ||
      candidate.version !== 1 ||
      !Array.isArray(candidate.attempts) ||
      typeof candidate.vault !== 'object'
    ) {
      return null;
    }
    return {
      version: 1,
      profile: {
        ...DEFAULT_STATE.profile,
        ...(candidate.profile ?? {}),
      },
      attempts: candidate.attempts as CompletedAttempt[],
      vault: candidate.vault as Record<string, VaultEntry>,
      inProgress: (candidate.inProgress as InProgressExam | null) ?? null,
    };
  } catch {
    return null;
  }
}
