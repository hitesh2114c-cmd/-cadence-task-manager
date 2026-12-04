import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskCategory, TaskFormData, TaskPriority } from '../types/task';

interface TaskFormProps {
  onAddTask: (data: TaskFormData) => void;
  titleInputRef: React.RefObject<HTMLInputElement | null>;
}

const CATEGORIES: TaskCategory[] = ['Academic', 'Personal', 'Project'];
const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function TaskForm({ onAddTask, titleInputRef }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Academic');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    onAddTask({
      title: trimmedTitle,
      description: description.trim(),
      category,
      priority,
      dueDate,
    });

    setTitle('');
    setDescription('');
    setCategory('Academic');
    setPriority('Medium');
    setDueDate('');
    setError('');
  };

  return (
    <aside className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900">Create Task</h2>
        <p className="mt-1 text-xs text-slate-500">
          Add a new item with category, priority, and target date.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="new-task-title"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Title <span className="text-red-600">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="new-task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Prepare sprint review slides"
            maxLength={120}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 ${
              error
                ? 'border-red-400 focus:border-red-500'
                : 'border-slate-200 hover:border-slate-300 focus:border-blue-600'
            }`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'new-task-title-error' : undefined}
          />
          {error && (
            <p id="new-task-title-error" className="mt-1.5 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="new-task-description"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Description
          </label>
          <textarea
            id="new-task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, links, or deliverables..."
            rows={3}
            maxLength={500}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 resize-y"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">
            Category
          </span>
          <div
            role="group"
            aria-label="Task category"
            className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  aria-pressed={active}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">
            Priority
          </span>
          <div
            role="group"
            aria-label="Task priority"
            className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
          >
            {PRIORITIES.map((level) => {
              const active = priority === level;
              const activeStyles =
                level === 'High'
                  ? 'bg-white text-red-700 shadow-xs'
                  : level === 'Medium'
                    ? 'bg-white text-amber-700 shadow-xs'
                    : 'bg-white text-slate-900 shadow-xs';
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriority(level)}
                  className={`min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? activeStyles
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  aria-pressed={active}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="new-task-due-date"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Due Date
          </label>
          <input
            id="new-task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 font-mono transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </form>
    </aside>
  );
}
