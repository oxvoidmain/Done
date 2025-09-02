import type { Task } from '$lib/shared/models';

export interface MockDashboardTask extends Pick<Task, 'id' | 'title' | 'priority'> {
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
}

export interface MockDashboardGoal {
  id: string;
  title: string;
  progress: number;
}

export const mockRecentTasks: MockDashboardTask[] = [
  { id: '1', title: 'Design new landing page', status: 'in-progress', priority: 'high' },
  { id: '2', title: 'Update API documentation', status: 'not-started', priority: 'medium' },
  { id: '3', title: 'Fix authentication bug', status: 'completed', priority: 'high' }
];

export const mockUpcomingGoals: MockDashboardGoal[] = [
  { id: '1', title: 'Increase user engagement by 25%', progress: 65 },
  { id: '2', title: 'Launch mobile app beta', progress: 0 },
  { id: '3', title: 'Reduce customer churn by 15%', progress: 100 }
]; 