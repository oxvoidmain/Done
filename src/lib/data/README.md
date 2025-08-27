# Data Layer

This directory contains all data-related files including mock data, services, and data models.

## Structure

```
src/lib/data/
├── mock/           # Mock data for development and testing
│   ├── tasks.ts    # Mock task data
│   ├── goals.ts    # Mock goal data
│   ├── users.ts    # Mock user data
│   ├── dashboard.ts # Mock dashboard data
│   └── index.ts    # Central export file
└── README.md       # This file
```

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

## Migration from Embedded Data

The following components have been updated to use centralized mock data:

- `src/routes/tasks/+page.svelte`
- `src/routes/goals/+page.svelte`
- `src/routes/components/+page.svelte`
- `src/routes/+page.svelte` (dashboard)

## Future Enhancements

1. **API Integration**: Replace mock data with real API calls
2. **Data Services**: Create service classes for data operations
3. **State Management**: Implement proper state management for data
4. **Caching**: Add caching layer for better performance
5. **Real-time Updates**: Implement real-time data synchronization 