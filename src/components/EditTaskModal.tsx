import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Task, TaskCategory, TaskFormData, TaskPriority } from '../types/task';

interface EditTaskModalProps {
  task: Task;
  onSave: (taskId: string, updated: TaskFormData) => void;
  onClose: () => void;
}

const CATEGORIES: TaskCategory[] = ['Academic', 'Personal', 'Project'];
const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function EditTaskModal({ task, onSave, onClose }: EditTaskModalProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [category, setCategory] = useState<TaskCategory>(task.category);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Task title cannot be empty.');
      titleInputRef.current?.focus();
      return;
    }

    onSave(task.id, {
      title: trimmedTitle,
      description: description.trim(),
      category,
      priority,
      dueDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2
            id="edit-task-modal-title"
            className="text-lg font-semibold text-slate-900"
          >
            Edit Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="edit-task-title"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Title <span className="text-red-600">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="edit-task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              maxLength={120}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 ${
                error
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 hover:border-slate-300 focus:border-blue-600'
              }`}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'edit-task-title-error' : undefined}
            />
            {error && (
              <p id="edit-task-title-error" className="mt-1.5 text-xs text-red-600">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-task-description"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="edit-task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add details or notes..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Category
              </span>
              <div
                role="group"
                aria-label="Edit task category"
                className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
              >
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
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
                aria-label="Edit task priority"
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
                      className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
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
          </div>

          <div>
            <label
              htmlFor="edit-task-due-date"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Due Date
            </label>
            <input
              id="edit-task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 font-mono transition-colors hover:border-slate-300 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
