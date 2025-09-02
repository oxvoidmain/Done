// Status-related constants

export const STATUS_CONFIG = {
  'not-started': { 
    label: 'Incomplete', 
    color: 'bg-gray-100 text-gray-700',
    dotColor: 'bg-gray-500'
  },
  'in-progress': { 
    label: 'In Progress', 
    color: 'bg-blue-100 text-blue-700',
    dotColor: 'bg-blue-500'
  },
  'completed': { 
    label: 'Completed', 
    color: 'bg-green-100 text-green-700',
    dotColor: 'bg-green-500'
  },
  'overdue': { 
    label: 'Overdue', 
    color: 'bg-red-100 text-red-700',
    dotColor: 'bg-red-500'
  }
} as const;

export const STATUS_OPTIONS = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'overdue', label: 'Overdue' }
] as const; 