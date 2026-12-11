export enum TimerMode {
  Focus = 'focus',
  ShortBreak = 'short_break',
  LongBreak = 'long_break',
}

export enum TaskPriority {
  High = 'high',
  Normal = 'normal',
  Low = 'low',
}

export type TaskFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  estimatedSessions: number;
  completedSessions: number;
  completed: boolean;
  createdAt: string;
}

export interface SessionEntry {
  id: string;
  mode: TimerMode;
  durationMinutes: number;
  taskId: string | null;
  taskTitle: string;
  completedAt: string;
}

export interface TimerDurations {
  [TimerMode.Focus]: number;
  [TimerMode.ShortBreak]: number;
  [TimerMode.LongBreak]: number;
}
