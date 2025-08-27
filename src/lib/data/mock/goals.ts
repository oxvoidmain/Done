export interface MockGoal {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
  progress: number;
  dueDate: string;
  attachments: number;
  assignedTo: string[];
  createdBy: {
    name: string;
    avatar?: string;
  };
}

export const mockGoals: MockGoal[] = [
  {
    id: '1',
    title: 'Increase user engagement by 25%',
    description: 'Implement new features and improve user experience to boost engagement metrics.',
    priority: 'high',
    status: 'in-progress',
    progress: 65,
    dueDate: '2024-03-15',
    attachments: 5,
    assignedTo: ['Marketing Team'],
    createdBy: {
      name: 'Product Manager',
      avatar: undefined
    }
  },
  {
    id: '2',
    title: 'Launch mobile app beta',
    description: 'Complete development and testing of the mobile application for beta release.',
    priority: 'medium',
    status: 'not-started',
    progress: 0,
    dueDate: '2024-04-30',
    attachments: 2,
    assignedTo: ['Development Team'],
    createdBy: {
      name: 'Tech Lead',
      avatar: undefined
    }
  },
  {
    id: '3',
    title: 'Reduce customer churn by 15%',
    description: 'Implement customer retention strategies and improve support processes.',
    priority: 'high',
    status: 'completed',
    progress: 100,
    dueDate: '2024-02-28',
    attachments: 8,
    assignedTo: ['Customer Success'],
    createdBy: {
      name: 'Head of Operations',
      avatar: undefined
    }
  }
]; 