import { Task } from '../types/task';

interface SummaryCardsProps {
  tasks: Task[];
}

export function SummaryCards({ tasks }: SummaryCardsProps) {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  const highPriorityPending = tasks.filter((t) => !t.completed && t.priority === 'High').length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section aria-label="Task summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 transition-shadow duration-150 hover:shadow-sm">
        <p className="text-xs font-medium text-slate-500">Total Tasks</p>
        <div className="mt-2 flex items-baseline justify-between gap-4">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {totalCount}
          </span>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            All categories
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 transition-shadow duration-150 hover:shadow-sm">
        <p className="text-xs font-medium text-slate-500">Completed</p>
        <div className="mt-2 flex items-baseline justify-between gap-4">
          <span className="font-mono text-3xl font-semibold tracking-tight text-emerald-700 tabular-nums">
            {completedCount}
          </span>
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {completionRate}% done
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 transition-shadow duration-150 hover:shadow-sm">
        <p className="text-xs font-medium text-slate-500">Pending</p>
        <div className="mt-2 flex items-baseline justify-between gap-4">
          <span className="font-mono text-3xl font-semibold tracking-tight text-blue-700 tabular-nums">
            {pendingCount}
          </span>
          <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {highPriorityPending > 0
              ? `${highPriorityPending} high priority`
              : 'Up to date'}
          </span>
        </div>
      </div>
    </section>
  );
}
