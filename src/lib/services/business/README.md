# Business Task Service - Comprehensive CRUD Operations

This service provides complete CRUD (Create, Read, Update, Delete) operations for business tasks using Firebase Firestore. The service includes comprehensive error handling, data validation, visibility logic, and permission-based access control.

## Overview

The `BusinessTaskService` implements the endpoint specification for `/businesses/{businessId}/tasks/{taskId}` with the following core features:

- **Visibility Logic**: Tasks can be `private`, `team`, or `business` visibility
- **Permission Checks**: All operations validate user permissions before execution
- **Team Association**: Optional team assignment for tasks
- **Advanced Querying**: Filter by status, priority, team, and visibility
- **Comprehensive CRUD**: Full create, read, update, delete operations

## Data Model

The service works with the `BusinessTask` interface:

```typescript
interface BusinessTask {
  id: string;
  title: string;
  description?: string;
  createdBy: string; // User ID who created the task
  assignedTo: string[]; // Array of user IDs assigned to the task
  teamId?: string; // Optional team association
  visibility: "private" | "team" | "business";
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  startedDate?: Date;
  dateCompleted?: Date;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused';
  businessId: string;
}
```

## Core CRUD Operations

### 1. Create Business Task
**Endpoint**: `POST /businesses/{businessId}/tasks`

```typescript
import { BusinessTaskService } from '$lib/services';

const newTask = await BusinessTaskService.createBusinessTask('business123', {
  title: 'Complete project documentation',
  description: 'Write comprehensive documentation for the new feature',
  createdBy: 'user123',
  assignedTo: ['user123', 'user456'],
  teamId: 'team789', // Optional
  visibility: 'team',
  priority: 'high',
  status: 'not-started',
  dueDate: new Date('2024-12-31')
});

if (newTask.success) {
  console.log('Task created:', newTask.data);
} else {
  console.error('Error:', newTask.error);
}
```

### 2. Get Business Task
**Endpoint**: `GET /businesses/{businessId}/tasks/{taskId}`

```typescript
const task = await BusinessTaskService.getBusinessTask(
  'business123', 
  'task456', 
  'user123'
);

if (task.success) {
  console.log('Task:', task.data);
} else {
  console.error('Error:', task.error);
}
```

### 3. Update Business Task
**Endpoint**: `PUT /businesses/{businessId}/tasks/{taskId}`

```typescript
const updated = await BusinessTaskService.updateBusinessTask(
  'business123',
  'task456',
  {
    title: 'Updated task title',
    priority: 'medium',
    status: 'in-progress'
  },
  'user123'
);

if (updated.success) {
  console.log('Task updated:', updated.data);
} else {
  console.error('Error:', updated.error);
}
```

### 4. Delete Business Task
**Endpoint**: `DELETE /businesses/{businessId}/tasks/{taskId}`

```typescript
const deleted = await BusinessTaskService.deleteBusinessTask(
  'business123',
  'task456',
  'user123'
);

if (deleted.success) {
  console.log('Task deleted successfully');
} else {
  console.error('Error:', deleted.error);
}
```

### 5. Get All Business Tasks
**Endpoint**: `GET /businesses/{businessId}/tasks`

```typescript
// Get all tasks for a business (with visibility filtering)
const tasks = await BusinessTaskService.getBusinessTasks(
  'business123',
  'user123'
);

// Get tasks for a specific team
const teamTasks = await BusinessTaskService.getBusinessTasks(
  'business123',
  'user123',
  'team789'
);

// Get tasks with specific visibility
const publicTasks = await BusinessTaskService.getBusinessTasks(
  'business123',
  'user123',
  undefined,
  'business'
);
```

## Advanced Querying Methods

### Get Tasks by Status

```typescript
const completedTasks = await BusinessTaskService.getBusinessTasksByStatus(
  'business123',
  'user123',
  'completed'
);

const inProgressTasks = await BusinessTaskService.getBusinessTasksByStatus(
  'business123',
  'user123',
  'in-progress',
  'team789' // Optional team filter
);
```

### Get Tasks by Priority

```typescript
const highPriorityTasks = await BusinessTaskService.getBusinessTasksByPriority(
  'business123',
  'user123',
  'high'
);

const mediumPriorityTasks = await BusinessTaskService.getBusinessTasksByPriority(
  'business123',
  'user123',
  'medium',
  'team789' // Optional team filter
);
```

### Get Overdue Tasks

```typescript
const overdueTasks = await BusinessTaskService.getOverdueBusinessTasks(
  'business123',
  'user123'
);

const overdueTeamTasks = await BusinessTaskService.getOverdueBusinessTasks(
  'business123',
  'user123',
  'team789' // Optional team filter
);
```

