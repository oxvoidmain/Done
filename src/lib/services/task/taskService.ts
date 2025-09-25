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
import { tasks, taskStore } from '$lib/stores/taskStore';

import { FIREBASE_COLLECTIONS } from '$lib/shared/constants/firebase';

const COLLECTION_NAME = FIREBASE_COLLECTIONS.TASKS;

export class TaskService {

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

  static async getAllTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('orderId', 'desc')
      );
      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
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
        orderBy('orderId', 'desc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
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
        orderId: data.orderId,
        title: data.title,
        description: data.description || '',
        completed: data.completed || false,
        status: data.status || 'Not Started',
        createdBy: data.createdBy,
        assignedTo: data.assignedTo || [],
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        dueDate: this.convertToDate(data.dueDate),
        startedDate: this.convertToDate(data.startedDate),
        dateCompleted: this.convertToDate(data.dateCompleted),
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
 * Get a single task by ID
 */
  static async getTaskByIdAndUserId(id: string, userId: string): Promise<ApiResponse<Task>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      const taskQuery = query(collection(db, COLLECTION_NAME), where('createdBy', '==', userId));
      const querySnapshot = await getDocs(taskQuery);
      const taskDoc = querySnapshot.docs.find(doc => doc.id === id);
      
      if (!taskDoc) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const data = taskDoc.data();
      const task: Task = {
        id: taskDoc.id,
        orderId: data.orderId,
        title: data.title,
        description: data.description || '',
        completed: data.completed || false,
        status: data.status || 'Not Started',
        createdBy: data.createdBy,
        assignedTo: data.assignedTo || [],
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        dueDate: this.convertToDate(data.dueDate),
        startedDate: this.convertToDate(data.startedDate),
        dateCompleted: this.convertToDate(data.dateCompleted),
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
 * Get a single task by ID
 */
  static async getTaskByOrderIdAndUserId(orderId: number, userId: string): Promise<ApiResponse<Task>> {
    try {
      if (!orderId) {
        return {
          success: false,
          error: 'Task order ID is required'
        };
      }

      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      const taskQuery = query(collection(db, COLLECTION_NAME), where('createdBy', '==', userId));
      const querySnapshot = await getDocs(taskQuery);
      const taskDoc = querySnapshot.docs.find(doc => doc.data().orderId === orderId);
      
      if (!taskDoc) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const data = taskDoc.data();
      const task: Task = {
        id: taskDoc.id,
        orderId: data.orderId,
        title: data.title,
        description: data.description || '',
        completed: data.completed || false,
        status: data.status || 'Not Started',
        createdBy: data.createdBy,
        assignedTo: data.assignedTo || [],
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        dueDate: this.convertToDate(data.dueDate),
        startedDate: this.convertToDate(data.startedDate),
        dateCompleted: this.convertToDate(data.dateCompleted),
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
   * Create a new task with optimistic updates
   */
  static async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'orderId'>): Promise<ApiResponse<Task>> {
    try {
      if (!task.title || !task.createdBy) {
        return {
          success: false,
          error: 'Title and createdBy are required'
        };
      }

      // Set user action flag to prevent loading indicator
      taskStore.setUserActionInProgress(true);

      // Get count of tasks created by this user to auto-generate orderId
      const userTasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('createdBy', '==', task.createdBy)
      );
      const userTasksSnapshot = await getDocs(userTasksQuery);
      const orderId = userTasksSnapshot.size + 1;

      // Create optimistic task for immediate UI update
      const optimisticTask: Task = {
        id: `temp-${Date.now()}`, // Temporary ID
        ...task,
        orderId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Optimistically add to store for immediate UI feedback
      tasks.update(currentTasks => [optimisticTask, ...currentTasks]);

      // Trigger enhancement of tasks with user data
      taskStore.triggerEnhancement();

      const taskData = {
        ...task,
        orderId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), taskData);
      
      const newTask: Task = {
        id: docRef.id,
        ...task,
        orderId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Remove optimistic task and add real task
      tasks.update(currentTasks => {
        const filtered = currentTasks.filter(t => t.id !== optimisticTask.id);
        return [newTask, ...filtered];
      });

      // Trigger enhancement after adding real task
      taskStore.triggerEnhancement();

      return {
        success: true,
        data: newTask,
        message: 'Task created successfully'
      };
    } catch (error) {
      console.error('Error creating task:', error);
      
      // Remove optimistic task on error
      tasks.update(currentTasks => 
        currentTasks.filter(t => !t.id.startsWith('temp-'))
      );

      // Trigger enhancement after removing optimistic task
      taskStore.triggerEnhancement();
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create task'
      };
    } finally {
      // Clear user action flag
      taskStore.setUserActionInProgress(false);
    }
  }

  /**
   * Update an existing task with optimistic updates
   */
  static async updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdBy' | 'assignedTo' | 'createdAt'>>): Promise<ApiResponse<Task>> {
    let existingTask: any = null;
    
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      // Set user action flag to prevent loading indicator
      taskStore.setUserActionInProgress(true);

      // First, get the existing task to ensure it exists and preserve userId
      existingTask = await this.getTask(id);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      // Create optimistic update
      const optimisticTask: Task = {
        ...existingTask.data,
        ...updates,
        updatedAt: new Date()
      };

      // Optimistically update the store
      tasks.update(currentTasks => 
        currentTasks.map(task => 
          task.id === id ? optimisticTask : task
        )
      );

      // Trigger enhancement of tasks with user data
      taskStore.triggerEnhancement();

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
      
      // Revert optimistic update on error
      tasks.update(currentTasks => 
        currentTasks.map(task => 
          task.id === id ? existingTask.data! : task
        )
      );

      // Trigger enhancement after reverting
      taskStore.triggerEnhancement();
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update task'
      };
    } finally {
      // Clear user action flag
      taskStore.setUserActionInProgress(false);
    }
  }

  /**
   * Update task order IDs for drag and drop reordering
   */
  static async updateTaskOrder(taskId: string, newOrderId: number): Promise<ApiResponse<Task>> {
    try {
      if (!taskId) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      // First, get the existing task to ensure it exists
      const existingTask = await this.getTask(taskId);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const updateData = {
        orderId: newOrderId,
        updatedAt: serverTimestamp()
      };

      await updateDoc(doc(db, COLLECTION_NAME, taskId), updateData);

      // Return the updated task
      const updatedTask: Task = {
        ...existingTask.data,
        orderId: newOrderId,
        updatedAt: new Date()
      };

      return {
        success: true,
        data: updatedTask,
        message: 'Task order updated successfully'
      };
    } catch (error) {
      console.error('Error updating task order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update task order'
      };
    }
  }

  /**
   * Swap order IDs between two tasks
   */
  static async swapTaskOrder(taskId1: string, taskId2: string, userId: string): Promise<ApiResponse<void>> {
    try {
      if (!taskId1 || !taskId2) {
        return {
          success: false,
          error: 'Both task IDs are required'
        };
      }

      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Get both tasks
      const [task1Result, task2Result] = await Promise.all([
        this.getTaskByIdAndUserId(taskId1, userId),
        this.getTaskByIdAndUserId(taskId2, userId)
      ]);

      if (!task1Result.success || !task1Result.data) {
        return {
          success: false,
          error: 'First task not found'
        };
      }

      if (!task2Result.success || !task2Result.data) {
        return {
          success: false,
          error: 'Second task not found'
        };
      }

      const task1OrderId = task1Result.data.orderId;
      const task2OrderId = task2Result.data.orderId;
      let tasks = []
      if(task1OrderId < task2OrderId){
        console.log('task1OrderId < task2OrderId');
        for(let taskOrderid = task2OrderId ; taskOrderid > task1OrderId ; taskOrderid--){
          const task = await this.getTaskByOrderIdAndUserId(taskOrderid, userId);
          if(task.success && task.data){
            tasks.push(task.data);
          }
        }
        console.log('tasks', tasks);
        for(let i = 0; i < tasks.length; i++){
          await updateDoc(doc(db, COLLECTION_NAME, tasks[i].id), { orderId: task2OrderId - 1 - i, updatedAt: serverTimestamp() });
        }
        await updateDoc(doc(db, COLLECTION_NAME, taskId1), { orderId: task2OrderId, updatedAt: serverTimestamp() });
      } else {
        console.log('task1OrderId > task2OrderId');
        for(let taskOrderid = task2OrderId ; taskOrderid < task1OrderId ; taskOrderid++){
          const task = await this.getTaskByOrderIdAndUserId(taskOrderid, userId);
          if(task.success && task.data){
            tasks.push(task.data);
          }
        }
        console.log('tasks', tasks);
        for(let i = 0; i < tasks.length; i++){
          await updateDoc(doc(db, COLLECTION_NAME, tasks[i].id), { orderId: task2OrderId + i + 1, updatedAt: serverTimestamp() });
        }
        await updateDoc(doc(db, COLLECTION_NAME, taskId1), { orderId: task2OrderId, updatedAt: serverTimestamp() });
      }

      return {
        success: true,
        message: 'Task order swapped successfully'
      };
    } catch (error) {
      console.error('Error swapping task order:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to swap task order'
      };
    }
  }

  /**
   * Delete a task with optimistic updates
   */
  static async deleteTask(id: string): Promise<ApiResponse<void>> {
    let existingTask: any = null;
    
    try {
      if (!id) {
        return {
          success: false,
          error: 'Task ID is required'
        };
      }

      // Check if task exists before deleting
      existingTask = await this.getTask(id);
      if (!existingTask.success || !existingTask.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      // Optimistically remove from store
      tasks.update(currentTasks => 
        currentTasks.filter(task => task.id !== id)
      );

      // Trigger enhancement of tasks with user data
      taskStore.triggerEnhancement();

      await deleteDoc(doc(db, COLLECTION_NAME, id));

      return {
        success: true,
        message: 'Task deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting task:', error);
      
      // Revert optimistic deletion on error
      if (existingTask && existingTask.success && existingTask.data) {
        tasks.update(currentTasks => [existingTask.data!, ...currentTasks]);
        
        // Trigger enhancement after reverting
        taskStore.triggerEnhancement();
      }
      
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
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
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
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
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
      
      // If marking as completed, set the dateCompleted to today's date (date-only)
      // If marking as incomplete, clear the dateCompleted
      const updateData: any = { completed: newCompletedStatus };
      if (newCompletedStatus) {
        // Set dateCompleted to today's date (date-only, no time)
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to start of day
        updateData.dateCompleted = today;
      } else {
        // Clear dateCompleted when marking as incomplete
        updateData.dateCompleted = null;
      }
      
      return await this.updateTask(id, updateData);
    } catch (error) {
      console.error('Error toggling task completion:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle task completion'
      };
    }
  }

  /**
   * Get overdue tasks for a specific user
   * Tasks are considered overdue if they have a due date in the past and are not completed
   */
  static async getOverdueTasks(userId: string): Promise<ApiResponse<Task[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Get current date as a timestamp for comparison
      const now = new Date();
      
      const tasksQuery = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', 'array-contains', userId),
        where('completed', '==', false),
        where('dueDate', '<', now),
        orderBy('dueDate', 'asc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium'
        });
      });

      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching overdue tasks:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch overdue tasks'
      };
    }
  }

  /**
   * Get high priority tasks for a specific user
   */
  static async getHighPriorityTasks(userId: string): Promise<ApiResponse<Task[]>> {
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
        where('priority', '==', 'high'),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(tasksQuery);
      const tasks: Task[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          orderId: data.orderId ?? 0,
          title: data.title,
          description: data.description || '',
          completed: data.completed || false,
          status: data.status || 'Not Started',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium'
        });
      });

      return {
        success: true,
        data: tasks
      };
    } catch (error) {
      console.error('Error fetching high priority tasks:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch high priority tasks'
      };
    }
  }
} 