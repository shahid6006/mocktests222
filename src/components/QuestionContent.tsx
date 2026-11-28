import { CandidateProfile, Question } from '../types/exam';

interface QuestionContentProps {
  question: Question;
  fontSize: CandidateProfile['fontSize'];
  selectedOption: 0 | 1 | 2 | 3 | null;
  onSelectOption?: (idx: 0 | 1 | 2 | 3) => void;
  correctIndex?: 0 | 1 | 2 | 3;
  reviewMode?: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

const SIZE_CLASSES: Record<
  CandidateProfile['fontSize'],
  { stem: string; body: string; option: string }
> = {
  sm: { stem: 'text-[15px] leading-relaxed', body: 'text-sm leading-relaxed', option: 'text-sm' },
  md: { stem: 'text-base leading-relaxed', body: 'text-[15px] leading-relaxed', option: 'text-[15px]' },
  lg: { stem: 'text-lg leading-relaxed', body: 'text-base leading-relaxed', option: 'text-base' },
};

export function QuestionContent({
  question,
  fontSize,
  selectedOption,
  onSelectOption,
  correctIndex,
  reviewMode = false,
}: QuestionContentProps) {
  const sz = SIZE_CLASSES[fontSize];

  return (
    <div className="space-y-5">
      <p className={`font-medium text-slate-900 ${sz.stem}`}>{question.stem}</p>

      {question.statements && question.statements.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
          {question.statements.map((stmt, idx) => (
            <p key={idx} className={`text-slate-800 ${sz.body}`}>
              {stmt}
            </p>
          ))}
        </div>
      )}

      {question.matchData && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-3.5 w-1/2">{question.matchData.listITitle}</th>
                <th className="py-2.5 px-3.5 w-1/2 border-l border-slate-200">
                  {question.matchData.listIITitle}
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-slate-200 ${sz.body}`}>
              {question.matchData.pairs.map((pair) => (
                <tr key={pair.leftLabel} className="align-top">
                  <td className="py-2.5 px-3.5 text-slate-800">
                    <span className="font-mono-tabular font-semibold text-slate-900 mr-2">
                      {pair.leftLabel}.
                    </span>
                    {pair.leftText}
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-800 border-l border-slate-200">
                    <span className="font-mono-tabular font-semibold text-slate-900 mr-2">
                      {pair.rightLabel}.
                    </span>
                    {pair.rightText}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
        {question.options.map((opt, idx) => {
          const optionIdx = idx as 0 | 1 | 2 | 3;
          const isSelected = selectedOption === optionIdx;
          const isCorrect = reviewMode && correctIndex === optionIdx;
          const isWrongSelected = reviewMode && isSelected && correctIndex !== optionIdx;

          let containerCls =
            'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 text-slate-800';
          let badgeCls = 'border-slate-300 bg-slate-50 text-slate-700';
          let statusLabel: string | null = null;

          if (reviewMode) {
            if (isCorrect) {
              containerCls = 'border-emerald-600 bg-emerald-50/60 text-slate-900';
              badgeCls = 'border-emerald-600 bg-emerald-600 text-white';
              statusLabel = isSelected ? 'Your Correct Choice' : 'Correct Answer';
            } else if (isWrongSelected) {
              containerCls = 'border-rose-600 bg-rose-50/60 text-slate-900';
              badgeCls = 'border-rose-600 bg-rose-600 text-white';
              statusLabel = 'Your Incorrect Choice';
            } else {
              containerCls = 'border-slate-200 bg-white text-slate-600';
            }
          } else if (isSelected) {
            containerCls = 'border-blue-700 bg-blue-50/70 text-slate-900 ring-1 ring-blue-700';
            badgeCls = 'border-blue-700 bg-blue-700 text-white';
          }

          if (reviewMode) {
            return (
              <div
                key={optionIdx}
                className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 transition-colors ${containerCls}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`font-mono-tabular mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-semibold ${badgeCls}`}
                  >
                    {LETTERS[optionIdx]}
                  </span>
                  <span className={sz.option}>{opt}</span>
                </div>
                {statusLabel && (
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 mt-0.5 ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {statusLabel}
                  </span>
                )}
              </div>
            );
          }

          return (
            <button
              key={optionIdx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOption?.(optionIdx)}
              className={`w-full text-left flex items-start gap-3 rounded-lg border px-4 py-3 min-h-[48px] transition-colors cursor-pointer ${containerCls}`}
            >
              <span
                className={`font-mono-tabular mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-semibold transition-colors ${badgeCls}`}
              >
                {LETTERS[optionIdx]}
              </span>
              <span className={`pt-0.5 ${sz.option}`}>{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
