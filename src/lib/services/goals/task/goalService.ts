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
  where 
} from 'firebase/firestore';

import { FIREBASE_COLLECTIONS } from '$lib/shared/constants/firebase';

const COLLECTION_NAME = FIREBASE_COLLECTIONS.GOALS;

export class GoalService {
  // static async getGoals(userId: string): Promise<ApiResponse<Goal[]>> {

  // }

  // static async getGoal(id: string): Promise<ApiResponse<Goal>> {

  // }

  // static async createGoal(goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Goal>> {

  // }

  // static async updateGoal(id: string, updates: Partial<Goal>): Promise<ApiResponse<Goal>> {

  // }

  // static async deleteGoal(id: string): Promise<ApiResponse<void>> {

  // }
} 