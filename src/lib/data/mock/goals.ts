export interface MockGoal {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
  progress: number;
  dueDate: string;
  attachments: number;
  assignedTo: string[]; // Array of user IDs
  createdBy: string; // User ID who created the goal
  createdByUser: {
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
    assignedTo: ['user-2', 'user-1', 'user-4'], // Sarah Smith, John Doe, Emma Wilson
    createdBy: 'user-3', // Mike Johnson (Product Manager)
    createdByUser: {
      name: 'Mike Johnson',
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
    assignedTo: ['user-1', 'user-6', 'user-8'], // John Doe, Lisa Chen, Alex Rodriguez
    createdBy: 'user-3', // Mike Johnson (Product Manager)
    createdByUser: {
      name: 'Mike Johnson',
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
    assignedTo: ['user-10', 'user-12', 'user-13'], // Angela, Tom Wilson, Jennifer Brown
    createdBy: 'user-10', // Angela (HR Manager)
    createdByUser: {
      name: 'Angela',
      avatar: undefined
    }
  },
  {
    id: '4',
    title: 'Improve code quality and testing',
    description: 'Establish better testing practices and code review processes across the engineering team.',
    priority: 'medium',
    status: 'in-progress',
    progress: 40,
    dueDate: '2024-05-15',
    attachments: 3,
    assignedTo: ['user-7', 'user-9'], // Chris Miller, Maria Garcia
    createdBy: 'user-7', // Chris Miller (DevOps Engineer)
    createdByUser: {
      name: 'Chris Miller',
      avatar: undefined
    }
  },
  {
    id: '5',
    title: 'Enhance documentation standards',
    description: 'Create comprehensive documentation guidelines and improve existing technical documentation.',
    priority: 'low',
    status: 'not-started',
    progress: 0,
    dueDate: '2024-06-30',
    attachments: 1,
    assignedTo: ['user-5', 'user-6'], // David Lee, Lisa Chen
    createdBy: 'user-5', // David Lee (Technical Writer)
    createdByUser: {
      name: 'David Lee',
      avatar: undefined
    }
  }
]; 