import { RefObject, useMemo, useState } from 'react';
import { Check, Plus, Search, Target, Trash2 } from 'lucide-react';
import { Task, TaskFilter, TaskPriority } from '../types';

interface TaskListProps {
  tasks: Task[];
  activeTaskId: string | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onAddTask: (title: string, priority: TaskPriority, estimatedSessions: number) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSelectActiveTask: (id: string) => void;
}

const FILTER_OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

function getPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case TaskPriority.High:
      return 'High priority';
    case TaskPriority.Normal:
      return 'Normal priority';
    case TaskPriority.Low:
      return 'Low priority';
  }
}

function getPriorityColor(priority: TaskPriority): string {
  switch (priority) {
    case TaskPriority.High:
      return 'text-red-600';
    case TaskPriority.Normal:
      return 'text-amber-700';
    case TaskPriority.Low:
      return 'text-slate-500';
  }
}

export function TaskList({
  tasks,
  activeTaskId,
  inputRef,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSelectActiveTask,
}: TaskListProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.Normal);
  const [estimatedSessions, setEstimatedSessions] = useState<number>(2);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - activeCount;

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'active' && task.completed) {
        return false;
      }
      if (filter === 'completed' && !task.completed) {
        return false;
      }
      if (query && !task.title.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    onAddTask(trimmed, priority, estimatedSessions);
    setTitle('');
    setPriority(TaskPriority.Normal);
    setEstimatedSessions(2);
  };

  return (
    <section
      id="tasks"
      aria-labelledby="tasks-heading"
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="tasks-heading" className="font-display text-lg font-semibold text-slate-950">
          Tasks
        </h2>
        <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span>{activeCount} active</span>
          <span aria-hidden="true">·</span>
          <span>{completedCount} completed</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task to work on..."
          aria-label="New task title"
          className="min-h-[42px] flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            aria-label="Task priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value={TaskPriority.High}>High</option>
            <option value={TaskPriority.Normal}>Normal</option>
            <option value={TaskPriority.Low}>Low</option>
          </select>

          <select
            aria-label="Estimated focus sessions"
            value={estimatedSessions}
            onChange={(e) => setEstimatedSessions(Number(e.target.value))}
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-medium text-slate-700 tabular-nums focus:border-blue-600 focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'block' : 'blocks'}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
            className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter tasks"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setFilter(option.value)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
        {filteredTasks.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              {tasks.length === 0 ? 'No tasks added yet' : 'No matching tasks'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {tasks.length === 0
                ? 'Add your first task above to plan your focus blocks.'
                : 'Try clearing your search or switching the status filter.'}
            </p>
            {(searchQuery || filter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilter('all');
                }}
                className="mt-4 min-h-[36px] rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isLinked = activeTaskId === task.id;
            return (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-4 py-3.5 transition-colors ${
                  isLinked ? 'bg-blue-50/40 -mx-3 px-3 rounded-lg' : ''
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={
                      task.completed ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`
                    }
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                      task.completed
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium leading-snug break-words ${
                        task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`font-medium ${getPriorityColor(task.priority)}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {task.completedSessions} / {task.estimatedSessions}{' '}
                        {task.estimatedSessions === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!task.completed && (
                    <button
                      type="button"
                      onClick={() => onSelectActiveTask(task.id)}
                      aria-pressed={isLinked}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isLinked
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                      }`}
                    >
                      <Target className="h-3.5 w-3.5" />
                      <span>{isLinked ? 'Focused' : 'Focus'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
