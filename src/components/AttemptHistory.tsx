import { useRef, useState } from 'react';
import { Download, Eye, Trash2, Upload } from 'lucide-react';
import { CompletedAttempt, PersistedAppState } from '../types/exam';
import { formatDuration } from '../utils/analytics';
import { exportStateAsJson, parseImportedBackup } from '../utils/storage';

interface AttemptHistoryProps {
  state: PersistedAppState;
  onViewAttempt: (attempt: CompletedAttempt) => void;
  onImportState: (imported: PersistedAppState) => void;
  onResetAll: () => void;
}

export function AttemptHistory({
  state,
  onViewAttempt,
  onImportState,
  onResetAll,
}: AttemptHistoryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const sortedAttempts = [...state.attempts].sort((a, b) => b.completedAt - a.completedAt);

  const handleExport = () => {
    const json = exportStateAsJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jkssb-cbt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedBackup(text);
      if (!parsed) {
        setStatusMsg('Invalid backup file format.');
      } else {
        onImportState(parsed);
        setStatusMsg(
          `Restored ${parsed.attempts.length} attempts and ${Object.keys(parsed.vault).length} vault entries.`
        );
      }
    } catch {
      setStatusMsg('Could not read the selected backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Attempt History & Offline Backup
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All exam scores, pacing logs, and vault records persist locally in your browser. Export
            a JSON backup anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Restore Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Data
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700">
          {statusMsg}
        </div>
      )}

      {sortedAttempts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">No submitted exams yet</p>
          <p className="text-xs text-slate-500">
            Complete a mock test or custom drill to view your score trajectory and detailed solution
            reports here.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-semibold">Exam Title</th>
                <th className="py-3 px-3 font-semibold">Mode / Tier</th>
                <th className="py-3 px-3 font-semibold">Completed</th>
                <th className="py-3 px-3 font-semibold text-right">Net Score</th>
                <th className="py-3 px-3 font-semibold text-right">Accuracy</th>
                <th className="py-3 px-3 font-semibold text-right">Time Used</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sortedAttempts.map((att) => (
                <tr key={att.attemptId} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">{att.title}</td>
                  <td className="py-3 px-3 text-slate-600 font-mono-tabular">
                    {att.mode.replace('_', ' ')} · {att.difficulty.toUpperCase()}
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-mono-tabular">
                    {new Date(att.completedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular font-bold text-slate-900">
                    {att.netScore.toFixed(2)} / {att.totalQuestions}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                    {att.accuracyPercent}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-slate-600">
                    {formatDuration(att.timeUsedSeconds)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onViewAttempt(att)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-base font-bold text-slate-900">
              Clear All Local Progress?
            </h2>
            <p className="text-xs text-slate-600">
              This will permanently erase all saved attempts, revision vault items, and any active
              in-progress session on this device.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setStatusMsg('Local progress reset to defaults.');
                }}
                className="rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
              >
                Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
