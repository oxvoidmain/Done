# Data Layer

This directory contains all data-related files including mock data, services, and data models. The data layer provides a clean separation between the UI components and the data sources, making it easier to maintain and test the application.

## Structure

```
src/lib/data/
├── mock/           # Mock data for development and testing
│   ├── tasks.ts    # Mock task data with user relationships
│   ├── goals.ts    # Mock goal data with user relationships
│   ├── users.ts    # Mock user data with roles and departments
│   ├── dashboard.ts # Mock dashboard data with user relationships
│   ├── index.ts    # Central export file with utility functions
│   └── README.md   # Mock data documentation
└── README.md       # This file
```

## Purpose

The data layer serves as a bridge between the application's UI components and the backend services. It provides:

1. **Mock Data**: Realistic test data for development and component testing
2. **Data Models**: TypeScript interfaces that define the structure of data objects
3. **Utility Functions**: Helper functions for data manipulation and user lookups
4. **Consistency**: Ensures all parts of the application use the same data structures

## Mock Data

The `mock/` directory contains all the dummy data that was previously embedded in Svelte components. This separation provides several benefits:

### Benefits

1. **Centralized Management**: All mock data is in one place, making it easier to maintain and update
2. **Reusability**: Mock data can be imported and used across multiple components
3. **Type Safety**: Each mock data file exports TypeScript interfaces for type safety
4. **Easy Testing**: Mock data can be easily modified for different test scenarios
5. **Clean Components**: Svelte components are now cleaner and focused on presentation logic

### Usage

Import mock data in your components:

```typescript
// Import specific mock data
import { mockTasks } from '$lib/data/mock/tasks';
import { mockGoals } from '$lib/data/mock/goals';

// Or import from the central index
import { mockTasks, mockGoals, mockUsers } from '$lib/data/mock';
```

### Available Mock Data

#### Tasks (`mock/tasks.ts`)
- `mockTasks`: Array of sample tasks for the tasks page
- `mockTaskForComponents`: Single task for component demonstrations
- `mockTasksForComponents`: Array of tasks for component demonstrations

#### Goals (`mock/goals.ts`)
- `mockGoals`: Array of sample goals for the goals page

#### Users (`mock/users.ts`)
- `mockUsers`: Array of sample users for user-related components

#### Dashboard (`mock/dashboard.ts`)
- `mockRecentTasks`: Simplified task data for dashboard
- `mockUpcomingGoals`: Simplified goal data for dashboard

## Data Types

Each mock data file exports TypeScript interfaces that define the structure of the data:

- `MockTask`: Complete task object with all properties
- `MockGoal`: Complete goal object with all properties
- `MockUser`: User object with name and optional avatar
- `MockDashboardTask`: Simplified task for dashboard display
- `MockDashboardGoal`: Simplified goal for dashboard display

## Integration with Services

The mock data is used by various service classes in the application:

- **TaskService**: Uses mock data for development and testing
- **UserService**: Provides user lookup functionality
- **GoalService**: Manages goal-related data operations

## Data Relationships

The mock data includes proper relationships between entities:

- **Tasks** are created by users and assigned to multiple users
- **Goals** are associated with users and contain references to tasks
- **Users** have roles and departments for proper access control
- **Dashboard data** provides aggregated views of tasks and goals

## Migration from Embedded Data

The following components have been updated to use centralized mock data:

- `src/routes/tasks/+page.svelte` - Task management page
- `src/routes/goals/+page.svelte` - Goal tracking page
- `src/routes/components/+page.svelte` - Component showcase
- `src/routes/+page.svelte` - Dashboard page

## Current Status

✅ **Completed**:
- Mock data structure and relationships
- Utility functions for user lookups
- Integration with service classes
- Component migration to use centralized data

🔄 **In Progress**:
- Firebase integration for real-time data
- Enhanced error handling and validation

📋 **Planned**:
- Data caching layer
- Offline support
- Real-time synchronization
- Advanced filtering and search capabilities 