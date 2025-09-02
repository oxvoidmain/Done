import type { UITask } from '$lib/shared/models';

export const mockTasks: UITask[] = [
  {
    id: '1',
    title: 'Design new landing page',
    description: 'Create a modern and responsive landing page for the new product launch. @john please review the mockups.',
    completed: false,
    createdBy: 'user-1',
    assignedTo: ['user-2', 'user-3', 'user-4'],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    dueDate: new Date('2024-01-25'),
    startedDate: new Date('2024-01-16'),
    priority: 'high',
    status: 'in-progress',
    startDate: '2024-01-15',
    isLinked: true,
    attachments: 3,
    createdByUser: {
      name: 'Sarah Wilson',
      avatar: undefined
    },
    mentions: ['@john']
  },
  {
    id: '2',
    title: 'Update API documentation',
    description: 'Review and update the REST API documentation to include new endpoints and examples.',
    completed: false,
    createdBy: 'user-5',
    assignedTo: ['user-6'],
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
    dueDate: new Date('2024-01-30'),
    startedDate: undefined,
    priority: 'medium',
    status: 'not-started',
    startDate: '2024-01-20',
    isLinked: false,
    attachments: 1,
    createdByUser: {
      name: 'David Lee',
      avatar: undefined
    }
  },
  {
    id: '3',
    title: 'Fix authentication bug',
    description: 'Investigate and fix the authentication issue reported by users in production.',
    completed: true,
    createdBy: 'user-7',
    assignedTo: ['user-8', 'user-9'],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18'),
    dueDate: new Date('2024-01-18'),
    startedDate: new Date('2024-01-10'),
    priority: 'high',
    status: 'completed',
    startDate: '2024-01-10',
    isLinked: true,
    attachments: 2,
    createdByUser: {
      name: 'Chris Miller',
      avatar: undefined
    }
  }
];

export const mockTaskForComponents: UITask = {
  id: '1',
  title: 'Complete Employee Policy',
  description: 'Write up documents and get @Fred to verify and check documents for errors. Be sure to include more notes once complete for next task and as reference for future tasks.',
  completed: false,
  createdBy: 'user-10',
  assignedTo: ['user-11', 'user-12', 'user-13', 'user-14'],
  createdAt: new Date('2025-05-16'),
  updatedAt: new Date('2025-05-16'),
  dueDate: new Date('2025-05-26'),
  startedDate: new Date('2025-05-17'),
  priority: 'medium',
  status: 'in-progress',
  startDate: '2025-05-16',
  isLinked: true,
  attachments: 3,
  createdByUser: {
    name: 'Angela',
    avatar: undefined
  },
  mentions: ['@Fred']
};

export const mockTasksForComponents: UITask[] = [
  mockTaskForComponents,
  { ...mockTaskForComponents, id: '2' },
  { ...mockTaskForComponents, id: '3' }
]; 