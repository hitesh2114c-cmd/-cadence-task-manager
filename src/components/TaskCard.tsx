import {
  AlertCircle,
  Calendar,
  Check,
  Flag,
  Minus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Task, TaskPriority } from '../types/task';
import { formatDueDate } from '../utils/storage';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  { badge: string; label: string; Icon: typeof Flag }
> = {
  High: {
    badge: 'bg-red-50 text-red-700 border-red-200/80',
    label: 'High',
    Icon: AlertCircle,
  },
  Medium: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200/80',
    label: 'Medium',
    Icon: Flag,
  },
  Low: {
    badge: 'bg-slate-100 text-slate-700 border-slate-200/80',
    label: 'Low',
    Icon: Minus,
  },
};

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const priorityConfig = PRIORITY_STYLES[task.priority];
  const PriorityIcon = priorityConfig.Icon;
  const dueInfo = formatDueDate(task.dueDate);

  return (
    <article
      className={`group rounded-xl border bg-white p-5 transition-all duration-150 ${
        task.completed
          ? 'border-slate-200/70 bg-slate-50/60 shadow-none'
          : 'border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={task.completed}
          className="mt-0.5 flex h-10 w-10 -m-2 shrink-0 items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
              task.completed
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-300 bg-white text-transparent group-hover:border-blue-500'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <h3
              className={`text-[15px] font-semibold leading-snug transition-colors duration-150 ${
                task.completed
                  ? 'text-slate-400 line-through'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                task.completed
                  ? 'border-slate-200 bg-slate-100 text-slate-500'
                  : priorityConfig.badge
              }`}
            >
              <PriorityIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{priorityConfig.label}</span>
            </span>
          </div>

          {task.description && (
            <p
              className={`mt-1.5 text-sm leading-relaxed ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-medium text-slate-600">{task.category}</span>
              <span aria-hidden="true">·</span>
              {dueInfo ? (
                <span
                  className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                    !task.completed && dueInfo.isOverdue
                      ? 'font-medium text-red-600'
                      : !task.completed && dueInfo.isDueToday
                        ? 'font-medium text-amber-700'
                        : 'text-slate-500'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{dueInfo.label}</span>
                  {!task.completed && dueInfo.isOverdue && (
                    <span className="font-sans font-medium">(Overdue)</span>
                  )}
                  {!task.completed && dueInfo.isDueToday && (
                    <span className="font-sans font-medium">(Today)</span>
                  )}
                </span>
              ) : (
                <span>No due date</span>
              )}
              <span aria-hidden="true">·</span>
              <span>{task.completed ? 'Completed' : 'Pending'}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={`Edit "${task.title}"`}
              >
                <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(task)}
                className="inline-flex min-h-[38px] sm:min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={`Delete "${task.title}"`}
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
