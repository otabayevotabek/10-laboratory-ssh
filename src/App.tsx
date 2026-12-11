import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { SessionHistory } from './components/SessionHistory';
import { TaskList } from './components/TaskList';
import { TimerPanel } from './components/TimerPanel';
import { SessionEntry, Task, TaskPriority, TimerDurations, TimerMode } from './types';
import {
  loadDurations,
  loadSessions,
  loadTasks,
  saveDurations,
  saveSessions,
  saveTasks,
} from './utils/storage';
import { formatSeconds, generateId, getModeLabel, playCompletionChime } from './utils/time';

const DEFAULT_PAGE_TITLE = 'Cadence — Focus Timer & Task Planner';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [sessions, setSessions] = useState<SessionEntry[]>(() => loadSessions());
  const [durations, setDurations] = useState<TimerDurations>(() => loadDurations());

  const [mode, setMode] = useState<TimerMode>(TimerMode.Focus);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => loadDurations()[TimerMode.Focus] * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    const initial = loadTasks();
    const firstActive = initial.find((t) => !t.completed);
    return firstActive ? firstActive.id : null;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const taskInputRef = useRef<HTMLInputElement>(null);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) ?? null,
    [tasks, activeTaskId]
  );

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveDurations(durations);
  }, [durations]);

  useEffect(() => {
    if (isRunning) {
      document.title = `${formatSeconds(secondsLeft)} · ${getModeLabel(mode)} — Cadence`;
    } else {
      document.title = DEFAULT_PAGE_TITLE;
    }
    return () => {
      document.title = DEFAULT_PAGE_TITLE;
    };
  }, [isRunning, secondsLeft, mode]);

  const recordSessionCompletion = useCallback(
    (completedMode: TimerMode, minutesLogged: number, autoAdvance: boolean) => {
      if (soundEnabled) {
        playCompletionChime();
      }

      const linkedTask = tasks.find((t) => t.id === activeTaskId) ?? null;

      const entry: SessionEntry = {
        id: generateId('session'),
        mode: completedMode,
        durationMinutes: Math.max(1, minutesLogged),
        taskId: linkedTask ? linkedTask.id : null,
        taskTitle: linkedTask ? linkedTask.title : 'General focus',
        completedAt: new Date().toISOString(),
      };

      setSessions((prev) => [entry, ...prev]);

      if (completedMode === TimerMode.Focus && linkedTask) {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === linkedTask.id
              ? { ...task, completedSessions: task.completedSessions + 1 }
              : task
          )
        );
      }

      setIsRunning(false);

      if (autoAdvance) {
        const nextMode =
          completedMode === TimerMode.Focus ? TimerMode.ShortBreak : TimerMode.Focus;
        setMode(nextMode);
        setSecondsLeft(durations[nextMode] * 60);
      } else {
        setSecondsLeft(durations[completedMode] * 60);
      }
    },
    [activeTaskId, durations, soundEnabled, tasks]
  );

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      recordSessionCompletion(mode, durations[mode], true);
    }
  }, [isRunning, secondsLeft, mode, durations, recordSessionCompletion]);

  const handleModeChange = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(durations[nextMode] * 60);
  };

  const handleToggleRun = () => {
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(durations[mode] * 60);
  };

  const handleCompleteEarly = () => {
    const totalSeconds = durations[mode] * 60;
    const elapsedSeconds = totalSeconds - secondsLeft;
    const loggedMinutes =
      elapsedSeconds >= 60 ? Math.round(elapsedSeconds / 60) : durations[mode];
    recordSessionCompletion(mode, loggedMinutes, false);
  };

  const handleUpdateDurations = (next: TimerDurations) => {
    setDurations(next);
    if (!isRunning) {
      setSecondsLeft(next[mode] * 60);
    }
  };

  const handleAddTask = (
    title: string,
    priority: TaskPriority,
    estimatedSessions: number
  ) => {
    const newTask: Task = {
      id: generateId('task'),
      title,
      priority,
      estimatedSessions,
      completedSessions: 0,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) {
          return task;
        }
        const nextCompleted = !task.completed;
        if (nextCompleted && activeTaskId === id) {
          setActiveTaskId(null);
        }
        return { ...task, completed: nextCompleted };
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const handleSelectActiveTask = (id: string) => {
    setActiveTaskId((prev) => (prev === id ? null : id));
  };

  const handleNewTaskClick = () => {
    taskInputRef.current?.focus();
    taskInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const focusMinutesToday = useMemo(() => {
    const todayKey = new Date().toDateString();
    return sessions
      .filter(
        (s) =>
          s.mode === TimerMode.Focus && new Date(s.completedAt).toDateString() === todayKey
      )
      .reduce((sum, s) => sum + s.durationMinutes, 0);
  }, [sessions]);

  const completedTasksCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onNewTaskClick={handleNewTaskClick} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 sm:py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
              Daily Focus Workspace
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Plan your tasks, run timed work blocks, and export your completed session log.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm tabular-nums">
            <div>
              <span className="block text-xs text-slate-500">Focus today</span>
              <span className="font-mono text-base font-semibold text-slate-950">
                {focusMinutesToday} min
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="block text-xs text-slate-500">Tasks done</span>
              <span className="font-mono text-base font-semibold text-slate-950">
                {completedTasksCount} / {tasks.length}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <TimerPanel
              mode={mode}
              secondsLeft={secondsLeft}
              isRunning={isRunning}
              durations={durations}
              activeTask={activeTask}
              soundEnabled={soundEnabled}
              onModeChange={handleModeChange}
              onToggleRun={handleToggleRun}
              onReset={handleReset}
              onCompleteEarly={handleCompleteEarly}
              onClearActiveTask={() => setActiveTaskId(null)}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onUpdateDurations={handleUpdateDurations}
            />
          </div>

          <div className="lg:col-span-7">
            <TaskList
              tasks={tasks}
              activeTaskId={activeTaskId}
              inputRef={taskInputRef}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onSelectActiveTask={handleSelectActiveTask}
            />
          </div>
        </div>

        <div className="mt-6">
          <SessionHistory sessions={sessions} onClearHistory={() => setSessions([])} />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>Cadence</span>
          <span>Tasks and session logs are stored locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}
