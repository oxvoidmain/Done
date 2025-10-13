// Common interfaces and types for the application

export interface User {
  id: string;
  name: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
  role: string;
  isAdmin: boolean;
  department: string;
}

export interface UserCredentials {
  email: string;
  password: string;
}

export interface UserRegistration {
  email: string;
  password: string;
  name?: string;
  displayName?: string;
}

export interface Task {
  id: string;
  orderId: number; // Order identifier for task ordering/tracking, default: 0
  title: string;
  description?: string;
  completed: boolean;
  createdBy: string; // User ID who created the task
  assignedTo: string[]; // Array of user IDs assigned to the task
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  startedDate?: Date;
  dateCompleted?: Date; // Date when the task was completed (date-only)
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused';
}

// UI-specific task interface for components
export interface UITask extends Task {
  startDate: string; // Planned start date
  isLinked: boolean;
  attachments: number;
  createdByUser: {
    name: string;
    avatar?: string;
  };
  mentions?: string[];
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  targetDate?: Date;
  progress: number; // 0-100
  tasks: string[]; // Array of task IDs
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Export business models
export * from './business';
export * from './view';
export * from './template'; 