import type { 
  BusinessTask, 
  BusinessApiResponse,
  UIBusinessTask
} from '$lib/shared/models/business';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';
import { BusinessService } from './businessService';
import { PermissionService } from './permissionService';

export class BusinessTaskService {
  private static readonly BUSINESSES_COLLECTION = 'businesses';
  private static readonly TASKS_COLLECTION = 'businessTasks';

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

  /**
   * Create a new business task with visibility logic
   * Endpoint: POST /businesses/{businessId}/tasks
   */
  static async createBusinessTask(
    businessId: string, 
    taskData: Omit<BusinessTask, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>
  ): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      if (!businessId) {
        return {
          success: false,
          error: 'Business ID is required'
        };
      }

      if (!taskData.title || !taskData.createdBy) {
        return {
          success: false,
          error: 'Title and createdBy are required'
        };
      }

      // Validate business exists
      const businessResult = await BusinessService.getBusiness(businessId);
      if (!businessResult.success) {
        return {
          success: false,
          error: 'Business not found'
        };
      }

      // Check if user has permission to create tasks in this business
      const canCreate = await PermissionService.checkBusinessPermission(
        businessId, 
        taskData.createdBy, 
        'business'
      );
      
      if (!canCreate) {
        return {
          success: false,
          error: 'Insufficient permissions to create tasks in this business'
        };
      }

      // Validate team access if teamId is provided
      if (taskData.teamId) {
        const teamResult = await BusinessService.getTeam(businessId, taskData.teamId);
        if (!teamResult.success) {
          return {
            success: false,
            error: 'Team not found or access denied'
          };
        }
      }

