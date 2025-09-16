import type { UITask } from '$lib/shared/models';

export const mockTasks: UITask[] = [
  {
    id: '1',
    orderId: 1001,
    title: 'Design new landing page',
    description: 'Create a modern and responsive landing page for the new product launch. @john please review the mockups.',
    completed: false,
    createdBy: 'user-3', // Mike Johnson (Product Manager)
    assignedTo: ['user-2', 'user-1', 'user-4'], // Sarah Smith, John Doe, Emma Wilson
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
      name: 'Mike Johnson',
      avatar: undefined
    },
    mentions: ['@john']
  },
  {
    id: '2',
    orderId: 1002,
    title: 'Update API documentation',
    description: 'Review and update the REST API documentation to include new endpoints and examples.',
    completed: false,
    createdBy: 'user-5', // David Lee (Technical Writer)
    assignedTo: ['user-6'], // Lisa Chen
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
    orderId: 1003,
    title: 'Fix authentication bug',
    description: 'Investigate and fix the authentication issue reported by users in production.',
    completed: true,
    createdBy: 'user-7', // Chris Miller (DevOps Engineer)
    assignedTo: ['user-8', 'user-9'], // Alex Rodriguez, Maria Garcia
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
  },
  {
    id: '4',
    orderId: 1004,
    title: 'Implement user dashboard',
    description: 'Create a comprehensive user dashboard with analytics and reporting features.',
    completed: false,
    createdBy: 'user-3', // Mike Johnson (Product Manager)
    assignedTo: ['user-1', 'user-6'], // John Doe, Lisa Chen
    createdAt: new Date('2024-01-22'),
    updatedAt: new Date('2024-01-22'),
    dueDate: new Date('2024-02-15'),
    startedDate: undefined,
    priority: 'medium',
    status: 'not-started',
    startDate: '2024-01-22',
    isLinked: true,
    attachments: 0,
    createdByUser: {
      name: 'Mike Johnson',
      avatar: undefined
    }
  },
  {
    id: '5',
    orderId: 1005,
    title: 'Conduct security audit',
    description: 'Perform comprehensive security review of the application and infrastructure.',
    completed: false,
    createdBy: 'user-7', // Chris Miller (DevOps Engineer)
    assignedTo: ['user-7', 'user-8'], // Chris Miller, Alex Rodriguez
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-01-25'),
    dueDate: new Date('2024-02-10'),
    startedDate: undefined,
    priority: 'high',
    status: 'not-started',
    startDate: '2024-01-25',
    isLinked: false,
    attachments: 1,
    createdByUser: {
      name: 'Chris Miller',
      avatar: undefined
    }
  }
];

export const mockTaskForComponents: UITask = {
  id: '1',
  orderId: 2001,
  title: 'Complete Employee Policy',
  description: 'Write up documents and get @Fred to verify and check documents for errors. Be sure to include more notes once complete for next task and as reference for future tasks.',
  completed: false,
  createdBy: 'user-10', // Angela (HR Manager)
  assignedTo: ['user-11', 'user-12', 'user-13', 'user-14'], // Fred, Tom Wilson, Jennifer Brown, Robert Davis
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