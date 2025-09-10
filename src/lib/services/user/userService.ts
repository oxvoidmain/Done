import type { User, ApiResponse } from '$lib/shared/models';
import { db } from '$lib/core/firebase/firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc,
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

const COLLECTION_NAME = FIREBASE_COLLECTIONS.USERS;

export class UserService {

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
   * Get all users
   */
  static async getAllUsers(): Promise<ApiResponse<User[]>> {
    try {
      const usersQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(usersQuery);
      const users: User[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        users.push({
          id: doc.id,
          name: data.name,
          email: data.email,
          displayName: data.displayName || data.name,
          photoURL: data.photoURL || undefined,
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          role: data.role || 'User',
          department: data.department || 'General',
          isAdmin: data.isAdmin || false,
        });
      });

      return {
        success: true,
        data: users
      };
    } catch (error) {
      console.error('Error fetching all users:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch all users'
      };
    }
  }

  /**
   * Get a single user by ID
   */
  static async getUser(id: string): Promise<ApiResponse<User>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      const userDoc = await getDoc(doc(db, COLLECTION_NAME, id));
      
      if (!userDoc.exists()) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      const data = userDoc.data();
      const user: User = {
        id: userDoc.id,
        name: data.name,
        email: data.email,
        displayName: data.displayName || data.name,
        photoURL: data.photoURL || undefined,
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        role: data.role || 'User',
        department: data.department || 'General',
        isAdmin: data.isAdmin || false,
      };

      return {
        success: true,
        data: user
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user'
      };
    }
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<ApiResponse<User>> {
    try {
      if (!email) {
        return {
          success: false,
          error: 'Email is required'
        };
      }

      const usersQuery = query(
        collection(db, COLLECTION_NAME),
        where('email', '==', email)
      );
      const querySnapshot = await getDocs(usersQuery);
      
      if (querySnapshot.empty) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      const userDoc = querySnapshot.docs[0];
      const data = userDoc.data();
      const user: User = {
        id: userDoc.id,
        name: data.name,
        email: data.email,
        displayName: data.displayName || data.name,
        photoURL: data.photoURL || undefined,
        createdAt: this.convertToDate(data.createdAt) || new Date(),
        updatedAt: this.convertToDate(data.updatedAt) || new Date(),
        role: data.role || 'User',
        department: data.department || 'General',
        isAdmin: data.isAdmin || false,
      };

      return {
        success: true,
        data: user
      };
    } catch (error) {
      console.error('Error fetching user by email:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user by email'
      };
    }
  }

  /**
   * Create a new user
   */
  static async createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<User>> {
    try {
      if (!user.name || !user.email) {
        return {
          success: false,
          error: 'Name and email are required'
        };
      }

      // Check if user with this email already exists
      const existingUser = await this.getUserByEmail(user.email);
      if (existingUser.success && existingUser.data) {
        return {
          success: false,
          error: 'User with this email already exists'
        };
      }

      const userData = {
        ...user,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), userData);
      
      const newUser: User = {
        id: docRef.id,
        ...user,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        success: true,
        data: newUser,
        message: 'User created successfully'
      };
    } catch (error) {
      console.error('Error creating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create user'
      };
    }
  }
  /**
   * Create a new user by URL
   */
  static async createUserByURL(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>, id: string): Promise<ApiResponse<User>> {
    try {
      if (!user.name) {
        return {
          success: false,
          error: 'Name and email are required'
        };
      }

      // Check if user with this email already exists
      const existingUser = await this.getUser(id);
      if (existingUser.success && existingUser.data) {
        return {
          success: false,
          error: 'User with this id already exists'
        };
      }

      const userData = {
        ...user,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(db, COLLECTION_NAME, id), userData);
      
      const newUser: User = {
        id: id,
        ...user,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        success: true,
        data: newUser,
        message: 'User created successfully'
      };
    } catch (error) {
      console.error('Error creating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create user'
      };
    }
  }
  /**
   * Update an existing user
   */
  static async updateUser(id: string, updates: Partial<Omit<User, 'id' | 'email' | 'createdAt'>>): Promise<ApiResponse<User>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // First, get the existing user to ensure it exists
      const existingUser = await this.getUser(id);
      if (!existingUser.success || !existingUser.data) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      const updateData = {
        ...updates,
        updatedAt: serverTimestamp()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

      // Return the updated user
      const updatedUser: User = {
        ...existingUser.data,
        ...updates,
        updatedAt: new Date()
      };

      return {
        success: true,
        data: updatedUser,
        message: 'User updated successfully'
      };
    } catch (error) {
      console.error('Error updating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user'
      };
    }
  }

  /**
   * Delete a user
   */
  static async deleteUser(id: string): Promise<ApiResponse<void>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      // Check if user exists before deleting
      const existingUser = await this.getUser(id);
      if (!existingUser.success || !existingUser.data) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      await deleteDoc(doc(db, COLLECTION_NAME, id));

      return {
        success: true,
        message: 'User deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete user'
      };
    }
  }

  /**
   * Get users by department
   */
  static async getUsersByDepartment(department: string): Promise<ApiResponse<User[]>> {
    try {
      if (!department) {
        return {
          success: false,
          error: 'Department is required'
        };
      }

      const usersQuery = query(
        collection(db, COLLECTION_NAME),
        where('department', '==', department),
        orderBy('name', 'asc')
      );
      const querySnapshot = await getDocs(usersQuery);
      const users: User[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        users.push({
          id: doc.id,
          name: data.name,
          email: data.email,
          displayName: data.displayName || data.name,
          photoURL: data.photoURL || undefined,
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          role: data.role || 'User',
          department: data.department || 'General',
          isAdmin: data.isAdmin || false,
        });
      });

      return {
        success: true,
        data: users
      };
    } catch (error) {
      console.error('Error fetching users by department:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by department'
      };
    }
  }

  /**
   * Get users by role
   */
  static async getUsersByRole(role: string): Promise<ApiResponse<User[]>> {
    try {
      if (!role) {
        return {
          success: false,
          error: 'Role is required'
        };
      }

      const usersQuery = query(
        collection(db, COLLECTION_NAME),
        where('role', '==', role),
        orderBy('name', 'asc')
      );
      const querySnapshot = await getDocs(usersQuery);
      const users: User[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        users.push({
          id: doc.id,
          name: data.name,
          email: data.email,
          displayName: data.displayName || data.name,
          photoURL: data.photoURL || undefined,
          createdAt: this.convertToDate(data.createdAt) || new Date(),
          updatedAt: this.convertToDate(data.updatedAt) || new Date(),
          role: data.role || 'User',
          department: data.department || 'General',
          isAdmin: data.isAdmin || false,
        });
      });

      return {
        success: true,
        data: users
      };
    } catch (error) {
      console.error('Error fetching users by role:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users by role'
      };
    }
  }

  /**
   * Search users by name or email
   */
  static async searchUsers(searchTerm: string): Promise<ApiResponse<User[]>> {
    try {
      if (!searchTerm || searchTerm.trim().length < 2) {
        return {
          success: false,
          error: 'Search term must be at least 2 characters long'
        };
      }

      const term = searchTerm.toLowerCase().trim();
      
      // Get all users and filter by search term
      const allUsers = await this.getAllUsers();
      if (!allUsers.success || !allUsers.data) {
        return {
          success: false,
          error: allUsers.error || 'Failed to fetch users for search'
        };
      }

      const filteredUsers = allUsers.data.filter(user => 
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        (user.displayName && user.displayName.toLowerCase().includes(term)) ||
        user.department.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term) ||
        user.isAdmin.toString().toLowerCase().includes(term)
      );

      return {
        success: true,
        data: filteredUsers
      };
    } catch (error) {
      console.error('Error searching users:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search users'
      };
    }
  }

  /**
   * Update user profile (photo, display name, etc.)
   */
  static async updateUserProfile(id: string, profileUpdates: {
    displayName?: string;
    photoURL?: string;
    department?: string;
    role?: string;
  }): Promise<ApiResponse<User>> {
    try {
      if (!id) {
        return {
          success: false,
          error: 'User ID is required'
        };
      }

      return await this.updateUser(id, profileUpdates);
    } catch (error) {
      console.error('Error updating user profile:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user profile'
      };
    }
  }

  /**
   * Get user statistics (count by department, role, etc.)
   */
