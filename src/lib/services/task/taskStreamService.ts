import type { Task, ApiResponse } from '$lib/shared/models';
import { db } from '$lib/core/firebase/firebase';
import { 
  collection, 
  query, 
  where,
  orderBy,
  onSnapshot,
  DocumentSnapshot,
  QuerySnapshot,
  Timestamp
} from 'firebase/firestore';

// Define Unsubscribe type locally since it's not exported from firebase/firestore
type Unsubscribe = () => void;
import { FIREBASE_COLLECTIONS } from '$lib/shared/constants/firebase';
import { TaskStreamErrorHandler, type StreamErrorHandler } from './taskStreamErrorHandler';

const COLLECTION_NAME = FIREBASE_COLLECTIONS.TASKS;

export interface TaskStreamOptions {
  userId?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  limit?: number;
}

export interface TaskStreamCallbacks {
  onTasksUpdate: (tasks: Task[]) => void;
  onError?: (error: any) => void;
  onLoadingChange?: (loading: boolean) => void;
}

export class TaskStreamService {
  private static activeStreams = new Map<string, Unsubscribe>();

  // Helper function to safely convert various date types to Date objects
  private static convertToDate(dateValue: any): Date | undefined {
    if (!dateValue) return undefined;
    
    // If it's already a Date object, return it
    if (dateValue instanceof Date) return dateValue;
    
    // If it's a Firestore Timestamp, convert it
    if (dateValue && typeof dateValue.toDate === 'function') {
      return dateValue.toDate();
    }
    
    // If it's a string, try to parse it
    if (typeof dateValue === 'string') {
      const parsed = new Date(dateValue);
      return isNaN(parsed.getTime()) ? undefined : parsed;
    }
    
    // If it's a number (timestamp), create Date from it
    if (typeof dateValue === 'number') {
      return new Date(dateValue);
    }
    
    return undefined;
  }

  // Helper function to convert Firestore document to Task
  private static docToTask(doc: DocumentSnapshot): Task {
    const data = doc.data();
    if (!data) {
      throw new Error('Document data is undefined');
    }

    return {
      id: doc.id,
      orderId: data.orderId ?? 0,
      title: data.title,
      description: data.description || '',
      completed: data.completed || false,
      status: data.status || 'not-started',
      createdBy: data.createdBy,
      assignedTo: data.assignedTo || [],
      createdAt: this.convertToDate(data.createdAt) || new Date(),
      updatedAt: this.convertToDate(data.updatedAt) || new Date(),
      dueDate: this.convertToDate(data.dueDate),
      startedDate: this.convertToDate(data.startedDate),
      dateCompleted: this.convertToDate(data.dateCompleted),
      priority: data.priority || 'medium'
    };
  }

  // Helper function to convert query snapshot to tasks array
  private static snapshotToTasks(snapshot: QuerySnapshot): Task[] {
    const tasks: Task[] = [];
    snapshot.forEach((doc) => {
      try {
        tasks.push(this.docToTask(doc));
      } catch (error) {
        console.error('Error converting document to task:', error, doc.id);
      }
    });
    return tasks;
  }

