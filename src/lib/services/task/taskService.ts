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
  where 
} from 'firebase/firestore';

const COLLECTION_NAME = 'tasks';

export class TaskService {
  // static async getTasks(userId: string): Promise<ApiResponse<Task[]>> {

  // }

  // static async getTask(id: string): Promise<ApiResponse<Task>> {

  // }

  // static async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Task>> {

  // }

  // static async updateTask(id: string, updates: Partial<Task>): Promise<ApiResponse<Task>> {

  // }

  // static async deleteTask(id: string): Promise<ApiResponse<void>> {

  // }
} 