      const taskRef = doc(collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION));
      const task: BusinessTask = {
        id: taskRef.id,
        businessId,
        ...taskData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await setDoc(taskRef, task);
      
      return { 
        success: true, 
        data: task,
        message: 'Task created successfully'
      };
    } catch (error) {
      console.error('Error creating business task:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create business task' 
      };
    }
  }

  /**
   * Get a single business task by ID with visibility logic
   * Endpoint: GET /businesses/{businessId}/tasks/{taskId}
   */
  static async getBusinessTask(
    businessId: string, 
    taskId: string, 
    userId: string
  ): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      if (!businessId || !taskId || !userId) {
        return {
          success: false,
          error: 'Business ID, Task ID, and User ID are required'
        };
      }

      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      const taskSnap = await getDoc(taskRef);
      
      if (!taskSnap.exists()) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const taskData = taskSnap.data();
      const task: BusinessTask = {
        id: taskSnap.id,
        businessId,
        title: taskData.title,
        description: taskData.description || '',
        createdBy: taskData.createdBy,
        assignedTo: taskData.assignedTo || [],
        teamId: taskData.teamId,
        visibility: taskData.visibility || 'private',
        createdAt: this.convertToDate(taskData.createdAt) || new Date(),
        updatedAt: this.convertToDate(taskData.updatedAt) || new Date(),
        dueDate: this.convertToDate(taskData.dueDate),
        startedDate: this.convertToDate(taskData.startedDate),
        dateCompleted: this.convertToDate(taskData.dateCompleted),
        priority: taskData.priority || 'medium',
        status: taskData.status || 'not-started'
      };

      // Check visibility permissions
      const canView = await PermissionService.canViewTask(businessId, userId, task);
      if (!canView) {
        return {
          success: false,
          error: 'Access denied: insufficient permissions to view this task'
        };
      }

      return { 
        success: true, 
        data: task 
      };
    } catch (error) {
      console.error('Error getting business task:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get business task' 
      };
    }
  }

  /**
   * Update a business task with permission checks
   * Endpoint: PUT /businesses/{businessId}/tasks/{taskId}
   */
  static async updateBusinessTask(
    businessId: string, 
    taskId: string, 
    updates: Partial<Omit<BusinessTask, 'id' | 'businessId' | 'createdAt'>>,
    userId: string
  ): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      if (!businessId || !taskId || !userId) {
        return {
          success: false,
          error: 'Business ID, Task ID, and User ID are required'
        };
      }

      // First get the existing task to check permissions
      const existingTaskResult = await this.getBusinessTask(businessId, taskId, userId);
      if (!existingTaskResult.success || !existingTaskResult.data) {
        return existingTaskResult;
      }

      const existingTask = existingTaskResult.data;

      // Check if user can edit this task
      const canEdit = await this.canEditTask(businessId, userId, existingTask);
      if (!canEdit) {
        return {
          success: false,
          error: 'Access denied: insufficient permissions to edit this task'
        };
      }

      // Validate team access if teamId is being updated
      if (updates.teamId && updates.teamId !== existingTask.teamId) {
        const teamResult = await BusinessService.getTeam(businessId, updates.teamId);
        if (!teamResult.success) {
          return {
            success: false,
            error: 'Team not found or access denied'
          };
        }
      }

      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };
      
      await updateDoc(taskRef, updateData);
      
      // Return the updated task
      const updatedTask: BusinessTask = {
        ...existingTask,
        ...updates,
        updatedAt: new Date()
      };
      
      return { 
        success: true, 
        data: updatedTask,
        message: 'Task updated successfully'
      };
    } catch (error) {
      console.error('Error updating business task:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to update business task' 
      };
    }
  }

  /**
   * Delete a business task with permission checks
   * Endpoint: DELETE /businesses/{businessId}/tasks/{taskId}
   */
  static async deleteBusinessTask(
    businessId: string, 
    taskId: string, 
    userId: string
  ): Promise<BusinessApiResponse<void>> {
    try {
      if (!businessId || !taskId || !userId) {
        return {
          success: false,
          error: 'Business ID, Task ID, and User ID are required'
        };
      }

      // First get the existing task to check permissions
      const existingTaskResult = await this.getBusinessTask(businessId, taskId, userId);
      if (!existingTaskResult.success) {
        return {
          success: false,
          error: existingTaskResult.error
        };
      }
      
      if (!existingTaskResult.data) {
        return {
          success: false,
          error: 'Task not found'
        };
      }

      const existingTask = existingTaskResult.data;

      // Check if user can delete this task
      const canDelete = await this.canDeleteTask(businessId, userId, existingTask);
      if (!canDelete) {
        return {
          success: false,
          error: 'Access denied: insufficient permissions to delete this task'
        };
      }

      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      await deleteDoc(taskRef);
      
      return { 
        success: true,
        message: 'Task deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting business task:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to delete business task' 
      };
    }
  }

  /**
   * Get all business tasks with visibility filtering
   * Endpoint: GET /businesses/{businessId}/tasks
   */
  static async getBusinessTasks(
    businessId: string, 
    userId: string,
    teamId?: string,
    visibility?: 'private' | 'team' | 'business'
  ): Promise<BusinessApiResponse<BusinessTask[]>> {
    try {
      if (!businessId || !userId) {
        return {
          success: false,
          error: 'Business ID and User ID are required'
        };
      }

      const tasksRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION);
      let q = query(tasksRef, orderBy('createdAt', 'desc'));
      
      // Filter by team if specified
      if (teamId) {
        q = query(tasksRef, where('teamId', '==', teamId), orderBy('createdAt', 'desc'));
      }

      // Filter by visibility if specified
      if (visibility) {
        q = query(tasksRef, where('visibility', '==', visibility), orderBy('createdAt', 'desc'));
      }
      
      const tasksSnap = await getDocs(q);
      
      const tasks: BusinessTask[] = [];
      tasksSnap.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          businessId,
          title: data.title,
          description: data.description || '',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          teamId: data.teamId,
          visibility: data.visibility || 'private',
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium',
          status: data.status || 'not-started'
        });
      });

      // Filter tasks based on user permissions
      const filteredTasks: BusinessTask[] = [];
      for (const task of tasks) {
        const canView = await PermissionService.canViewTask(businessId, userId, task);
        if (canView) {
          filteredTasks.push(task);
        }
      }
      
      return { 
        success: true, 
        data: filteredTasks 
      };
    } catch (error) {
      console.error('Error getting business tasks:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get business tasks' 
      };
    }
  }

  /**
   * Get tasks by status with visibility filtering
   */
  static async getBusinessTasksByStatus(
    businessId: string,
    userId: string,
    status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused',
    teamId?: string
  ): Promise<BusinessApiResponse<BusinessTask[]>> {
    try {
      if (!businessId || !userId) {
        return {
          success: false,
          error: 'Business ID and User ID are required'
        };
      }

      const tasksRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION);
      let q = query(
        tasksRef, 
        where('status', '==', status),
        orderBy('createdAt', 'desc')
      );
      
      if (teamId) {
        q = query(
          tasksRef, 
          where('status', '==', status),
          where('teamId', '==', teamId),
          orderBy('createdAt', 'desc')
        );
      }
      
      const tasksSnap = await getDocs(q);
      
      const tasks: BusinessTask[] = [];
      tasksSnap.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          businessId,
          title: data.title,
          description: data.description || '',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          teamId: data.teamId,
          visibility: data.visibility || 'private',
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium',
          status: data.status || 'not-started'
        });
      });

      // Filter tasks based on user permissions
      const filteredTasks: BusinessTask[] = [];
      for (const task of tasks) {
        const canView = await PermissionService.canViewTask(businessId, userId, task);
        if (canView) {
          filteredTasks.push(task);
        }
      }
      
      return { 
        success: true, 
        data: filteredTasks 
      };
    } catch (error) {
      console.error('Error getting business tasks by status:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get business tasks by status' 
      };
    }
  }

  /**
   * Get tasks by priority with visibility filtering
   */
  static async getBusinessTasksByPriority(
    businessId: string,
    userId: string,
    priority: 'low' | 'medium' | 'high',
    teamId?: string
  ): Promise<BusinessApiResponse<BusinessTask[]>> {
    try {
      if (!businessId || !userId) {
        return {
          success: false,
          error: 'Business ID and User ID are required'
        };
      }

      const tasksRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION);
      let q = query(
        tasksRef, 
        where('priority', '==', priority),
        orderBy('createdAt', 'desc')
      );
      
      if (teamId) {
        q = query(
          tasksRef, 
          where('priority', '==', priority),
          where('teamId', '==', teamId),
          orderBy('createdAt', 'desc')
        );
      }
      
      const tasksSnap = await getDocs(q);
      
      const tasks: BusinessTask[] = [];
      tasksSnap.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          businessId,
          title: data.title,
          description: data.description || '',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          teamId: data.teamId,
          visibility: data.visibility || 'private',
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium',
          status: data.status || 'not-started'
        });
      });

      // Filter tasks based on user permissions
      const filteredTasks: BusinessTask[] = [];
      for (const task of tasks) {
        const canView = await PermissionService.canViewTask(businessId, userId, task);
        if (canView) {
          filteredTasks.push(task);
        }
      }
      
      return { 
        success: true, 
        data: filteredTasks 
      };
    } catch (error) {
      console.error('Error getting business tasks by priority:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get business tasks by priority' 
      };
    }
  }

  /**
   * Toggle task completion status
   */
  static async toggleTaskCompletion(
    businessId: string,
    taskId: string,
    userId: string
  ): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      if (!businessId || !taskId || !userId) {
        return {
          success: false,
          error: 'Business ID, Task ID, and User ID are required'
        };
      }

      // Get existing task
      const existingTaskResult = await this.getBusinessTask(businessId, taskId, userId);
      if (!existingTaskResult.success || !existingTaskResult.data) {
        return existingTaskResult;
      }

      const existingTask = existingTaskResult.data;

      // Check if user can edit this task
      const canEdit = await this.canEditTask(businessId, userId, existingTask);
      if (!canEdit) {
        return {
          success: false,
          error: 'Access denied: insufficient permissions to edit this task'
        };
      }

      const newStatus = existingTask.status === 'completed' ? 'in-progress' : 'completed';
      const updateData: any = { 
        status: newStatus,
        updatedAt: serverTimestamp()
      };

      // If marking as completed, set the dateCompleted to today's date
      if (newStatus === 'completed') {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to start of day
        updateData.dateCompleted = today;
      } else {
        // Clear dateCompleted when marking as incomplete
        updateData.dateCompleted = null;
      }

      return await this.updateBusinessTask(businessId, taskId, updateData, userId);
    } catch (error) {
      console.error('Error toggling task completion:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to toggle task completion'
      };
    }
  }

  /**
   * Get overdue tasks for a business
   */
  static async getOverdueBusinessTasks(
    businessId: string,
    userId: string,
    teamId?: string
  ): Promise<BusinessApiResponse<BusinessTask[]>> {
    try {
      if (!businessId || !userId) {
        return {
          success: false,
          error: 'Business ID and User ID are required'
        };
      }

      const now = new Date();
      const tasksRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION);
      let q = query(
        tasksRef, 
        where('status', '!=', 'completed'),
        where('dueDate', '<', now),
        orderBy('dueDate', 'asc')
      );
      
      if (teamId) {
        q = query(
          tasksRef, 
          where('status', '!=', 'completed'),
          where('dueDate', '<', now),
          where('teamId', '==', teamId),
          orderBy('dueDate', 'asc')
        );
      }
      
      const tasksSnap = await getDocs(q);
      
      const tasks: BusinessTask[] = [];
      tasksSnap.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          businessId,
          title: data.title,
          description: data.description || '',
          createdBy: data.createdBy,
          assignedTo: data.assignedTo || [],
          teamId: data.teamId,
          visibility: data.visibility || 'private',
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          dueDate: this.convertToDate(data.dueDate),
          startedDate: this.convertToDate(data.startedDate),
          dateCompleted: this.convertToDate(data.dateCompleted),
          priority: data.priority || 'medium',
          status: data.status || 'not-started'
        });
      });

      // Filter tasks based on user permissions
      const filteredTasks: BusinessTask[] = [];
      for (const task of tasks) {
        const canView = await PermissionService.canViewTask(businessId, userId, task);
        if (canView) {
          filteredTasks.push(task);
        }
      }
      
      return { 
        success: true, 
        data: filteredTasks 
      };
    } catch (error) {
      console.error('Error getting overdue business tasks:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to get overdue business tasks' 
      };
    }
  }

  /**
   * Check if user can edit a task
   */
  private static async canEditTask(
    businessId: string,
    userId: string,
    task: BusinessTask
  ): Promise<boolean> {
    try {
      // Task creator can always edit their own tasks
      if (task.createdBy === userId) {
        return true;
      }

      // Assigned users can edit tasks assigned to them
      if (task.assignedTo.includes(userId)) {
        return true;
      }

      // Check team permissions if task is team-scoped
      if (task.teamId) {
        const canEditTeam = await PermissionService.checkTeamPermission(
          businessId,
          userId,
          task.teamId,
          'edit'
        );
        if (canEditTeam) {
          return true;
        }
      }

      // Check business permissions
      const canEditBusiness = await PermissionService.checkBusinessPermission(
        businessId,
        userId,
        'business'
      );

      return canEditBusiness;
    } catch (error) {
      console.error('Error checking edit permissions:', error);
      return false;
    }
  }

  /**
   * Check if user can delete a task
   */
  private static async canDeleteTask(
    businessId: string,
    userId: string,
    task: BusinessTask
  ): Promise<boolean> {
    try {
      // Task creator can always delete their own tasks
      if (task.createdBy === userId) {
        return true;
      }

      // Check team permissions if task is team-scoped
      if (task.teamId) {
        const canDeleteTeam = await PermissionService.checkTeamPermission(
          businessId,
          userId,
          task.teamId,
          'delete'
        );
        if (canDeleteTeam) {
          return true;
        }
      }

      // Check business permissions
      const canDeleteBusiness = await PermissionService.checkBusinessPermission(
        businessId,
        userId,
        'business'
      );

      return canDeleteBusiness;
    } catch (error) {
      console.error('Error checking delete permissions:', error);
      return false;
    }
  }
}
