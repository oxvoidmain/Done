# Task Service - Firebase CRUD Operations

This service provides complete CRUD (Create, Read, Update, Delete) operations for tasks using Firebase Firestore. The service includes comprehensive error handling, data validation, and support for advanced querying operations.

## Basic Usage

```typescript
import { TaskService } from '$lib/services/task/taskService';
import type { Task } from '$lib/shared/models';

// Example user ID (you'll get this from Firebase Auth or user store)
const userId = 'user123';
```

## Available Methods

The TaskService provides the following methods:

### Core CRUD Operations
- `createTask(taskData)` - Create a new task
- `getTask(taskId)` - Get a single task by ID
- `getAllTasks()` - Get all tasks (admin only)
- `getTasks(userId)` - Get tasks for a specific user
- `updateTask(taskId, updates)` - Update an existing task
- `deleteTask(taskId)` - Delete a task
- `toggleTaskCompletion(taskId)` - Toggle task completion status

### Advanced Querying
- `getTasksByStatus(userId, completed)` - Get tasks by completion status
- `getTasksByPriority(userId, priority)` - Get tasks by priority level
- `getTasksByDateRange(userId, startDate, endDate)` - Get tasks within date range
- `getOverdueTasks(userId)` - Get overdue tasks
- `getRecentTasks(limit)` - Get recent tasks for dashboard

## CRUD Operations

### 1. Create Task

```typescript
const newTask = await TaskService.createTask({
  title: 'Complete project documentation',
  description: 'Write comprehensive documentation for the new feature',
  completed: false,
  createdBy: userId,
  assignedTo: [userId, 'user456'],
  dueDate: new Date('2024-12-31'),
  priority: 'high',
  status: 'not-started'
});

if (newTask.success) {
  console.log('Task created:', newTask.data);
} else {
  console.error('Error:', newTask.error);
}
```

### 2. Read Tasks

#### Get All Tasks for a User
```typescript
const tasks = await TaskService.getTasks(userId);

if (tasks.success) {
  console.log('All tasks:', tasks.data);
} else {
  console.error('Error:', tasks.error);
}
```

#### Get Single Task
```typescript
const task = await TaskService.getTask('taskId123');

if (task.success) {
  console.log('Task:', task.data);
} else {
  console.error('Error:', task.error);
}
```

#### Get Tasks by Status
```typescript
// Get completed tasks
const completedTasks = await TaskService.getTasksByStatus(userId, true);

// Get incomplete tasks
const incompleteTasks = await TaskService.getTasksByStatus(userId, false);
```

#### Get Tasks by Priority
```typescript
const highPriorityTasks = await TaskService.getTasksByPriority(userId, 'high');
const mediumPriorityTasks = await TaskService.getTasksByPriority(userId, 'medium');
const lowPriorityTasks = await TaskService.getTasksByPriority(userId, 'low');
```

### 3. Update Task

```typescript
const updatedTask = await TaskService.updateTask('taskId123', {
  title: 'Updated task title',
  description: 'Updated description',
  priority: 'medium',
  status: 'in-progress',
  assignedTo: ['user123', 'user456', 'user789']
});

if (updatedTask.success) {
  console.log('Task updated:', updatedTask.data);
} else {
  console.error('Error:', updatedTask.error);
}
```

### 4. Delete Task

```typescript
const deleteResult = await TaskService.deleteTask('taskId123');

if (deleteResult.success) {
  console.log('Task deleted successfully');
} else {
  console.error('Error:', deleteResult.error);
}
```

### 5. Toggle Task Completion

```typescript
const toggleResult = await TaskService.toggleTaskCompletion('taskId123');

if (toggleResult.success) {
  console.log('Task completion toggled:', toggleResult.data);
} else {
  console.error('Error:', toggleResult.error);
}
```

## Response Format

All methods return an `ApiResponse<T>` object with the following structure:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

## Error Handling

The service includes comprehensive error handling:

- **Input Validation**: Required fields, data types, and format validation
- **Firebase Operation Errors**: Network errors, permission errors, and data conflicts
- **Data Conversion**: Safe conversion of Firestore timestamps to Date objects
- **Proper Error Messages**: Clear, actionable error messages for debugging
- **Console Logging**: Detailed logging for development and troubleshooting
- **Graceful Degradation**: Fallback behavior when operations fail

## Data Validation

The service validates the following:

- **Required Fields**: title, createdBy, assignedTo
- **Data Types**: Proper types for dates, booleans, and arrays
- **Date Formats**: Valid date objects and ISO strings
- **User IDs**: Valid user ID format and existence
- **Priority Levels**: Valid priority values (low, medium, high)
- **Status Values**: Valid status values (not-started, in-progress, completed, overdue, cancelled, paused)

## Firebase Security Rules

Make sure your Firestore security rules allow authenticated users to access their own tasks:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      // Users can read tasks they created or are assigned to
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.createdBy || 
         request.auth.uid in resource.data.assignedTo);
      
      // Users can create tasks
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.createdBy;
      
      // Users can update tasks they created or are assigned to
      allow update: if request.auth != null && 
        (request.auth.uid == resource.data.createdBy || 
         request.auth.uid in resource.data.assignedTo);
      
      // Only task creators can delete tasks
      allow delete: if request.auth != null && 
        request.auth.uid == resource.data.createdBy;
    }
  }
}
```

## Environment Variables

Ensure you have the following environment variables set in your `.env` file:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Testing

The service includes comprehensive test coverage:

- **Unit Tests**: Individual method testing with mock data
- **Integration Tests**: Firebase integration testing
- **Error Handling Tests**: Validation and error scenario testing
- **Performance Tests**: Large dataset handling and query optimization

Run tests with:
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test taskService.test.ts
```

## Performance Considerations

- **Indexing**: Ensure proper Firestore indexes for query performance
- **Pagination**: Use limit and offset for large datasets
- **Caching**: Implement client-side caching for frequently accessed data
- **Batch Operations**: Use batch writes for multiple operations
- **Real-time Updates**: Use Firestore listeners for live data synchronization

## Migration from Mock Data

The service is designed to work seamlessly with both mock data and Firebase:

1. **Development**: Use mock data for local development
2. **Testing**: Use mock data for unit tests
3. **Production**: Use Firebase for real data storage
4. **Hybrid**: Use mock data as fallback when Firebase is unavailable 