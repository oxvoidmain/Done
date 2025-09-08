// Task-related constants

export const TASK_COLLECTION_NAME = 'tasks';

export const TASK_PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
] as const;

export const TASK_STATUS_OPTIONS = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' }
] as const;

export const TASK_STATUS_CONFIG = {
  'Not Started': { label: 'Not Started', color: 'bg-gray-200 text-gray-700' },
  'In Progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  'Completed': { label: 'Completed', color: 'bg-green-100 text-green-700' },
  'Overdue': { label: 'Overdue', color: 'bg-red-100 text-red-700' }
} as const;

export const TASK_PRIORITY_CONFIG = {
  'low': { label: 'Low', color: 'bg-green-100 text-green-700' },
  'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  'high': { label: 'High', color: 'bg-red-100 text-red-700' }
} as const; 