### Toggle Task Completion

```typescript
const toggled = await BusinessTaskService.toggleTaskCompletion(
  'business123',
  'task456',
  'user123'
);

if (toggled.success) {
  console.log('Task status toggled:', toggled.data?.status);
} else {
  console.error('Error:', toggled.error);
}
```

## Visibility Logic

The service implements comprehensive visibility logic:

### Private Tasks
- Only the creator and assigned users can view/edit
- Not visible to other team members or business users

### Team Tasks
- Visible to all members of the assigned team
- Creator and assigned users have full access
- Other team members have view access based on team permissions

### Business Tasks
- Visible to all business users based on their visibility level:
  - `business-read` and `business-full`: Can view all business tasks
  - `multi-team`: Can view tasks from their visible teams
  - `team`: Can only view tasks from their own teams

## Permission System

The service integrates with the existing permission system:

### Create Permissions
- User must have business-level permissions to create tasks
- Team validation if `teamId` is provided

### View Permissions
- Uses `PermissionService.canViewTask()` for comprehensive visibility checks
- Respects user's visibility level and team memberships

### Edit Permissions
- Task creator can always edit their own tasks
- Assigned users can edit tasks assigned to them
- Team members can edit based on team permissions
- Business users can edit based on business permissions

### Delete Permissions
- Task creator can always delete their own tasks
- Team members can delete based on team permissions
- Business users can delete based on business permissions

## Error Handling

All methods return a standardized `BusinessApiResponse<T>` object:

```typescript
interface BusinessApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

Common error scenarios:
- Missing required parameters (businessId, taskId, userId)
- Business not found
- Task not found
- Insufficient permissions
- Team not found or access denied
- Firebase/Firestore errors

## Usage Examples

### Complete Workflow Example

```typescript
import { BusinessTaskService } from '$lib/services';

async function taskWorkflow() {
  const businessId = 'business123';
  const userId = 'user123';
  
  // 1. Create a new task
  const createResult = await BusinessTaskService.createBusinessTask(businessId, {
    title: 'Implement new feature',
    description: 'Add user authentication to the mobile app',
    createdBy: userId,
    assignedTo: [userId, 'user456'],
    teamId: 'team789',
    visibility: 'team',
    priority: 'high',
    status: 'not-started',
    dueDate: new Date('2024-12-31')
  });
  
  if (!createResult.success) {
    console.error('Failed to create task:', createResult.error);
    return;
  }
  
  const taskId = createResult.data!.id;
  console.log('Task created:', taskId);
  
  // 2. Get the task
  const getResult = await BusinessTaskService.getBusinessTask(businessId, taskId, userId);
  if (getResult.success) {
    console.log('Retrieved task:', getResult.data);
  }
  
  // 3. Update the task
  const updateResult = await BusinessTaskService.updateBusinessTask(
    businessId,
    taskId,
    {
      status: 'in-progress',
      startedDate: new Date()
    },
    userId
  );
  
  if (updateResult.success) {
    console.log('Task updated:', updateResult.data);
  }
  
  // 4. Get all team tasks
  const teamTasks = await BusinessTaskService.getBusinessTasks(
    businessId,
    userId,
    'team789'
  );
  
  if (teamTasks.success) {
    console.log('Team tasks:', teamTasks.data);
  }
  
  // 5. Toggle completion
  const toggleResult = await BusinessTaskService.toggleTaskCompletion(
    businessId,
    taskId,
    userId
  );
  
  if (toggleResult.success) {
    console.log('Task completed:', toggleResult.data);
  }
  
  // 6. Get overdue tasks
  const overdueTasks = await BusinessTaskService.getOverdueBusinessTasks(
    businessId,
    userId
  );
  
  if (overdueTasks.success) {
    console.log('Overdue tasks:', overdueTasks.data);
  }
}
```

## Integration with Existing Services

The `BusinessTaskService` integrates seamlessly with:

- **BusinessService**: For business and team validation
- **PermissionService**: For comprehensive permission checking
- **BusinessUtils**: For utility functions and data transformation

## Firebase Collections

The service uses the following Firestore structure:

```
businesses/{businessId}/businessTasks/{taskId}
```

This provides:
- Automatic business-level isolation
- Efficient querying within business scope
- Natural security rules enforcement
- Scalable data organization

## Best Practices

1. **Always check permissions**: The service handles permission validation, but ensure your UI reflects the user's capabilities
2. **Handle errors gracefully**: Always check the `success` field before accessing `data`
3. **Use appropriate visibility**: Choose the right visibility level for your use case
4. **Validate team assignments**: Ensure users are actually members of assigned teams
5. **Consider performance**: Use team and visibility filters to reduce query scope when possible
