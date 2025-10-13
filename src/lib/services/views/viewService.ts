import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';
import { FIREBASE_COLLECTIONS } from '$lib/shared/constants/firebase';
import type { View, CreateViewRequest, UpdateViewRequest, ApiResponse } from '$lib/shared/models';

const COLLECTION_NAME = FIREBASE_COLLECTIONS.VIEWS;

export class ViewService {
  /**
   * Create a new view
   */
  static async createView(viewData: CreateViewRequest, userId: string): Promise<ApiResponse<View>> {
    try {
      if (!viewData.name || !userId) {
        return {
          success: false,
          error: 'View name and user ID are required'
        };
      }

      const viewDoc = {
        ...viewData,
        createdBy: userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isDefault: false,
        isShared: false
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), viewDoc);
      
      const newView: View = {
        id: docRef.id,
        ...viewData,
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
        isDefault: false,
        isShared: false
      };

      return {
        success: true,
        data: newView
      };
    } catch (error) {
      console.error('Error creating view:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create view'
      };
    }
  }

  /**
   * Get all views for a user
   */
  static async getUserViews(userId: string): Promise<ApiResponse<View[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Note: Removed orderBy to avoid composite index requirement
      // Sorting will be done in JavaScript instead
      const q = query(
        collection(db, COLLECTION_NAME),
        where('createdBy', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const views: View[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        views.push({
          id: doc.id,
          name: data.name,
          filters: data.filters || [],
          sort: data.sort || { field: 'dueDate', direction: 'asc' },
          createdBy: data.createdBy,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          isDefault: data.isDefault || false,
          isShared: data.isShared || false
        });
      });

      // Sort by createdAt in descending order (newest first)
      views.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return {
        success: true,
        data: views
      };
    } catch (error) {
      console.error('Error getting user views:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get views'
      };
    }
  }

  /**
   * Get a specific view by ID
   */
  static async getView(viewId: string): Promise<ApiResponse<View>> {
    try {
      if (!viewId) {
        return {
          success: false,
          error: 'View ID is required'
        };
      }

      const docRef = doc(db, COLLECTION_NAME, viewId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        return {
          success: false,
          error: 'View not found'
        };
      }

      const data = docSnap.data();
      const view: View = {
        id: docSnap.id,
        name: data.name,
        filters: data.filters || [],
        sort: data.sort || { field: 'dueDate', direction: 'asc' },
        createdBy: data.createdBy,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        isDefault: data.isDefault || false,
        isShared: data.isShared || false
      };

      return {
        success: true,
        data: view
      };
    } catch (error) {
      console.error('Error getting view:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get view'
      };
    }
  }

  /**
   * Update a view
   */
  static async updateView(viewId: string, updateData: UpdateViewRequest): Promise<ApiResponse<View>> {
    try {
      if (!viewId) {
        return {
          success: false,
          error: 'View ID is required'
        };
      }

      const docRef = doc(db, COLLECTION_NAME, viewId);
      
      const updateDocData = {
        ...updateData,
        updatedAt: serverTimestamp()
      };

      await updateDoc(docRef, updateDocData);

      // Get the updated view
      const result = await this.getView(viewId);
      return result;
    } catch (error) {
      console.error('Error updating view:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update view'
      };
    }
  }

  /**
   * Delete a view
   */
  static async deleteView(viewId: string): Promise<ApiResponse<void>> {
    try {
      if (!viewId) {
        return {
          success: false,
          error: 'View ID is required'
        };
      }

      const docRef = doc(db, COLLECTION_NAME, viewId);
      await deleteDoc(docRef);

      return {
        success: true
      };
    } catch (error) {
      console.error('Error deleting view:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete view'
      };
    }
  }

  /**
   * Get default views for a user (system-created views)
   */
  static async getDefaultViews(): Promise<ApiResponse<View[]>> {
    try {
      const defaultViews: View[] = [
        {
          id: 'default-all',
          name: 'All Tasks',
          filters: [],
          sort: { field: 'dueDate', direction: 'asc' },
          createdBy: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
          isDefault: true,
          isShared: false
        },
        {
          id: 'default-overdue',
          name: 'Overdue Tasks',
          filters: [
            { field: 'dueDate', operator: '<', value: 'today' },
            { field: 'status', operator: '!=', value: 'completed' }
          ],
          sort: { field: 'dueDate', direction: 'asc' },
          createdBy: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
          isDefault: true,
          isShared: false
        },
        {
          id: 'default-high-priority',
          name: 'High Priority',
          filters: [
            { field: 'priority', operator: '=', value: 'high' }
          ],
          sort: { field: 'dueDate', direction: 'asc' },
          createdBy: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
          isDefault: true,
          isShared: false
        },
        {
          id: 'default-active',
          name: 'Active Tasks',
          filters: [
            { field: 'status', operator: 'in', value: ['open', 'in_progress'] }
          ],
          sort: { field: 'dueDate', direction: 'asc' },
          createdBy: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
          isDefault: true,
          isShared: false
        }
      ];

      return {
        success: true,
        data: defaultViews
      };
    } catch (error) {
      console.error('Error getting default views:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get default views'
      };
    }
  }

  /**
   * Validate view filters
   */
  static validateFilters(filters: any[]): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!Array.isArray(filters)) {
      errors.push('Filters must be an array');
      return { isValid: false, errors };
    }

    filters.forEach((filter, index) => {
      if (!filter.field) {
        errors.push(`Filter ${index + 1}: Field is required`);
      }
      if (!filter.operator) {
        errors.push(`Filter ${index + 1}: Operator is required`);
      }
      if (filter.value === undefined || filter.value === null || filter.value === '') {
        errors.push(`Filter ${index + 1}: Value is required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Apply view filters to tasks (for client-side filtering)
   */
  static applyFiltersToTasks(tasks: any[], filters: any[]): any[] {
    if (!filters || filters.length === 0) {
      return tasks;
    }

    return tasks.filter(task => {
      return filters.every(filter => {
        const taskValue = task[filter.field];
        const filterValue = filter.value;

        switch (filter.operator) {
          case 'contains':
            return taskValue && taskValue.toString().toLowerCase().includes(filterValue.toLowerCase());
          case 'equals':
            return taskValue === filterValue;
          case 'not_equals':
            return taskValue !== filterValue;
          case '>=':
            return new Date(taskValue) >= new Date(filterValue);
          case '<=':
            return new Date(taskValue) <= new Date(filterValue);
          case 'in':
            return Array.isArray(filterValue) && filterValue.includes(taskValue);
          case 'is_null':
            return taskValue === null || taskValue === undefined;
          case 'is_not_null':
            return taskValue !== null && taskValue !== undefined;
          default:
            return true;
        }
      });
    });
  }

  /**
   * Sort tasks based on view sort configuration
   */
  static sortTasks(tasks: any[], sort: { field: string; direction: 'asc' | 'desc' }): any[] {
    if (!sort || !sort.field) {
      return tasks;
    }

    return [...tasks].sort((a, b) => {
      let aValue = a[sort.field];
      let bValue = b[sort.field];

      // Handle date fields
      if (sort.field.includes('Date') || sort.field === 'createdAt' || sort.field === 'updatedAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle priority field
      if (sort.field === 'priority') {
        const priorityOrder: Record<string, number> = { low: 1, medium: 2, high: 3 };
        aValue = priorityOrder[aValue] || 0;
        bValue = priorityOrder[bValue] || 0;
      }

      // Handle status field
      if (sort.field === 'status') {
        const statusOrder: Record<string, number> = { open: 1, in_progress: 2, completed: 3, archived: 4 };
        aValue = statusOrder[aValue] || 0;
        bValue = statusOrder[bValue] || 0;
      }

      if (aValue < bValue) {
        return sort.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sort.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
}
