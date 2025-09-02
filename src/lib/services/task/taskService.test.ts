// Example usage and testing of TaskService
// This file demonstrates how to use the TaskService CRUD operations

import { TaskService } from './taskService';
import type { Task } from '$lib/shared/models';

// Example user ID (replace with actual user ID from Firebase Auth)
const EXAMPLE_USER_ID = 'example-user-123';

// Example task data
const exampleTaskData = {
  title: 'Example Task',
  description: 'This is an example task for testing',
  completed: false,
  createdBy: EXAMPLE_USER_ID,
  assignedTo: [EXAMPLE_USER_ID],
  dueDate: new Date('2024-12-31'),
  priority: 'medium' as const
};

/**
 * Example: Create a new task
 */
export async function createExampleTask() {
  try {
    console.log('Creating example task...');
    const result = await TaskService.createTask(exampleTaskData);
    
    if (result.success) {
      console.log('✅ Task created successfully:', result.data);
      return result.data;
    } else {
      console.error('❌ Failed to create task:', result.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error creating task:', error);
    return null;
  }
}

/**
 * Example: Get all tasks for a user
 */
export async function getExampleTasks() {
  try {
    console.log('Fetching tasks for user...');
    const result = await TaskService.getTasks(EXAMPLE_USER_ID);
    
    if (result.success) {
      console.log('✅ Tasks fetched successfully:', result.data);
      return result.data;
    } else {
      console.error('❌ Failed to fetch tasks:', result.error);
      return [];
    }
  } catch (error) {
    console.error('❌ Error fetching tasks:', error);
    return [];
  }
}

/**
 * Example: Update a task
 */
export async function updateExampleTask(taskId: string) {
  try {
    console.log('Updating task...');
    const updates = {
      title: 'Updated Example Task',
      description: 'This task has been updated',
      priority: 'high' as const
    };
    
    const result = await TaskService.updateTask(taskId, updates);
    
    if (result.success) {
      console.log('✅ Task updated successfully:', result.data);
      return result.data;
    } else {
      console.error('❌ Failed to update task:', result.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error updating task:', error);
    return null;
  }
}

/**
 * Example: Toggle task completion
 */
export async function toggleExampleTaskCompletion(taskId: string) {
  try {
    console.log('Toggling task completion...');
    const result = await TaskService.toggleTaskCompletion(taskId);
    
    if (result.success) {
      console.log('✅ Task completion toggled:', result.data);
      return result.data;
    } else {
      console.error('❌ Failed to toggle task completion:', result.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error toggling task completion:', error);
    return null;
  }
}

/**
 * Example: Get tasks by status
 */
export async function getTasksByStatus() {
  try {
    console.log('Fetching completed tasks...');
    const completedTasks = await TaskService.getTasksByStatus(EXAMPLE_USER_ID, true);
    
    if (completedTasks.success) {
      console.log('✅ Completed tasks:', completedTasks.data);
    } else {
      console.error('❌ Failed to fetch completed tasks:', completedTasks.error);
    }
    
    console.log('Fetching incomplete tasks...');
    const incompleteTasks = await TaskService.getTasksByStatus(EXAMPLE_USER_ID, false);
    
    if (incompleteTasks.success) {
      console.log('✅ Incomplete tasks:', incompleteTasks.data);
    } else {
      console.error('❌ Failed to fetch incomplete tasks:', incompleteTasks.error);
    }
  } catch (error) {
    console.error('❌ Error fetching tasks by status:', error);
  }
}

/**
 * Example: Get tasks by priority
 */
export async function getTasksByPriority() {
  try {
    console.log('Fetching high priority tasks...');
    const highPriorityTasks = await TaskService.getTasksByPriority(EXAMPLE_USER_ID, 'high');
    
    if (highPriorityTasks.success) {
      console.log('✅ High priority tasks:', highPriorityTasks.data);
    } else {
      console.error('❌ Failed to fetch high priority tasks:', highPriorityTasks.error);
    }
  } catch (error) {
    console.error('❌ Error fetching tasks by priority:', error);
  }
}

/**
 * Example: Delete a task
 */
export async function deleteExampleTask(taskId: string) {
  try {
    console.log('Deleting task...');
    const result = await TaskService.deleteTask(taskId);
    
    if (result.success) {
      console.log('✅ Task deleted successfully');
      return true;
    } else {
      console.error('❌ Failed to delete task:', result.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Error deleting task:', error);
    return false;
  }
}

/**
 * Example: Complete workflow - Create, Read, Update, Delete
 */
export async function runCompleteWorkflow() {
  console.log('🚀 Starting complete CRUD workflow...\n');
  
  // 1. Create a task
  const createdTask = await createExampleTask();
  if (!createdTask) {
    console.log('❌ Workflow stopped: Could not create task');
    return;
  }
  
  console.log('\n--- Task Created ---');
  console.log('Task ID:', createdTask.id);
  console.log('Title:', createdTask.title);
  console.log('Status:', createdTask.completed ? 'Completed' : 'Pending');
  
  // 2. Read the task
  console.log('\n--- Reading Task ---');
  const readTask = await TaskService.getTask(createdTask.id);
  if (readTask.success) {
    console.log('✅ Task read successfully');
  }
  
  // 3. Update the task
  console.log('\n--- Updating Task ---');
  const updatedTask = await updateExampleTask(createdTask.id);
  if (updatedTask) {
    console.log('✅ Task updated successfully');
  }
  
  // 4. Toggle completion
  console.log('\n--- Toggling Completion ---');
  const toggledTask = await toggleExampleTaskCompletion(createdTask.id);
  if (toggledTask) {
    console.log('✅ Task completion toggled');
  }
  
  // 5. Get tasks by status and priority
  console.log('\n--- Getting Tasks by Status ---');
  await getTasksByStatus();
  
  console.log('\n--- Getting Tasks by Priority ---');
  await getTasksByPriority();
  
  // 6. Delete the task
  console.log('\n--- Deleting Task ---');
  const deleted = await deleteExampleTask(createdTask.id);
  if (deleted) {
    console.log('✅ Task deleted successfully');
  }
  
  console.log('\n🎉 Complete CRUD workflow finished!');
}

 