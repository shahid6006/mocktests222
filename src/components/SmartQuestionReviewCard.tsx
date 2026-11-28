import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Clock,
  HelpCircle,
  ListChecks,
  MinusCircle,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CandidateProfile,
  PacingTag,
  Question,
  SECTION_META,
} from '../types/exam';
import {
  AudioSectionId,
  VoicePlayMode,
} from '../types/voice';
import { VoicePlaybackState } from '../hooks/useVoiceTutor';
import { buildStructuredExplanation } from '../utils/explanationParser';
import { QuestionContent } from './QuestionContent';

interface SmartQuestionReviewCardProps {
  question: Question;
  questionNumber: number;
  selectedOption: 0 | 1 | 2 | 3 | null;
  timeSpentSeconds?: number;
  pacingTag?: PacingTag;
  profile: CandidateProfile;
  isBookmarked: boolean;
  onToggleBookmark: (questionId: string) => void;
  studyNote: string;
  onSaveNote: (questionId: string, note: string) => void;
  speechSupported: boolean;
  playback: VoicePlaybackState;
  onPlayMode: (
    question: Question,
    questionNumber: number,
    selectedOption: 0 | 1 | 2 | 3 | null,
    mode: VoicePlayMode,
    singleOptionIndex?: 0 | 1 | 2 | 3
  ) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReplay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  domId?: string;
}

