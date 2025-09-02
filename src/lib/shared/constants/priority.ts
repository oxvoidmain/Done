// Priority-related constants

export const PRIORITY_CONFIG = {
  'low': { 
    label: 'Low', 
    color: 'bg-green-100 text-green-700',
    borderColor: 'border-green-200'
  },
  'medium': { 
    label: 'Medium', 
    color: 'bg-yellow-100 text-yellow-700',
    borderColor: 'border-yellow-200'
  },
  'high': { 
    label: 'High', 
    color: 'bg-red-100 text-red-700',
    borderColor: 'border-red-200'
  }
} as const;

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
] as const; 