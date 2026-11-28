import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AttemptHistory } from './components/AttemptHistory';
import { AttemptReport } from './components/AttemptReport';
import { CustomDrillBuilder } from './components/CustomDrillBuilder';
import { ExamArena } from './components/ExamArena';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PortalDashboard } from './components/PortalDashboard';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RevisionVault } from './components/RevisionVault';
import {
  buildCustomDrillQuestionIds,
  getQuestionsByIds,
  getQuestionsForMockTest,
} from './data';
import { useOfflinePWA } from './hooks/usePWAInstall';
import {
  CandidateProfile,
  CompletedAttempt,
  DifficultyLevel,
  ExamConfig,
  InProgressExam,
  PersistedAppState,
  QuestionType,
  SectionId,
} from './types/exam';
import { evaluateExamAttempt } from './utils/analytics';
import {
  DEFAULT_STATE,
  loadAppState,
  recordAttemptIntoVault,
  recoverAppStateFromIndexedDB,
  saveAppState,
  toggleBookmarkInVault,
} from './utils/storage';

type AppTab = 'dashboard' | 'custom_drill' | 'vault' | 'history';
type ActiveScreen =
  | { type: 'tab'; tab: AppTab }
  | { type: 'exam'; exam: InProgressExam }
  | { type: 'report'; attempt: CompletedAttempt };

