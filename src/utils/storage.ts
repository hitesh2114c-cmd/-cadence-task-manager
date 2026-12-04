import { Task } from '../types/task';

const STORAGE_KEY = 'cadence_tasks_v1';

function offsetDateISO(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSampleTasks(): Task[] {
  const now = new Date();
  return [
    {
      id: 'sample-task-1',
      title: 'Finalize Distributed Systems Literature Review',
      description:
        'Synthesize consensus protocol benchmarks from the Raft and Paxos papers and proofread the citations section before seminar submission.',
      category: 'Academic',
      priority: 'High',
      dueDate: offsetDateISO(2),
      completed: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 18).toISOString(),
    },
    {
      id: 'sample-task-2',
      title: 'Ship API Rate Limiter & Integration Tests',
      description:
        'Configure sliding-window throttling middleware for the public REST endpoints and verify edge cases in the staging suite.',
      category: 'Project',
      priority: 'Medium',
      dueDate: offsetDateISO(5),
      completed: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString(),
    },
    {
      id: 'sample-task-3',
      title: 'Renew Annual Transit Pass & Organize Receipts',
      description:
        'Download monthly commuter invoices for reimbursement and set up auto-renewal for next quarter.',
      category: 'Personal',
      priority: 'Low',
      dueDate: offsetDateISO(-1),
      completed: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 36).toISOString(),
    },
  ];
}

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const samples = createSampleTasks();
      saveTasksToStorage(samples);
      return samples;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const samples = createSampleTasks();
      saveTasksToStorage(samples);
      return samples;
    }
    return parsed;
  } catch {
    return createSampleTasks();
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatDueDate(dueDate: string): {
  label: string;
  isOverdue: boolean;
  isDueToday: boolean;
} | null {
  if (!dueDate) return null;
  const parts = dueDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMs = target.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const formatted = target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    label: formatted,
    isOverdue: diffDays < 0,
    isDueToday: diffDays === 0,
  };
}
