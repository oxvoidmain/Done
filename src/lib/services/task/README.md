# Task Service - Firebase CRUD Operations

This service provides complete CRUD (Create, Read, Update, Delete) operations for tasks using Firebase Firestore.

## Basic Usage

```typescript
import { TaskService } from '$lib/services/task/taskService';
import type { Task } from '$lib/shared/models';

// Example user ID (you'll get this from Firebase Auth)
const userId = 'user123';
```

## CRUD Operations

### 1. Create Task

```typescript
const newTask = await TaskService.createTask({
  title: 'Complete project documentation',
  description: 'Write comprehensive documentation for the new feature',
  completed: false,
  userId: userId,
  dueDate: new Date('2024-12-31'),
  priority: 'high'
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
  priority: 'medium'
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

- Input validation (required fields, data types)
- Firebase operation error handling
- Proper error messages for debugging
- Console logging for development

## Firebase Security Rules

Make sure your Firestore security rules allow authenticated users to access their own tasks:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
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