  /**
   * Subscribe to real-time task updates for a specific user
   */
  static subscribeToUserTasks(
    userId: string, 
    callbacks: TaskStreamCallbacks,
    options: TaskStreamOptions = {}
  ): string {
    if (!userId) {
      const error = new Error('User ID is required');
      callbacks.onError?.(error);
      return '';
    }

    const streamId = `user-tasks-${userId}-${Date.now()}`;
    
    // Notify loading start
    callbacks.onLoadingChange?.(true);

    try {
      // We'll get all tasks and filter on the client side to include both assigned and created tasks
      let tasksQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('orderId', 'desc')
      );

      // Add additional filters if provided
      if (options.completed !== undefined) {
        tasksQuery = query(tasksQuery, where('completed', '==', options.completed));
      }

      if (options.priority) {
        tasksQuery = query(tasksQuery, where('priority', '==', options.priority));
      }

      // Set up the real-time listener
      const unsubscribe = onSnapshot(
        tasksQuery,
        (snapshot) => {
          try {
            const tasks = this.snapshotToTasks(snapshot);
            callbacks.onTasksUpdate(tasks);
            callbacks.onLoadingChange?.(false);
          } catch (error) {
            console.error('Error processing task snapshot:', error);
            callbacks.onError?.(error instanceof Error ? error : new Error('Unknown error'));
          }
        },
        (error) => {
          console.error('Task stream error:', error);
          callbacks.onError?.(error);
          callbacks.onLoadingChange?.(false);
        }
      );

      // Store the unsubscribe function
      this.activeStreams.set(streamId, unsubscribe);
      
      return streamId;
    } catch (error) {
      console.error('Error setting up task stream:', error);
      callbacks.onError?.(error instanceof Error ? error : new Error('Failed to setup stream'));
      callbacks.onLoadingChange?.(false);
      return '';
    }
  }

  /**
   * Subscribe to real-time task updates for a specific user (including created tasks)
   */
  static subscribeToUserTasksIncludingCreated(
    userId: string, 
    callbacks: TaskStreamCallbacks,
    options: TaskStreamOptions = {}
  ): string {
    if (!userId) {
      const error = new Error('User ID is required');
      callbacks.onError?.(error);
      return '';
    }

    const streamId = `user-tasks-including-created-${userId}-${Date.now()}`;
    
    // Notify loading start
    callbacks.onLoadingChange?.(true);

    try {
      // Get all tasks and filter on the client side to include both assigned and created tasks
      let tasksQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('orderId', 'desc')
      );

      // Set up the real-time listener
      const unsubscribe = onSnapshot(
        tasksQuery,
        (snapshot) => {
          try {
            const allTasks = this.snapshotToTasks(snapshot);
            // Filter tasks where user is either assigned or created
            const userTasks = allTasks.filter(task => 
              task.assignedTo?.includes(userId) || task.createdBy === userId
            );
            
            // Apply additional filters if provided
            let filteredTasks = userTasks;
            if (options.completed !== undefined) {
              filteredTasks = filteredTasks.filter(task => task.completed === options.completed);
            }
            if (options.priority) {
              filteredTasks = filteredTasks.filter(task => task.priority === options.priority);
            }
            
            callbacks.onTasksUpdate(filteredTasks);
            callbacks.onLoadingChange?.(false);
          } catch (error) {
            console.error('Error processing task snapshot:', error);
            callbacks.onError?.(error instanceof Error ? error : new Error('Unknown error'));
          }
        },
        (error) => {
          console.error('Task stream error:', error);
          callbacks.onError?.(error);
          callbacks.onLoadingChange?.(false);
        }
      );

      // Store the unsubscribe function
      this.activeStreams.set(streamId, unsubscribe);
      
      return streamId;
    } catch (error) {
      console.error('Error setting up task stream:', error);
      callbacks.onError?.(error instanceof Error ? error : new Error('Failed to setup stream'));
      callbacks.onLoadingChange?.(false);
      return '';
    }
  }

  /**
   * Subscribe to all tasks (for admin users)
   */
  static subscribeToAllTasks(
    callbacks: TaskStreamCallbacks,
    options: TaskStreamOptions = {}
  ): string {
    const streamId = `all-tasks-${Date.now()}`;
    
    // Notify loading start
    callbacks.onLoadingChange?.(true);

    try {
      // Build the query
      let tasksQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('orderId', 'desc')
      );

      // Add additional filters if provided
      if (options.completed !== undefined) {
        tasksQuery = query(tasksQuery, where('completed', '==', options.completed));
      }

      if (options.priority) {
        tasksQuery = query(tasksQuery, where('priority', '==', options.priority));
      }

      // Set up the real-time listener
      const unsubscribe = onSnapshot(
        tasksQuery,
        (snapshot) => {
          try {
            const tasks = this.snapshotToTasks(snapshot);
            callbacks.onTasksUpdate(tasks);
            callbacks.onLoadingChange?.(false);
          } catch (error) {
            console.error('Error processing task snapshot:', error);
            callbacks.onError?.(error instanceof Error ? error : new Error('Unknown error'));
          }
        },
        (error) => {
          console.error('Task stream error:', error);
          callbacks.onError?.(error);
          callbacks.onLoadingChange?.(false);
        }
      );

      // Store the unsubscribe function
      this.activeStreams.set(streamId, unsubscribe);
      
      return streamId;
    } catch (error) {
      console.error('Error setting up task stream:', error);
      callbacks.onError?.(error instanceof Error ? error : new Error('Failed to setup stream'));
      callbacks.onLoadingChange?.(false);
      return '';
    }
  }

  /**
   * Subscribe to high priority tasks for a user
   */
  static subscribeToHighPriorityTasks(
    userId: string,
    callbacks: TaskStreamCallbacks
  ): string {
    return this.subscribeToUserTasks(userId, callbacks, { 
      priority: 'high',
      completed: false 
    });
  }

  /**
   * Subscribe to overdue tasks for a user
   */
  static subscribeToOverdueTasks(
    userId: string,
    callbacks: TaskStreamCallbacks
  ): string {
    if (!userId) {
      const error = new Error('User ID is required');
      callbacks.onError?.(error);
      return '';
    }

    const streamId = `overdue-tasks-${userId}-${Date.now()}`;
    
    // Notify loading start
    callbacks.onLoadingChange?.(true);

    try {
      const now = new Date();
      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', 'array-contains', userId),
        where('completed', '==', false),
        where('dueDate', '<', now),
        orderBy('dueDate', 'asc')
      );

      // Set up the real-time listener
      const unsubscribe = onSnapshot(
        tasksQuery,
        (snapshot) => {
          try {
            const tasks = this.snapshotToTasks(snapshot);
            callbacks.onTasksUpdate(tasks);
            callbacks.onLoadingChange?.(false);
          } catch (error) {
            console.error('Error processing overdue task snapshot:', error);
            callbacks.onError?.(error instanceof Error ? error : new Error('Unknown error'));
          }
        },
        (error) => {
          console.error('Overdue task stream error:', error);
          callbacks.onError?.(error);
          callbacks.onLoadingChange?.(false);
        }
      );

      // Store the unsubscribe function
      this.activeStreams.set(streamId, unsubscribe);
      
      return streamId;
    } catch (error) {
      console.error('Error setting up overdue task stream:', error);
      callbacks.onError?.(error instanceof Error ? error : new Error('Failed to setup stream'));
      callbacks.onLoadingChange?.(false);
      return '';
    }
  }

  /**
   * Unsubscribe from a specific stream
   */
  static unsubscribe(streamId: string): void {
    const unsubscribe = this.activeStreams.get(streamId);
    if (unsubscribe) {
      unsubscribe();
      this.activeStreams.delete(streamId);
    }
  }

  /**
   * Unsubscribe from all active streams
   */
  static unsubscribeAll(): void {
    this.activeStreams.forEach((unsubscribe) => {
      unsubscribe();
    });
    this.activeStreams.clear();
  }

  /**
   * Get the number of active streams
   */
  static getActiveStreamCount(): number {
    return this.activeStreams.size;
  }

  /**
   * Get all active stream IDs
   */
  static getActiveStreamIds(): string[] {
    return Array.from(this.activeStreams.keys());
  }
}
