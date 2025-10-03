# Data Layer

This directory contains all data-related files including real data services and data models. The data layer provides a clean separation between the UI components and the data sources, making it easier to maintain and test the application.

## ⚠️ Important Notice

**Mock data has been deprecated and replaced with real data services.** See `mock/DEPRECATED.md` for migration details.

## Structure

```
src/lib/data/
├── mock/           # ⚠️ DEPRECATED - Mock data (see DEPRECATED.md)
└── README.md       # This file
```

## Real Data Services

The application now uses real data services located in `src/lib/services/`:

- **TaskService** (`src/lib/services/task/taskService.ts`) - Handles all task operations
- **GoalService** (`src/lib/services/goals/task/goalService.ts`) - Handles all goal operations  
- **UserService** (`src/lib/services/user/userService.ts`) - Handles all user operations
- **BusinessService** (`src/lib/services/business/businessService.ts`) - Handles business operations
- **BillingService** (`src/lib/services/billing/billingService.ts`) - Handles billing operations
- **DataService** (`src/lib/services/dataService.ts`) - Utility functions for data manipulation

## Purpose

The data layer serves as a bridge between the application's UI components and the backend services (Firebase Firestore). It provides:

1. **Real Data Services**: Production-ready services that interact with Firebase Firestore
2. **Data Models**: TypeScript interfaces that define the structure of data objects
3. **Utility Functions**: Helper functions for data manipulation and user lookups
4. **Consistency**: Ensures all parts of the application use the same data structures
5. **Type Safety**: Full TypeScript support with proper error handling

## Service Usage

Import real data services in your components:

```typescript
// Import services
import { TaskService } from '$lib/services/task/taskService';
import { GoalService } from '$lib/services/goals/task/goalService';
import { UserService } from '$lib/services/user/userService';

// Or import from the central index
import { TaskService, GoalService, UserService } from '$lib/services';

// Use utility functions
import { getRecentTasks, getUpcomingGoals } from '$lib/services/dataService';
```

## Available Services

#### TaskService
- `getAllTasks()` - Get all tasks
- `getTasks(userId)` - Get tasks for a specific user
- `getTask(id)` - Get a single task by ID
- `createTask(task)` - Create a new task
- `updateTask(id, updates)` - Update an existing task
- `deleteTask(id)` - Delete a task
- `toggleTaskCompletion(id)` - Toggle task completion status

#### GoalService
- `getGoals(userId)` - Get goals for a specific user
- `getGoal(id)` - Get a single goal by ID
- `createGoal(goal)` - Create a new goal
- `updateGoal(id, updates)` - Update an existing goal
- `deleteGoal(id)` - Delete a goal
- `updateGoalProgress(id, progress)` - Update goal progress

#### UserService
- `getAllUsers()` - Get all users
- `getUser(id)` - Get a single user by ID
- `getUserByEmail(email)` - Get user by email
- `createUser(user)` - Create a new user
- `updateUser(id, updates)` - Update an existing user
- `deleteUser(id)` - Delete a user

## Data Models

All services use TypeScript interfaces defined in `src/lib/shared/models/`:

- `Task`: Complete task object with all properties
- `Goal`: Complete goal object with all properties
- `User`: User object with authentication and profile data
- `Business`: Business/workspace object
- `BusinessUser`: User within a business context

## Integration with Firebase

All services integrate with Firebase Firestore:

- **Real-time data** - Changes are reflected immediately
- **Offline support** - Works offline with Firebase's built-in caching
- **Security rules** - Proper access control through Firestore security rules
- **Optimistic updates** - UI updates immediately for better UX
- **Error handling** - Comprehensive error handling and user feedback

## Migration Completed

The following components have been successfully migrated from mock data to real data services:

- ✅ **MyAccountTab.svelte** - Uses real user data from `authStore`
- ✅ **TeamsTab.svelte** - Uses real business team data from `BusinessService`
- ✅ **Task-related components** - Use real data from `TaskService`
- ✅ **Goal-related components** - Use real data from `GoalService`
- ✅ **Dashboard components** - Use real aggregated data from services
- ✅ **Business components** - Use real data from `BusinessService`
- ✅ **Billing components** - Use real data from `BillingService`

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