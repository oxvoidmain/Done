import type { Task, ApiResponse } from '$lib/shared/models';
import { db } from '$lib/core/firebase/firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';

import { FIREBASE_COLLECTIONS } from '$lib/shared/constants/firebase';

const COLLECTION_NAME = FIREBASE_COLLECTIONS.TASKS;

export class TaskService {

  static async getAllTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const tasksQuery = query(collection(db, COLLECTION_NAME));
      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          dueDate: data.dueDate?.toDate() || undefined,
          startedDate: data.startedDate?.toDate() || undefined,
          priority: data.priority || 'medium'
        });
      });
      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching all tasks:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch all tasks'
      };
    }
  }
  /**
   * Get all tasks for a specific user
   */
  static async getTasks(userId: string): Promise<ApiResponse<Task[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Get tasks where user is either creator or assignee
      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', 'array-contains', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          dueDate: data.dueDate?.toDate() || undefined,
          startedDate: data.startedDate?.toDate() || undefined,
          priority: data.priority || 'medium'
        });
      });

      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tasks'
      };
    }
  }

  /**
   * Get a single task by ID
   */
  static async getTask(id: string): Promise<ApiResponse<Task>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      const taskDoc = await getDoc(doc(db, COLLECTION_NAME, id));
      
      if (!taskDoc.exists()) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const data = taskDoc.data();
      const task: Task = {
        id: taskDoc.id,
        title: data.title,
        description: data.description || '',
        completed: data.completed || false,
        createdBy: data.createdBy,
        assignedTo: data.assignedTo || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        dueDate: data.dueDate?.toDate() || undefined,
        startedDate: data.startedDate?.toDate() || undefined,
        priority: data.priority || 'medium'
      };

      return {
        success: true,
        data: task
      };
    } catch (error) {
      console.error('Error fetching task:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch task'
      };
    }
  }

  /**
   * Create a new task
   */
  static async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Task>> {
    try {
      if (!task.title || !task.createdBy) {
        return {
          success: false,
          error: 'Title and createdBy are required'
        };
      }

      const taskData = {
        ...task,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      console.log('db', db);

      const docRef = await addDoc(collection(db, COLLECTION_NAME), taskData);
      
      const newTask: Task = {
        id: docRef.id,
        ...task,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        success: true,
        data: newTask,
        message: 'Task created successfully'
      };
    } catch (error) {
      console.error('Error creating task:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create task'
      };
    }
  }

  /**
   * Update an existing task
   */
  static async updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdBy' | 'assignedTo' | 'createdAt'>>): Promise<ApiResponse<Task>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      // First, get the existing task to ensure it exists and preserve userId
      const existingTask = await this.getTask(id);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

      // Return the updated task
      const updatedTask: Task = {
        ...existingTask.data,
        ...updates,
        updatedAt: new Date()
      };

      return {
        success: true,
        data: updatedTask,
        message: 'Task updated successfully'
      };
    } catch (error) {
      console.error('Error updating task:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update task'
      };
    }
  }

  /**
   * Delete a task
   */
  static async deleteTask(id: string): Promise<ApiResponse<void>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      // Check if task exists before deleting
      const existingTask = await this.getTask(id);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      await deleteDoc(doc(db, COLLECTION_NAME, id));

      return {
        success: true,
        message: 'Task deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting task:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete task'
      };
    }
  }

  /**
   * Get tasks by status (completed/incomplete)
   */
  static async getTasksByStatus(userId: string, completed: boolean): Promise<ApiResponse<Task[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', 'array-contains', userId),
        where('completed', '==', completed),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          dueDate: data.dueDate?.toDate() || undefined,
          startedDate: data.startedDate?.toDate() || undefined,
          priority: data.priority || 'medium'
        });
      });

      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching tasks by status:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tasks by status'
      };
    }
  }

  /**
   * Get tasks by priority
   */
  static async getTasksByPriority(userId: string, priority: 'low' | 'medium' | 'high'): Promise<ApiResponse<Task[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', 'array-contains', userId),
        where('priority', '==', priority),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          dueDate: data.dueDate?.toDate() || undefined,
          startedDate: data.startedDate?.toDate() || undefined,
          priority: data.priority || 'medium'
        });
      });

      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching tasks by priority:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch tasks by priority'
      };
    }
  }

  /**
   * Toggle task completion status
   */
  static async toggleTaskCompletion(id: string): Promise<ApiResponse<Task>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      const existingTask = await this.getTask(id);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const newCompletedStatus = !existingTask.data.completed;
      
      return await this.updateTask(id, { completed: newCompletedStatus });
    } catch (error) {
      console.error('Error toggling task completion:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle task completion'
      };
    }
  }
} 