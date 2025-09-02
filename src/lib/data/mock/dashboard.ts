import type { Task } from '$lib/shared/models';

export interface MockDashboardTask extends Pick<Task, 'id' | 'title' | 'priority'> {
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
  createdBy: string;
  assignedTo: string[];
  createdByUser: {
    name: string;
    avatar?: string;
  };
}

export interface MockDashboardGoal {
  id: string;
  title: string;
  progress: number;
  createdBy: string;
  assignedTo: string[];
  createdByUser: {
    name: string;
    avatar?: string;
  };
}

export const mockRecentTasks: MockDashboardTask[] = [
  { 
    id: '1', 
    title: 'Design new landing page', 
    status: 'in-progress', 
    priority: 'high',
    createdBy: 'user-3',
    assignedTo: ['user-2', 'user-1', 'user-4'],
    createdByUser: {
      name: 'Mike Johnson',
      avatar: undefined
    }
  },
  { 
    id: '2', 
    title: 'Update API documentation', 
    status: 'not-started', 
    priority: 'medium',
    createdBy: 'user-5',
    assignedTo: ['user-6'],
    createdByUser: {
      name: 'David Lee',
      avatar: undefined
    }
  },
  { 
    id: '3', 
    title: 'Fix authentication bug', 
    status: 'completed', 
    priority: 'high',
    createdBy: 'user-7',
    assignedTo: ['user-8', 'user-9'],
    createdByUser: {
      name: 'Chris Miller',
      avatar: undefined
    }
  }
];

export const mockUpcomingGoals: MockDashboardGoal[] = [
  { 
    id: '1', 
    title: 'Increase user engagement by 25%', 
    progress: 65,
    createdBy: 'user-3',
    assignedTo: ['user-2', 'user-1', 'user-4'],
    createdByUser: {
      name: 'Mike Johnson',
      avatar: undefined
    }
  },
  { 
    id: '2', 
    title: 'Launch mobile app beta', 
    progress: 0,
    createdBy: 'user-3',
    assignedTo: ['user-1', 'user-6', 'user-8'],
    createdByUser: {
      name: 'Mike Johnson',
      avatar: undefined
    }
  },
  { 
    id: '3', 
    title: 'Reduce customer churn by 15%', 
    progress: 100,
    createdBy: 'user-10',
    assignedTo: ['user-10', 'user-12', 'user-13'],
    createdByUser: {
      name: 'Angela',
      avatar: undefined
    }
  }
]; 