static async getUserStatistics(): Promise<ApiResponse<{
    totalUsers: number;
    byDepartment: Record<string, number>;
    byRole: Record<string, number>;
    byIsAdmin: Record<string, number>;
  }>> {
    try {
      const allUsers = await this.getAllUsers();
      if (!allUsers.success || !allUsers.data) {
        return {
          success: false,
          error: allUsers.error || 'Failed to fetch users for statistics'
        };
      }

      const users = allUsers.data;
      const byDepartment: Record<string, number> = {};
      const byRole: Record<string, number> = {};
      const byIsAdmin: Record<string, number> = {};

      users.forEach(user => {
        // Count by department
        byDepartment[user.department] = (byDepartment[user.department] || 0) + 1;
        
        // Count by role
        byRole[user.role] = (byRole[user.role] || 0) + 1;

        // Count by isAdmin
        byIsAdmin[user.isAdmin.toString()] = (byIsAdmin[user.isAdmin.toString()] || 0) + 1;
      });

      return {
        success: true,
        data: {
          totalUsers: users.length,
          byDepartment,
          byRole,
          byIsAdmin
        } as {
          totalUsers: number;
          byDepartment: Record<string, number>;
          byRole: Record<string, number>;
          byIsAdmin: Record<string, number>;
        }
      };
    } catch (error) {
      console.error('Error fetching user statistics:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user statistics'
      };
    }
  }
}
