# Mock Data

This directory contains mock data for development and testing purposes.

## Structure

- `users.ts` - Mock user data with IDs, names, roles, and departments
- `tasks.ts` - Mock task data with createdBy and assignedTo fields
- `goals.ts` - Mock goal data with createdBy and assignedTo fields
- `dashboard.ts` - Mock dashboard data with createdBy and assignedTo fields
- `index.ts` - Exports and utility functions

## User Data

Each user has the following structure:
```typescript
interface MockUser {
  id: string;           // Unique user identifier (e.g., 'user-1')
  name: string;         // User's display name
  avatar?: string;      // Optional avatar URL
  email?: string;       // User's email address
  role?: string;        // User's role in the organization
  department?: string;  // User's department
}
```

## Task and Goal Data

Tasks and goals include `createdBy` and `assignedTo` fields:

- `createdBy`: User ID of the person who created the task/goal
- `assignedTo`: Array of user IDs assigned to the task/goal
- `createdByUser`: Object containing the creator's name and avatar for display

## Utility Functions

The following utility functions are available for working with user data:

### `getUserById(userId: string)`
Returns a user object by their ID, or undefined if not found.

### `getUsersByIds(userIds: string[])`
Returns an array of user objects for the given user IDs.

### `getCreatedByUser(userId: string)`
Returns user display information (name and avatar) for the createdBy field.

### `getAssignedUsers(userIds: string[])`
Returns an array of user objects for assigned users.

## Example Usage

```typescript
import { getUserById, getUsersByIds, mockTasks } from '$lib/data/mock';

// Get a specific user
const user = getUserById('user-1');

// Get assigned users for a task
const task = mockTasks[0];
const assignedUsers = getUsersByIds(task.assignedTo);

// Display user names
const assignedNames = assignedUsers.map(u => u.name).join(', ');
```

## Data Consistency

All mock data is designed to be consistent:
- User IDs in `createdBy` and `assignedTo` fields correspond to actual users in the users array
- The `createdByUser` object provides immediate access to creator information without additional lookups
- Department and role information is realistic and varied across different user types 