import { useState } from 'react';
import { Check, Pause, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { Task, TimerDurations, TimerMode } from '../types';
import { formatSeconds, getModeLabel } from '../utils/time';

interface TimerPanelProps {
  mode: TimerMode;
  secondsLeft: number;
  isRunning: boolean;
  durations: TimerDurations;
  activeTask: Task | null;
  soundEnabled: boolean;
  onModeChange: (mode: TimerMode) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onCompleteEarly: () => void;
  onClearActiveTask: () => void;
  onToggleSound: () => void;
  onUpdateDurations: (next: TimerDurations) => void;
}

const MODE_OPTIONS: TimerMode[] = [
  TimerMode.Focus,
  TimerMode.ShortBreak,
  TimerMode.LongBreak,
];

export function TimerPanel({
  mode,
  secondsLeft,
  isRunning,
  durations,
  activeTask,
  soundEnabled,
  onModeChange,
  onToggleRun,
  onReset,
  onCompleteEarly,
  onClearActiveTask,
  onToggleSound,
  onUpdateDurations,
}: TimerPanelProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [draftDurations, setDraftDurations] = useState<TimerDurations>(durations);

  const totalSeconds = durations[mode] * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progressPct = totalSeconds > 0 ? Math.min(100, (elapsedSeconds / totalSeconds) * 100) : 0;

  const handleOpenSettings = () => {
    setDraftDurations(durations);
    setShowSettings((prev) => !prev);
  };

  const handleSaveDurations = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitized: TimerDurations = {
      [TimerMode.Focus]: Math.min(120, Math.max(1, Math.round(draftDurations[TimerMode.Focus]))),
      [TimerMode.ShortBreak]: Math.min(
        60,
        Math.max(1, Math.round(draftDurations[TimerMode.ShortBreak]))
      ),
      [TimerMode.LongBreak]: Math.min(
        90,
        Math.max(1, Math.round(draftDurations[TimerMode.LongBreak]))
      ),
    };
    onUpdateDurations(sanitized);
    setShowSettings(false);
  };

  return (
    <section
      id="focus"
      aria-labelledby="focus-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="focus-heading" className="font-display text-lg font-semibold text-slate-950">
          Focus Timer
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleOpenSettings}
            aria-expanded={showSettings}
            className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Durations</span>
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Timer mode"
        className="mt-6 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
      >
        {MODE_OPTIONS.map((option) => {
          const isActive = mode === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onModeChange(option)}
              className={`min-h-[40px] rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {getModeLabel(option)}
            </button>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <div
          aria-live="off"
          className="font-mono text-6xl sm:text-7xl font-semibold tracking-tight text-slate-950 tabular-nums"
        >
          {formatSeconds(secondsLeft)}
        </div>

        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-5 flex min-h-[24px] items-center justify-center gap-2 text-sm text-slate-600">
          {activeTask ? (
            <>
              <span className="truncate max-w-xs font-medium text-slate-800">
                {activeTask.title}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <button
                type="button"
                onClick={onClearActiveTask}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Unlink
              </button>
            </>
          ) : (
            <span className="text-slate-500">
              Select a task from the planner to link this session
            </span>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onToggleRun}
          className="inline-flex min-h-[44px] min-w-[132px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Start</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={onCompleteEarly}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <Check className="h-4 w-4" />
          <span>Log Complete</span>
        </button>
      </div>

      {showSettings && (
        <form
          onSubmit={handleSaveDurations}
          className="mt-6 border-t border-slate-200 pt-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="block text-xs font-medium text-slate-600">Focus (min)</span>
              <input
                type="number"
                min={1}
                max={120}
                value={draftDurations[TimerMode.Focus]}
                onChange={(e) =>
                  setDraftDurations((prev) => ({
                    ...prev,
                    [TimerMode.Focus]: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600">Short Break (min)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={draftDurations[TimerMode.ShortBreak]}
                onChange={(e) =>
                  setDraftDurations((prev) => ({
                    ...prev,
                    [TimerMode.ShortBreak]: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600">Long Break (min)</span>
              <input
                type="number"
                min={1}
                max={90}
                value={draftDurations[TimerMode.LongBreak]}
                onChange={(e) =>
                  setDraftDurations((prev) => ({
                    ...prev,
                    [TimerMode.LongBreak]: Number(e.target.value),
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="min-h-[40px] rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Durations
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
