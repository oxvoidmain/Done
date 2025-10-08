export interface ViewFilter {
  field: string;
  operator: string;
  value: string | string[];
}

export interface ViewSort {
  field: string;
  direction: 'asc' | 'desc';
}

export interface View {
  id: string;
  name: string;
  filters: ViewFilter[];
  sort: ViewSort;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isDefault?: boolean;
  isShared?: boolean;
}

export interface CreateViewRequest {
  name: string;
  filters: ViewFilter[];
  sort: ViewSort;
}

export interface UpdateViewRequest {
  name?: string;
  filters?: ViewFilter[];
  sort?: ViewSort;
}

export interface ViewFilterField {
  name: string;
  type: 'string' | 'date' | 'enum' | 'boolean';
  operators: string[];
  options?: string[]; // For enum fields
}

export const VIEW_FILTER_FIELDS: ViewFilterField[] = [
  {
    name: 'title',
    type: 'string',
    operators: ['contains', 'equals', 'not_equals']
  },
  {
    name: 'description',
    type: 'string',
    operators: ['contains']
  },
  {
    name: 'startDate',
    type: 'date',
    operators: ['>=', '<=', 'between']
  },
  {
    name: 'dueDate',
    type: 'date',
    operators: ['>=', '<=', 'between']
  },
  {
    name: 'completedDate',
    type: 'date',
    operators: ['is_null', 'is_not_null', '>=', '<=']
  },
  {
    name: 'priority',
    type: 'enum',
    operators: ['=', '!=', 'in'],
    options: ['low', 'medium', 'high']
  },
  {
    name: 'status',
    type: 'enum',
    operators: ['=', '!=', 'in'],
    options: ['open', 'in_progress', 'completed', 'archived']
  }
];

export const SORT_FIELDS = [
  { value: 'title', label: 'Title' },
  { value: 'startDate', label: 'Start Date' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'completedDate', label: 'Completed Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'status', label: 'Status' },
  { value: 'createdAt', label: 'Created Date' },
  { value: 'updatedAt', label: 'Updated Date' }
];

export const SORT_DIRECTIONS = [
  { value: 'asc', label: 'Ascending' },
  { value: 'desc', label: 'Descending' }
];
