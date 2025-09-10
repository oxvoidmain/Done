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
  { value: 'overdue', label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'paused', label: 'Paused' }
] as const;

export const TASK_STATUS_CONFIG = {
  'not-started': { label: 'Not Started', color: 'bg-gray-200 text-gray-700' },
  'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  'completed': { label: 'Completed', color: 'bg-green-200 text-green-700' },
  'overdue': { label: 'Overdue', color: 'bg-red-100 text-red-700' },
  'cancelled': { label: 'Cancelled', color: 'bg-gray-200 text-gray-700' },
  'paused': { label: 'Paused', color: 'bg-yellow-100 text-yellow-700' }
} as const;


export const TASK_PRIORITY_CONFIG = {
  'low': { label: 'Low', color: 'bg-green-100 text-green-700' },
  'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  'high': { label: 'High', color: 'bg-red-100 text-red-700' }
} as const; 