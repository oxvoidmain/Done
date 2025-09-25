// Export all mock data
export * from './tasks';
export * from './goals';
export * from './users';
export * from './dashboard';
export * from './settings';

// Utility functions for working with user data
import { mockUsers } from './users';
import type { MockUser } from './users';

/**
 * Get a user by their ID
 */
export function getUserById(userId: string): MockUser | undefined {
  return mockUsers.find(user => user.id === userId);
}

/**
 * Get multiple users by their IDs
 */
export function getUsersByIds(userIds: string[]): MockUser[] {
  return mockUsers.filter(user => userIds.includes(user.id));
}

/**
 * Get user display information for createdBy field
 */
export function getCreatedByUser(userId: string): { name: string; avatar?: string } | undefined {
  const user = getUserById(userId);
  if (!user) return undefined;
  
  return {
    name: user.name,
    avatar: user.avatar
  };
}

/**
 * Get assigned users information
 */
export function getAssignedUsers(userIds: string[]): MockUser[] {
  return getUsersByIds(userIds);
} 