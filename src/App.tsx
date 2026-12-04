import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, ListTodo, Search, X } from 'lucide-react';
import { EditTaskModal } from './components/EditTaskModal';
import { SummaryCards } from './components/SummaryCards';
import { TaskCard } from './components/TaskCard';
import { TaskForm } from './components/TaskForm';
import { UndoToast } from './components/UndoToast';
import {
  CategoryFilter,
  PriorityFilter,
  StatusFilter,
  Task,
  TaskFormData,
} from './types/task';
import {
  createSampleTasks,
  loadTasksFromStorage,
  saveTasksToStorage,
} from './utils/storage';

interface UndoState {
  message: string;
  previousTasks: Task[];
}

const CATEGORY_LINKS: { label: string; value: CategoryFilter }[] = [
  { label: 'All Tasks', value: 'All' },
  { label: 'Academic', value: 'Academic' },
  { label: 'Personal', value: 'Personal' },
  { label: 'Project', value: 'Project' },
];

const STATUS_OPTIONS: StatusFilter[] = ['All', 'Pending', 'Completed'];
const PRIORITY_OPTIONS: PriorityFilter[] = ['All', 'High', 'Medium', 'Low'];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [undoState, setUndoState] = useState<UndoState | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const showUndoToast = (message: string, previousTasks: Task[]) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState({ message, previousTasks });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 6000);
  };

  const handleAddTask = (data: TaskFormData) => {
    const newTask: Task = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      dueDate: data.dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);

    if (categoryFilter !== 'All' && categoryFilter !== data.category) {
      setCategoryFilter('All');
    }
    if (statusFilter === 'Completed') {
      setStatusFilter('All');
    }
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleSaveEdit = (taskId: string, updated: TaskFormData) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: updated.title,
              description: updated.description,
              category: updated.category,
              priority: updated.priority,
              dueDate: updated.dueDate,
            }
          : task
      )
    );
    setEditingTask(null);
  };

  const handleDeleteTask = (targetTask: Task) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== targetTask.id));
    showUndoToast(`Deleted "${targetTask.title}"`, snapshot);
  };

  const handleClearCompleted = () => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;

    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => !t.completed));
    showUndoToast(
      `Cleared ${completedCount} completed ${
        completedCount === 1 ? 'task' : 'tasks'
      }`,
      snapshot
    );
  };

  const handleUndo = () => {
    if (!undoState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setTasks(undoState.previousTasks);
    setUndoState(null);
  };

  const handleDismissUndo = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setUndoState(null);
  };

  const handleFocusNewTask = () => {
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 120);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  const handleLoadSamples = () => {
    setTasks(createSampleTasks());
  };

  const completedCount = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (categoryFilter !== 'All' && task.category !== categoryFilter) {
          return false;
        }
        if (statusFilter === 'Pending' && task.completed) {
          return false;
        }
        if (statusFilter === 'Completed' && !task.completed) {
          return false;
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false;
        }
        if (query) {
          const matchesTitle = task.title.toLowerCase().includes(query);
          const matchesDesc = task.description.toLowerCase().includes(query);
          const matchesCat = task.category.toLowerCase().includes(query);
          if (!matchesTitle && !matchesDesc && !matchesCat) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, categoryFilter, statusFilter, priorityFilter, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar (3-zone layout) */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleResetFilters();
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Cadence
          </a>

          <nav
            aria-label="Task categories"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {CATEGORY_LINKS.map((item) => {
              const active = categoryFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategoryFilter(item.value)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xs ${
                    active
                      ? 'border-blue-600 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleFocusNewTask}
              className="min-h-[38px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Task
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Task Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Organize academic, personal, and project work with priorities and due dates.
          </p>
        </div>

        {/* Summary Cards */}
        <SummaryCards tasks={tasks} />

        {/* Main 2-column workspace */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
          <div className="lg:sticky lg:top-6">
            <TaskForm
              onAddTask={handleAddTask}
              titleInputRef={titleInputRef}
            />
          </div>

          <section aria-label="Task list" className="space-y-4">
            {/* Search & Filter Toolbar */}
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks by title or description..."
                    aria-label="Search tasks"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-blue-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    disabled={completedCount === 0}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      completedCount > 0
                        ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
                        : 'border-slate-200/70 bg-slate-50 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <CheckCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Clear Completed</span>
                    {completedCount > 0 && (
                      <span className="font-mono tabular-nums text-slate-500">
                        ({completedCount})
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
                {/* Status Filter */}
                <div
                  role="group"
                  aria-label="Filter by completion status"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                >
                  {STATUS_OPTIONS.map((status) => {
                    const active = statusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                        aria-pressed={active}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Mobile Category Filter */}
                  <label className="sr-only" htmlFor="mobile-category-filter">
                    Category filter
                  </label>
                  <select
                    id="mobile-category-filter"
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as CategoryFilter)
                    }
                    className="md:hidden min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    <option value="Academic">Academic</option>
                    <option value="Personal">Personal</option>
                    <option value="Project">Project</option>
                  </select>

                  {/* Priority Filter */}
                  <div
                    role="group"
                    aria-label="Filter by priority"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
                  >
                    {PRIORITY_OPTIONS.map((level) => {
                      const active = priorityFilter === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setPriorityFilter(level)}
                          className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                          aria-pressed={active}
                        >
                          {level === 'All' ? 'All Priorities' : level}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Active filter status line */}
            <div className="flex items-center justify-between px-1 text-xs text-slate-500">
              <span className="font-mono tabular-nums">
                Showing {filteredTasks.length} of {tasks.length}{' '}
                {tasks.length === 1 ? 'task' : 'tasks'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Task Cards or Empty State */}
            {filteredTasks.length > 0 ? (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onEdit={setEditingTask}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <ListTodo className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  No tasks yet
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                  Use the Create Task form to add your first item, or restore the sample tasks to explore the dashboard.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleFocusNewTask}
                    className="min-h-[40px] rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700 cursor-pointer"
                  >
                    Create First Task
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSamples}
                    className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    Load Sample Tasks
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <h3 className="text-base font-semibold text-slate-900">
                  No matching tasks
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                  None of your tasks match the active search or filter criteria.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onSave={handleSaveEdit}
          onClose={() => setEditingTask(null)}
        />
      )}

      {undoState && (
        <UndoToast
          message={undoState.message}
          onUndo={handleUndo}
          onDismiss={handleDismissUndo}
        />
      )}
    </div>
  );
}
