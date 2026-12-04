export type TaskCategory = 'Academic' | 'Personal' | 'Project';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type StatusFilter = 'All' | 'Pending' | 'Completed';
export type PriorityFilter = 'All' | TaskPriority;
export type CategoryFilter = 'All' | TaskCategory;

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD or ''
  completed: boolean;
  createdAt: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
}
