import type { Goal, ApiResponse } from '$lib/shared/models';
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

const COLLECTION_NAME = FIREBASE_COLLECTIONS.GOALS;

export class GoalService {
  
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
   * Get all goals for a specific user
   */
  static async getGoals(userId: string): Promise<ApiResponse<Goal[]>> {
    try {
      if (!userId) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Get goals for the user
      const goalsQuery = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(goalsQuery);
      const goals: Goal[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        goals.push({
          id: doc.id,
          title: data.title,
          description: data.description || '',
          userId: data.userId || '',
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          targetDate: this.convertToDate(data.targetDate),
          progress: data.progress || 0,
          tasks: data.tasks || []
        });
      });

      return {
        success: true,
        data: goals
      };
    } catch (error) {
      console.error('Error fetching goals:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch goals'
      };
    }
  }

  /**
   * Get a single goal by ID
   */
  static async getGoal(id: string): Promise<ApiResponse<Goal>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Goal ID is required'
        };
      }

      const goalDoc = await getDoc(doc(db, COLLECTION_NAME, id));
      
      if (!goalDoc.exists()) {
        return {
          success: false,
          error: 'Goal not found'
        };
      }

      const data = goalDoc.data();
      const goal: Goal = {
        id: goalDoc.id,
        title: data.title,
        description: data.description || '',
        userId: data.userId || '',
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        targetDate: this.convertToDate(data.targetDate),
        progress: data.progress || 0,
        tasks: data.tasks || []
      };

      return {
        success: true,
        data: goal
      };
    } catch (error) {
      console.error('Error fetching goal:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch goal'
      };
    }
  }

  /**
   * Create a new goal
   */
  static async createGoal(goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Goal>> {
    try {
      if (!goal.title || !goal.userId) {
        return {
          success: false,
          error: 'Title and userId are required'
        };
      }

      const goalData = {
        ...goal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), goalData);
      
      const newGoal: Goal = {
        id: docRef.id,
        ...goal,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        success: true,
        data: newGoal,
        message: 'Goal created successfully'
      };
    } catch (error) {
      console.error('Error creating goal:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create goal'
      };
    }
  }

  /**
   * Update an existing goal
   */
  static async updateGoal(id: string, updates: Partial<Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>>): Promise<ApiResponse<Goal>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Goal ID is required'
        };
      }

      // First, get the existing goal to ensure it exists
      const existingGoal = await this.getGoal(id);
      if (!existingGoal.success || !existingGoal.data) {
        return {
          success: false,
          error: 'Goal not found'
        };
      }

      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

      // Return the updated goal
      const updatedGoal: Goal = {
        ...existingGoal.data,
        ...updates
      };

      return {
        success: true,
        data: updatedGoal,
        message: 'Goal updated successfully'
      };
    } catch (error) {
      console.error('Error updating goal:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update goal'
      };
    }
  }

  /**
   * Delete a goal
   */
  static async deleteGoal(id: string): Promise<ApiResponse<void>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Goal ID is required'
        };
      }

      // Check if goal exists before deleting
      const existingGoal = await this.getGoal(id);
      if (!existingGoal.success || !existingGoal.data) {
        return {
          success: false,
          error: 'Goal not found'
        };
      }

      await deleteDoc(doc(db, COLLECTION_NAME, id));

      return {
        success: true,
        message: 'Goal deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting goal:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete goal'
      };
    }
  }


  /**
   * Update goal progress
   */
  static async updateGoalProgress(id: string, progress: number): Promise<ApiResponse<Goal>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'Goal ID is required'
        };
      }

      if (progress < 0 || progress > 100) {
        return {
          success: false,
          error: 'Progress must be between 0 and 100'
        };
      }

      return await this.updateGoal(id, { progress });
    } catch (error) {
      console.error('Error updating goal progress:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update goal progress'
      };
    }
  }
} 