export interface MockTask {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
  startDate: string;
  dueDate: string;
  isLinked: boolean;
  attachments: number;
  assignedTo: string[];
  createdBy: {
    name: string;
    avatar?: string;
  };
  mentions?: string[];
}

export const mockTasks: MockTask[] = [
  {
    id: '1',
    title: 'Design new landing page',
    description: 'Create a modern and responsive landing page for the new product launch. @john please review the mockups.',
    priority: 'high',
    status: 'in-progress',
    startDate: '2024-01-15',
    dueDate: '2024-01-25',
    isLinked: true,
    attachments: 3,
    assignedTo: ['John Doe', 'Jane Smith', 'Mike Johnson'],
    createdBy: {
      name: 'Sarah Wilson',
      avatar: undefined
    },
    mentions: ['@john']
  },
  {
    id: '2',
    title: 'Update API documentation',
    description: 'Review and update the REST API documentation to include new endpoints and examples.',
    priority: 'medium',
    status: 'not-started',
    startDate: '2024-01-20',
    dueDate: '2024-01-30',
    isLinked: false,
    attachments: 1,
    assignedTo: ['Alex Brown'],
    createdBy: {
      name: 'David Lee',
      avatar: undefined
    }
  },
  {
    id: '3',
    title: 'Fix authentication bug',
    description: 'Investigate and fix the authentication issue reported by users in production.',
    priority: 'high',
    status: 'completed',
    startDate: '2024-01-10',
    dueDate: '2024-01-18',
    isLinked: true,
    attachments: 2,
    assignedTo: ['Emma Davis', 'Tom Wilson'],
    createdBy: {
      name: 'Chris Miller',
      avatar: undefined
    }
  }
];

export const mockTaskForComponents: MockTask = {
  id: '1',
  title: 'Complete Employee Policy',
  description: 'Write up documents and get @Fred to verify and check documents for errors. Be sure to include more notes once complete for next task and as reference for future tasks.',
  priority: 'medium',
  status: 'in-progress',
  startDate: '2025-05-16',
  dueDate: '2025-05-26',
  isLinked: true,
  attachments: 3,
  assignedTo: ['John', 'Sarah', 'Mike', 'Emma'],
  createdBy: {
    name: 'Angela',
    avatar: undefined
  },
  mentions: ['@Fred']
};

export const mockTasksForComponents: MockTask[] = [
  mockTaskForComponents,
  { ...mockTaskForComponents, id: '2' },
  { ...mockTaskForComponents, id: '3' }
]; 