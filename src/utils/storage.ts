import { SessionEntry, Task, TaskPriority, TimerDurations, TimerMode } from '../types';

const TASKS_STORAGE_KEY = 'cadence_tasks_v1';
const SESSIONS_STORAGE_KEY = 'cadence_sessions_v1';
const DURATIONS_STORAGE_KEY = 'cadence_durations_v1';

export const DEFAULT_DURATIONS: TimerDurations = {
  [TimerMode.Focus]: 25,
  [TimerMode.ShortBreak]: 5,
  [TimerMode.LongBreak]: 15,
};

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task_initial_1',
    title: 'Initialize Git repository and review commit structure',
    priority: TaskPriority.High,
    estimatedSessions: 2,
    completedSessions: 1,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task_initial_2',
    title: 'Draft README setup steps and build scripts',
    priority: TaskPriority.Normal,
    estimatedSessions: 1,
    completedSessions: 0,
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task_initial_3',
    title: 'Verify responsive layout and keyboard focus states',
    priority: TaskPriority.Low,
    estimatedSessions: 2,
    completedSessions: 0,
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      return INITIAL_TASKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSessions(): SessionEntry[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: SessionEntry[]): void {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDurations(): TimerDurations {
  try {
    const raw = localStorage.getItem(DURATIONS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_DURATIONS;
    }
    const parsed = JSON.parse(raw);
    return {
      [TimerMode.Focus]: Number(parsed?.[TimerMode.Focus]) || DEFAULT_DURATIONS[TimerMode.Focus],
      [TimerMode.ShortBreak]:
        Number(parsed?.[TimerMode.ShortBreak]) || DEFAULT_DURATIONS[TimerMode.ShortBreak],
      [TimerMode.LongBreak]:
        Number(parsed?.[TimerMode.LongBreak]) || DEFAULT_DURATIONS[TimerMode.LongBreak],
    };
  } catch {
    return DEFAULT_DURATIONS;
  }
}

export function saveDurations(durations: TimerDurations): void {
  try {
    localStorage.setItem(DURATIONS_STORAGE_KEY, JSON.stringify(durations));
  } catch {
    // Ignore storage quota errors
  }
}