export function SmartQuestionReviewCard({
  question,
  questionNumber,
  selectedOption,
  timeSpentSeconds,
  pacingTag,
  profile,
  isBookmarked,
  onToggleBookmark,
  studyNote,
  onSaveNote,
  speechSupported,
  playback,
  onPlayMode,
  onPause,
  onResume,
  onStop,
  onReplay,
  onNext,
  onPrevious,
  domId,
}: SmartQuestionReviewCardProps) {
  const [noteOpen, setNoteOpen] = useState(Boolean(studyNote));
  const [draftNote, setDraftNote] = useState(studyNote);

  const parsed = useMemo(
    () => buildStructuredExplanation(question, selectedOption),
    [question, selectedOption]
  );

  const isActiveQuestion =
    playback.status !== 'idle' && playback.activeQuestionId === question.id;
  const activeSection: AudioSectionId | null = isActiveQuestion
    ? playback.activeSectionId
    : null;

  const isCorrect = parsed.outcome === 'correct';
  const isWrong = parsed.outcome === 'wrong';

  const currentQueueItem = playback.queue[playback.queueIndex];
  const totalSections = currentQueueItem?.sections.length ?? 0;

  return (
    <article
      id={domId}
      className={`rounded-xl border bg-white p-5 sm:p-6 space-y-5 transition-colors ${
        isActiveQuestion
          ? 'border-blue-600 ring-1 ring-blue-600/30'
          : 'border-slate-200'
      }`}
    >
      {/* Card Metadata & Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-mono-tabular text-sm font-bold text-slate-900">
            Q{questionNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>{SECTION_META[question.section].shortLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{question.subTopic}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{question.id}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {typeof timeSpentSeconds === 'number' && pacingTag && (
            <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-600">
              <Clock className="h-3.5 w-3.5" />
              {timeSpentSeconds}s · {pacingTag}
            </span>
          )}

          {isCorrect ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Correct (+1.00)
            </span>
          ) : isWrong ? (
            <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
              <XCircle className="h-3.5 w-3.5" />
              Incorrect (−0.25)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
              <MinusCircle className="h-3.5 w-3.5" />
              Unattempted (0.00)
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              setNoteOpen((prev) => !prev);
              setDraftNote(studyNote);
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              studyNote
                ? 'border-blue-300 bg-blue-50 text-blue-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <NotebookPen className="h-3.5 w-3.5" />
            {studyNote ? 'Note Saved' : 'Add Note'}
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(question.id)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              isBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
      </div>

      {/* Question Stem & Options */}
      <div
        className={`rounded-lg transition-colors ${
          activeSection === 'question' ? 'bg-blue-50/50 p-3 -m-3 border border-blue-200' : ''
        }`}
      >
        <QuestionContent
          question={question}
          fontSize={profile.fontSize}
          selectedOption={selectedOption}
          correctIndex={question.correctIndex}
          reviewMode
        />
      </div>

      {/* Voice Tutor Control Bar */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Volume2 className="h-4 w-4 text-blue-700" />
            <span>Offline Voice Tutor</span>
            {isActiveQuestion && (
              <span className="font-mono-tabular text-[11px] font-semibold text-blue-700">
                · {playback.status === 'paused' ? 'Paused' : 'Speaking'} (
                {playback.sectionIndex + 1}/{totalSections}: {playback.activeSectionLabel})
              </span>
            )}
          </div>

          {!speechSupported && (
            <span className="text-[11px] text-amber-700 font-medium">
              Browser SpeechSynthesis unavailable — text review active
            </span>
          )}
        </div>

        {/* Per-Question Voice Mode Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'explain_answer')
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            Explain Answer
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'explain_all_options')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <ListChecks className="h-3.5 w-3.5" />
            Explain All Options
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'explain_mistake')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Explain My Mistake
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'read_question')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Read Question
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'correct_only')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Correct Only
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={() =>
              onPlayMode(question, questionNumber, selectedOption, 'wrong_options_only')
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Incorrect Options Only
          </button>
        </div>

        {/* Active Playback Queue Controls */}
        {isActiveQuestion && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
            {playback.status === 'playing' ? (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                Resume
              </button>
            )}

            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5" />
              Stop
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>

            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <SkipBack className="h-3.5 w-3.5" />
              Previous
            </button>

            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              Next
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Multi-Section Smart Answer Review */}
      {!parsed.hasExplanation ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 flex items-center gap-2.5 text-xs font-semibold text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>Explanation not available for this question in the local bank.</span>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Selected vs Correct Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              className={`rounded-lg border p-3.5 transition-colors ${
                activeSection === 'selected'
                  ? 'border-blue-600 bg-blue-50/70'
                  : isCorrect
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : isWrong
                      ? 'border-rose-200 bg-rose-50/50'
                      : 'border-slate-200 bg-slate-50'
              }`}
            >
              <p className="font-semibold text-slate-600 mb-1">
                Your Selected Answer{activeSection === 'selected' ? ' · Speaking' : ''}
              </p>
              <p className="text-sm font-medium text-slate-900">
                {parsed.selectedOptionLetter
                  ? `Option ${parsed.selectedOptionLetter}: ${parsed.selectedOptionText}`
                  : 'Not attempted (0.00 marks)'}
              </p>
            </div>

            <div
              className={`rounded-lg border p-3.5 transition-colors ${
                activeSection === 'correct'
                  ? 'border-blue-600 bg-blue-50/70'
                  : 'border-emerald-200 bg-emerald-50/50'
              }`}
            >
              <p className="font-semibold text-emerald-800 mb-1">
                Verified Correct Answer{activeSection === 'correct' ? ' · Speaking' : ''}
              </p>
              <p className="text-sm font-medium text-slate-900">
                Option {parsed.correctOptionLetter}: {parsed.correctOptionText}
              </p>
            </div>
          </div>

          {/* Why Correct Answer is Correct */}
          <div
            className={`rounded-lg border p-4 text-sm leading-relaxed transition-colors ${
              activeSection === 'why_correct'
                ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <p className="text-xs font-semibold text-slate-700 mb-1">
              Why the Correct Answer is Correct
              {activeSection === 'why_correct' ? ' · Speaking' : ''}
            </p>
            <p>{parsed.whyCorrect}</p>
          </div>

          {/* Why User's Selected Answer Was Wrong (if applicable) */}
          {parsed.outcome === 'wrong' && parsed.whySelectedWrong && (
            <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-4 text-sm text-slate-800 leading-relaxed">
              <p className="text-xs font-semibold text-rose-800 mb-1">
                Why Your Selected Option ({parsed.selectedOptionLetter}) Was Incorrect
              </p>
              <p>{parsed.whySelectedWrong}</p>
            </div>
          )}

          {/* Individual Explanations for Every Option A, B, C, D */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Option-by-Option Breakdown (Options A–D)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {parsed.optionsBreakdown.map((opt) => {
                const secId = `option_${opt.optionIndex}` as AudioSectionId;
                const isSpeakingOpt = activeSection === secId;
                return (
                  <div
                    key={opt.optionIndex}
                    className={`rounded-lg border p-3.5 space-y-1.5 transition-colors ${
                      isSpeakingOpt
                        ? 'border-blue-600 bg-blue-50/70'
                        : opt.isCorrect
                          ? 'border-emerald-200 bg-emerald-50/35'
                          : opt.isSelected
                            ? 'border-rose-200 bg-rose-50/35'
                            : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-900">
                        <span className="font-mono-tabular mr-1.5">Option {opt.letter}</span>
                        <span
                          className={
                            opt.isCorrect
                              ? 'text-emerald-700'
                              : opt.isSelected
                                ? 'text-rose-700'
                                : 'text-slate-500'
                          }
                        >
                          · {opt.statusTag}
                          {isSpeakingOpt ? ' · Speaking' : ''}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() =>
                          onPlayMode(
                            question,
                            questionNumber,
                            selectedOption,
                            'single_option',
                            opt.optionIndex
                          )
                        }
                        title={`Listen to Option ${opt.letter}`}
                        aria-label={`Listen to Option ${opt.letter}`}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Volume2 className="h-3 w-3" />
                        Listen
                      </button>
                    </div>
                    <p className="text-xs font-medium text-slate-900">{opt.text}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{opt.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Concept Recap */}
          <div
            className={`rounded-lg border p-3.5 text-xs leading-relaxed transition-colors ${
              activeSection === 'recap'
                ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <span className="font-semibold text-slate-900">
              Quick Concept Recap{activeSection === 'recap' ? ' · Speaking' : ''}:{' '}
            </span>
            <span>{parsed.quickRecap}</span>
          </div>
        </div>
      )}

      {/* Personal Local Learning Note */}
      {noteOpen && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`note-${question.id}`}
              className="text-xs font-semibold text-slate-800"
            >
              Personal Revision Note (Saved Locally)
            </label>
            {studyNote && (
              <button
                type="button"
                onClick={() => {
                  setDraftNote('');
                  onSaveNote(question.id, '');
                }}
                className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Clear Note
              </button>
            )}
          </div>
          <textarea
            id={`note-${question.id}`}
            rows={2}
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder="Write a mnemonic, date, or formula reminder for offline revision..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNoteOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveNote(question.id, draftNote);
                if (!draftNote.trim()) setNoteOpen(false);
              }}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Save Note
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
