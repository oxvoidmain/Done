# Mock Data

This directory contains comprehensive mock data for development and testing purposes. The mock data is designed to simulate a real-world task management application with realistic user relationships, task assignments, and goal tracking.

## Structure

- `users.ts` - Mock user data with IDs, names, roles, departments, and avatars
- `tasks.ts` - Mock task data with user relationships, priorities, and statuses
- `goals.ts` - Mock goal data with user relationships and progress tracking
- `dashboard.ts` - Mock dashboard data with aggregated views
- `index.ts` - Central exports and utility functions for data manipulation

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

### Available Users

The mock data includes users from different departments and roles:
- **Engineering**: Developers, Tech Leads, DevOps Engineers
- **Product**: Product Managers, UX Designers
- **Marketing**: Marketing Managers, Content Creators
- **Sales**: Sales Representatives, Account Managers
- **Operations**: Operations Managers, Support Staff

## Task and Goal Data

Tasks and goals include comprehensive user relationship data:

- `createdBy`: User ID of the person who created the task/goal
- `assignedTo`: Array of user IDs assigned to the task/goal
- `createdByUser`: Object containing the creator's name and avatar for display
- `status`: Current status (not-started, in-progress, completed, overdue, cancelled, paused)
- `priority`: Priority level (low, medium, high)
- `dueDate`: Optional due date for tasks
- `progress`: Progress percentage for goals (0-100)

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

All mock data is designed to be consistent and realistic:

- **User Relationships**: User IDs in `createdBy` and `assignedTo` fields correspond to actual users in the users array
- **Immediate Access**: The `createdByUser` object provides immediate access to creator information without additional lookups
- **Realistic Data**: Department and role information is realistic and varied across different user types
- **Status Consistency**: Task statuses are logically consistent with due dates and completion states
- **Priority Distribution**: Tasks have a realistic distribution of priority levels
- **Date Ranges**: Due dates and creation dates follow logical sequences

## Usage in Development

The mock data is used throughout the application for:

- **Component Development**: Testing UI components with realistic data
- **Service Testing**: Validating service layer functionality
- **User Experience**: Providing a realistic feel during development
- **Demo Purposes**: Showcasing application features with sample data

## Integration with Services

The mock data integrates seamlessly with the application's service layer:

- **TaskService**: Uses mock tasks for development and testing
- **UserService**: Provides user lookup and management functionality
- **GoalService**: Manages goal-related operations with mock data
- **Dashboard Services**: Aggregates mock data for dashboard views 