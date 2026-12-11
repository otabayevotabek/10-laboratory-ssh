import { Download, Trash2 } from 'lucide-react';
import { SessionEntry, TimerMode } from '../types';
import {
  exportSessionsToCsv,
  formatDateShort,
  formatTimestamp,
  getModeLabel,
} from '../utils/time';

interface SessionHistoryProps {
  sessions: SessionEntry[];
  onClearHistory: () => void;
}

export function SessionHistory({ sessions, onClearHistory }: SessionHistoryProps) {
  const focusSessions = sessions.filter((s) => s.mode === TimerMode.Focus);
  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="history-heading" className="font-display text-lg font-semibold text-slate-950">
            Session History
          </h2>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>
              {focusSessions.length} focus {focusSessions.length === 1 ? 'block' : 'blocks'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{totalFocusMinutes} min logged</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={sessions.length === 0}
            onClick={() => exportSessionsToCsv(sessions)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            disabled={sessions.length === 0}
            onClick={onClearHistory}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Log</span>
          </button>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="mt-6 border-t border-slate-100 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">No completed sessions yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Completed focus and break blocks appear here automatically with their duration and linked task.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto border-t border-slate-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pr-4">
                  Date
                </th>
                <th scope="col" className="py-3 pr-4">
                  Time
                </th>
                <th scope="col" className="py-3 pr-4">
                  Mode
                </th>
                <th scope="col" className="py-3 pr-4">
                  Linked Task
                </th>
                <th scope="col" className="py-3 text-right">
                  Duration
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.map((entry) => (
                <tr key={entry.id} className="h-11 hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 pr-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {formatDateShort(entry.completedAt)}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                    {formatTimestamp(entry.completedAt)}
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-medium ${
                        entry.mode === TimerMode.Focus ? 'text-blue-700' : 'text-emerald-700'
                      }`}
                    >
                      {getModeLabel(entry.mode)}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-slate-800 max-w-md truncate">
                    {entry.taskTitle}
                  </td>
                  <td className="py-2.5 text-right font-mono text-xs font-medium text-slate-900 whitespace-nowrap tabular-nums">
                    {entry.durationMinutes} min
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