export default function App() {
  const [appState, setAppState] = useState<PersistedAppState>(() => loadAppState());
  const [screen, setScreen] = useState<ActiveScreen>({ type: 'tab', tab: 'dashboard' });
  const skipRecoveryRef = useRef(false);

  const {
    offlineReady,
    setOfflineReady,
    needRefresh,
    swRegistered,
    storageInfo,
    refreshDiagnostics,
    applyUpdate,
  } = useOfflinePWA();

  // Recover seamlessly from IndexedDB if localStorage was empty on boot
  useEffect(() => {
    let active = true;
    const isInitialEmpty =
      appState.attempts.length === 0 &&
      Object.keys(appState.vault).length === 0 &&
      appState.inProgress === null;

    if (!isInitialEmpty || skipRecoveryRef.current) return;

    void recoverAppStateFromIndexedDB().then((recovered) => {
      if (!active || !recovered || skipRecoveryRef.current) return;
      setAppState((prev) => {
        if (prev.attempts.length > 0 || Object.keys(prev.vault).length > 0 || prev.inProgress) {
          return prev;
        }
        return recovered;
      });
    });

    return () => {
      active = false;
    };
  }, [appState.attempts.length, appState.inProgress, appState.vault]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const attemptedQuestionIds = useMemo(() => {
    const ids = new Set<string>();
    for (const att of appState.attempts) {
      for (const rec of att.records) {
        if (rec.isAttempted) ids.add(rec.questionId);
      }
    }
    return ids;
  }, [appState.attempts]);

  const startExamSession = useCallback((config: ExamConfig) => {
    const exam: InProgressExam = {
      config,
      startedAt: Date.now(),
      remainingSeconds: config.durationSeconds,
      currentIndex: 0,
      states: {},
    };
    setAppState((prev) => ({ ...prev, inProgress: exam }));
    setScreen({ type: 'exam', exam });
  }, []);

  const handleStartMockTest = useCallback(
    (difficulty: DifficultyLevel, testIndex: number) => {
      const questions = getQuestionsForMockTest(difficulty, testIndex);
      const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      startExamSession({
        mode: 'full_mock',
        testId: `${difficulty}-${testIndex}`,
        title: `JKSSB Constable ${label} Mock #${testIndex}`,
        difficulty,
        durationSeconds: 120 * 60,
        questionIds: questions.map((q) => q.id),
      });
    },
    [startExamSession]
  );

  const handleLaunchCustomDrill = useCallback(
    (params: {
      difficulty: DifficultyLevel | 'mixed';
      sections: SectionId[];
      questionTypes: QuestionType[];
      count: number;
      durationMinutes: number;
      preferFresh: boolean;
    }) => {
      const questionIds = buildCustomDrillQuestionIds({
        difficulty: params.difficulty,
        sections: params.sections,
        questionTypes: params.questionTypes,
        count: params.count,
        excludeIds: params.preferFresh ? attemptedQuestionIds : undefined,
      });
      if (questionIds.length === 0) return;

      const diffLabel =
        params.difficulty === 'mixed'
          ? 'Mixed'
          : params.difficulty.charAt(0).toUpperCase() + params.difficulty.slice(1);

      startExamSession({
        mode: 'custom_drill',
        testId: `custom-${Date.now()}`,
        title: `Custom ${diffLabel} Drill (${questionIds.length} Qs)`,
        difficulty: params.difficulty,
        durationSeconds: params.durationMinutes * 60,
        questionIds,
      });
    },
    [attemptedQuestionIds, startExamSession]
  );

  const handlePracticeVault = useCallback(
    (questionIds: string[]) => {
      if (questionIds.length === 0) return;
      startExamSession({
        mode: 'vault_retry',
        testId: `vault-${Date.now()}`,
        title: `Revision Vault Drill (${questionIds.length} Qs)`,
        difficulty: 'mixed',
        durationSeconds: Math.max(10 * 60, questionIds.length * 60),
        questionIds,
      });
    },
    [startExamSession]
  );

  const handleUpdateProfile = useCallback((profile: CandidateProfile) => {
    setAppState((prev) => ({ ...prev, profile }));
  }, []);

  const handleChangeFontSize = useCallback((fontSize: CandidateProfile['fontSize']) => {
    setAppState((prev) => ({
      ...prev,
      profile: { ...prev.profile, fontSize },
    }));
  }, []);

  const handleToggleBookmark = useCallback((questionId: string) => {
    setAppState((prev) => ({
      ...prev,
      vault: toggleBookmarkInVault(prev.vault, questionId),
    }));
  }, []);

  const handleToggleMastered = useCallback((questionId: string) => {
    setAppState((prev) => {
      const existing = prev.vault[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        vault: {
          ...prev.vault,
          [questionId]: {
            ...existing,
            mastered: !existing.mastered,
            lastReviewedAt: Date.now(),
          },
        },
      };
    });
  }, []);

  const handleRemoveFromVault = useCallback((questionId: string) => {
    setAppState((prev) => {
      const next = { ...prev.vault };
      delete next[questionId];
      return { ...prev, vault: next };
    });
  }, []);

  const handleSyncExamProgress = useCallback((updated: InProgressExam) => {
    setAppState((prev) => {
      if (!prev.inProgress) return prev;
      return { ...prev, inProgress: updated };
    });
  }, []);

  const handlePauseAndExit = useCallback((updated: InProgressExam) => {
    setAppState((prev) => ({ ...prev, inProgress: updated }));
    setScreen({ type: 'tab', tab: 'dashboard' });
  }, []);

  const handleSubmitExam = useCallback((finalExam: InProgressExam) => {
    const orderedQuestions = getQuestionsByIds(finalExam.config.questionIds);
    const attempt = evaluateExamAttempt(
      `att-${Date.now()}`,
      finalExam.config.testId,
      finalExam.config.title,
      finalExam.config.mode,
      finalExam.config.difficulty,
      finalExam.config.durationSeconds,
      finalExam.remainingSeconds,
      orderedQuestions,
      finalExam.states
    );

    setAppState((prev) => ({
      ...prev,
      inProgress: null,
      attempts: [...prev.attempts, attempt],
      vault: recordAttemptIntoVault(prev.vault, attempt),
    }));
    setScreen({ type: 'report', attempt });
  }, []);

  const handleRetryFromReport = useCallback(
    (attempt: CompletedAttempt) => {
      if (attempt.mode === 'full_mock') {
        const [diff, idxStr] = attempt.testId.split('-');
        const idx = Number(idxStr);
        if (
          (diff === 'easy' || diff === 'medium' || diff === 'hard') &&
          idx >= 1 &&
          idx <= 10
        ) {
          handleStartMockTest(diff, idx);
          return;
        }
      }
      startExamSession({
        mode: attempt.mode,
        testId: `${attempt.mode}-${Date.now()}`,
        title: attempt.title,
        difficulty: attempt.difficulty,
        durationSeconds: attempt.durationSeconds,
        questionIds: attempt.records.map((r) => r.questionId),
      });
    },
    [handleStartMockTest, startExamSession]
  );

  // Full-screen CBT Exam Arena mode
  if (screen.type === 'exam') {
    const questions = getQuestionsByIds(screen.exam.config.questionIds);
    return (
      <>
        <ExamArena
          exam={screen.exam}
          questions={questions}
          profile={appState.profile}
          vault={appState.vault}
          onChangeFontSize={handleChangeFontSize}
          onToggleBookmark={handleToggleBookmark}
          onSyncExamProgress={handleSyncExamProgress}
          onPauseAndExit={handlePauseAndExit}
          onSubmitExam={handleSubmitExam}
        />
        <OfflineStatusBanner
          offlineReady={offlineReady}
          needRefresh={needRefresh}
          onDismissOfflineReady={() => setOfflineReady(false)}
          onApplyUpdate={() => void applyUpdate()}
        />
      </>
    );
  }

  const activeTab: AppTab = screen.type === 'tab' ? screen.tab : 'dashboard';
  const vaultCount = Object.keys(appState.vault).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Wordmark */}
          <button
            type="button"
            onClick={() => setScreen({ type: 'tab', tab: 'dashboard' })}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            JKSSB Constable CBT
          </button>

          {/* Zone 2: Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'dashboard', label: 'Mock Tests' },
                { id: 'custom_drill', label: 'Custom Drill' },
                { id: 'vault', label: 'Revision Vault' },
                { id: 'history', label: 'History' },
              ] as const
            ).map((item) => {
              const isCurrent = screen.type === 'tab' && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen({ type: 'tab', tab: item.id })}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isCurrent
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install PWA + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            {appState.inProgress ? (
              <button
                type="button"
                onClick={() =>
                  appState.inProgress && setScreen({ type: 'exam', exam: appState.inProgress })
                }
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Resume Test
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStartMockTest('medium', 1)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Mock 1
              </button>
            )}
          </div>
        </div>

        {/* Mobile Secondary Nav Row */}
        <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2">
          {(
            [
              { id: 'dashboard', label: 'Mock Tests' },
              { id: 'custom_drill', label: 'Custom Drill' },
              { id: 'vault', label: 'Revision Vault' },
              { id: 'history', label: 'History' },
            ] as const
          ).map((item) => {
            const isCurrent = screen.type === 'tab' && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen({ type: 'tab', tab: item.id })}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurrent ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8">
        {screen.type === 'report' ? (
          <AttemptReport
            attempt={screen.attempt}
            profile={appState.profile}
            vault={appState.vault}
            onToggleBookmark={handleToggleBookmark}
            onBack={() => setScreen({ type: 'tab', tab: 'dashboard' })}
            onRetrySamePaper={() => handleRetryFromReport(screen.attempt)}
          />
        ) : activeTab === 'dashboard' ? (
          <PortalDashboard
            profile={appState.profile}
            attempts={appState.attempts}
            vaultCount={vaultCount}
            inProgress={appState.inProgress}
            onUpdateProfile={handleUpdateProfile}
            onStartMockTest={handleStartMockTest}
            onResumeInProgress={() =>
              appState.inProgress && setScreen({ type: 'exam', exam: appState.inProgress })
            }
            onDiscardInProgress={() => setAppState((prev) => ({ ...prev, inProgress: null }))}
            onViewAttemptReport={(attempt) => setScreen({ type: 'report', attempt })}
            onOpenCustomDrill={() => setScreen({ type: 'tab', tab: 'custom_drill' })}
          />
        ) : activeTab === 'custom_drill' ? (
          <CustomDrillBuilder
            attemptedQuestionIds={attemptedQuestionIds}
            onLaunchCustomDrill={handleLaunchCustomDrill}
          />
        ) : activeTab === 'vault' ? (
          <RevisionVault
            vault={appState.vault}
            profile={appState.profile}
            onToggleMastered={handleToggleMastered}
            onToggleBookmark={handleToggleBookmark}
            onRemoveFromVault={handleRemoveFromVault}
            onPracticeVault={handlePracticeVault}
          />
        ) : (
          <AttemptHistory
            state={appState}
            onViewAttempt={(attempt) => setScreen({ type: 'report', attempt })}
            onImportState={(imported) => setAppState(imported)}
            onResetAll={() => {
              skipRecoveryRef.current = true;
              setAppState(DEFAULT_STATE);
            }}
            swRegistered={swRegistered}
            storageInfo={storageInfo}
            onRefreshDiagnostics={() => void refreshDiagnostics()}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 sm:px-8 py-5">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>JKSSB Police Constable CBT Mock Portal · 3,750 Offline MCQs</span>
          <span>+1.00 Correct · −0.25 Negative Marking · Offline PWA &amp; Local Persistence</span>
        </div>
      </footer>

      <OfflineStatusBanner
        offlineReady={offlineReady}
        needRefresh={needRefresh}
        onDismissOfflineReady={() => setOfflineReady(false)}
        onApplyUpdate={() => void applyUpdate()}
      />
    </div>
  );
}
