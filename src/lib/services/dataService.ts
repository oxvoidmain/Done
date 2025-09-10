import { TaskService, UserService } from './index';
import type { Task, User, ApiResponse } from '$lib/shared/models';

// Utility functions for working with user data - now using real services
/**
 * Get a user by their ID
 */
export async function getUserById(userId: string): Promise<{ id: string; name: string; avatar?: string; role?: string; department?: string; isAdmin?: boolean } | undefined> {
  try {
    const userResult = await UserService.getUser(userId);
    if (userResult.success && userResult.data) {
      return {
        id: userResult.data.id,
        name: userResult.data.displayName || userResult.data.name,
        avatar: userResult.data.photoURL,
        role: userResult.data.role,
        department: userResult.data.department,
        isAdmin: userResult.data.isAdmin
      };
    }
    return undefined;
  } catch (error) {
    console.warn('Failed to fetch user info for:', userId, error);
    return undefined;
  }
}

/**
 * Get multiple users by their IDs
 */
export async function getUsersByIds(userIds: string[]): Promise<{ id: string; name: string; avatar?: string; role?: string; department?: string; isAdmin?: boolean }[]> {
  try {
    const users: { id: string; name: string; avatar?: string; role?: string; department?: string; isAdmin?: boolean }[] = [];
    
    // Fetch users in parallel
    const userPromises = userIds.map(async (userId) => {
      const userResult = await UserService.getUser(userId);
      if (userResult.success && userResult.data) {
        return {
          id: userId,
          name: userResult.data.displayName || userResult.data.name,
          avatar: userResult.data.photoURL,
          role: userResult.data.role,
          department: userResult.data.department,
          isAdmin: userResult.data.isAdmin
        };
      }
      return {
        id: userId,
        name: `User ${userId}`,
        avatar: undefined,
        role: 'Unknown',
        department: 'Unknown',
        isAdmin: false
      };
    });
    
    return await Promise.all(userPromises);
  } catch (error) {
    console.warn('Failed to fetch users info for:', userIds, error);
    // Return fallback data
    return userIds.map(userId => ({
      id: userId,
      name: `User ${userId}`,
      avatar: undefined,
      role: 'Unknown',
      department: 'Unknown',
      isAdmin: false
    }));
  }
}

/**
 * Get user display information for createdBy field
 */
export async function getCreatedByUser(userId: string): Promise<{ name: string; avatar?: string } | undefined> {
  const user = await getUserById(userId);
  if (!user) return undefined;
  
  return {
    name: user.name,
    avatar: user.avatar
  };
}

/**
 * Get assigned users information
 */
export async function getAssignedUsers(userIds: string[]): Promise<{ id: string; name: string; avatar?: string; role?: string; department?: string; isAdmin?: boolean }[]> {
  return getUsersByIds(userIds);
}

/**
 * Get recent tasks for dashboard
 */
export async function getRecentTasks(limit: number = 5): Promise<Task[]> {
  try {
    const result = await TaskService.getAllTasks();
    if (result.success && result.data) {
      // Sort by creation date and take the most recent
      return result.data
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);
    }
    return [];
  } catch (error) {
    console.warn('Failed to fetch recent tasks:', error);
    return [];
  }
}

/**
 * Get upcoming goals for dashboard (placeholder - implement when GoalService is ready)
 */
export async function getUpcomingGoals(limit: number = 5): Promise<any[]> {
  // This is a placeholder - implement when GoalService is ready
  return [];
} 