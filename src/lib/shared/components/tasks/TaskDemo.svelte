<script lang="ts">
  import { onMount } from 'svelte';
  import { TaskService, UserService } from '$lib/services';
  import type { Task, User } from '$lib/shared/models';
  import Button from '$lib/shared/components/buttons/Button.svelte';

  // Example user ID (replace with actual user ID from Firebase Auth)
  const userId = 'user-2';
  
  let tasks: Task[] = [];
  let users: User[] = [];
  let loading = false;
  let loadingUsers = false;
  let message = '';
  let error = '';

  // Form data for creating/editing tasks
  const today = new Date().toISOString().split('T')[0];
  let taskForm = {
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high', // Default: Medium
    dueDate: today, // Default: Current date
    startedDate: today // Default: Current date
  };

  let editingTaskId: string | null = null;

  // Real data showcase
  let selectedTask: Task | null = null;

  onMount(async () => {
    await Promise.all([loadTasks(), loadUsers()]);
  });

  async function loadTasks() {
    loading = true;
    error = '';
    
    try {
      const result = await TaskService.getAllTasks();
      if (result.success) {
        tasks = result.data || [];
        if (tasks.length > 0) {
          selectedTask = tasks[0];
        }
      } else {
        error = result.error || 'Failed to load tasks';
      }
    } catch (err) {
      error = 'Error loading tasks';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  async function loadUsers() {
    loadingUsers = true;
    try {
      const result = await UserService.getAllUsers();
      if (result.success) {
        // Filter out admin users
        users = (result.data || []).filter(user => !user.isAdmin);
      }
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      loadingUsers = false;
    }
  }

  async function createTask() {
    if (!taskForm.title.trim()) {
      error = 'Title is required';
      return;
    }

    loading = true;
    error = '';
    
    try {
      const newTask = {
        title: taskForm.title,
        description: taskForm.description,
        completed: false,
        createdBy: userId,
        assignedTo: [userId],
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : new Date(), // Default: Current date
        startedDate: taskForm.startedDate ? new Date(taskForm.startedDate) : new Date(), // Default: Current date
        priority: taskForm.priority, // Default: Medium (already set in form)
        status: 'not-started' as 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused' // Default: Not Started
      };

      const result = await TaskService.createTask(newTask);
      
      if (result.success) {
        message = 'Task created successfully!';
        resetForm();
        await loadTasks();
      } else {
        error = result.error || 'Failed to create task';
      }
    } catch (err) {
      error = 'Error creating task';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  async function updateTask() {
    if (!editingTaskId || !taskForm.title.trim()) {
      error = 'Title is required';
      return;
    }

    loading = true;
    error = '';
    
    try {
      const updates = {
        title: taskForm.title,
        description: taskForm.description,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : undefined,
        startedDate: taskForm.startedDate ? new Date(taskForm.startedDate) : undefined,
        priority: taskForm.priority
      };

      const result = await TaskService.updateTask(editingTaskId, updates);
      
      if (result.success) {
        message = 'Task updated successfully!';
        resetForm();
        editingTaskId = null;
        await loadTasks();
      } else {
        error = result.error || 'Failed to update task';
      }
    } catch (err) {
      error = 'Error updating task';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  async function deleteTask(taskId: string) {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    loading = true;
    error = '';
    
    try {
      const result = await TaskService.deleteTask(taskId);
      
      if (result.success) {
        message = 'Task deleted successfully!';
        await loadTasks();
      } else {
        error = result.error || 'Failed to delete task';
      }
    } catch (err) {
      error = 'Error deleting task';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  async function toggleTaskCompletion(taskId: string) {
    loading = true;
    error = '';
    
    try {
      const result = await TaskService.toggleTaskCompletion(taskId);
      
      if (result.success) {
        message = 'Task completion toggled!';
        await loadTasks();
      } else {
        error = result.error || 'Failed to toggle task completion';
      }
    } catch (err) {
      error = 'Error toggling task completion';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  function editTask(task: Task) {
    editingTaskId = task.id;
    taskForm = {
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate && task.dueDate instanceof Date ? task.dueDate.toISOString().split('T')[0] : '',
      startedDate: task.startedDate && task.startedDate instanceof Date ? task.startedDate.toISOString().split('T')[0] : ''
    };
  }

  function resetForm() {
    const today = new Date().toISOString().split('T')[0];
    taskForm = {
      title: '',
      description: '',
      priority: 'medium', // Default: Medium
      dueDate: today, // Default: Current date
      startedDate: today // Default: Current date
    };
    editingTaskId = null;
    message = '';
    error = '';
  }

  function cancelEdit() {
    resetForm();
  }

  // Utility function to safely format dates
  function formatDate(date: Date | undefined | null): string {
    if (!date || !(date instanceof Date)) {
      return 'Unknown';
    }
    return date.toLocaleDateString();
  }
</script>

<div class="max-w-4xl mx-auto p-6">
  <h1 class="text-3xl font-bold mb-8 text-gray-800">Task Management Demo</h1>
  
  <!-- Messages -->
  {#if message}
    <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
      {message}
    </div>
  {/if}
  
  {#if error}
    <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      {error}
    </div>
  {/if}

  <!-- Task Form -->
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-semibold mb-4">
      {editingTaskId ? 'Edit Task' : 'Create New Task'}
    </h2>
    
    <form on:submit|preventDefault={editingTaskId ? updateTask : createTask} class="space-y-4">
      <div>
        <label for="title" class="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <input
          id="title"
          type="text"
          bind:value={taskForm.title}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter task title"
          required
        />
      </div>
      
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          bind:value={taskForm.description}
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter task description"
        ></textarea>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label for="priority" class="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            id="priority"
            bind:value={taskForm.priority}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        
        <div>
          <label for="startedDate" class="block text-sm font-medium text-gray-700 mb-1">
            Started Date
          </label>
          <input
            id="startedDate"
            type="date"
            bind:value={taskForm.startedDate}
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div>
        <label for="dueDate" class="block text-sm font-medium text-gray-700 mb-1">
          Due Date
        </label>
        <input
          id="dueDate"
          type="date"
          bind:value={taskForm.dueDate}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div class="flex space-x-3">
        <Button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md disabled:opacity-50"
        >
          {loading ? 'Processing...' : (editingTaskId ? 'Update Task' : 'Create Task')}
        </Button>
        
        {#if editingTaskId}
          <Button
            type="button"
            on:click={cancelEdit}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
          >
            Cancel
          </Button>
        {/if}
      </div>
    </form>
  </div>

  <!-- Tasks List -->
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold">Tasks ({tasks.length})</h2>
      <Button
        on:click={loadTasks}
        disabled={loading}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
      >
        {loading ? 'Loading...' : 'Refresh'}
      </Button>
    </div>
    
    {#if loading && tasks.length === 0}
      <div class="text-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p class="mt-2 text-gray-600">Loading tasks...</p>
      </div>
    {:else if tasks.length === 0}
      <div class="text-center py-8 text-gray-500">
        <p>No tasks found. Create your first task above!</p>
      </div>
    {:else}
      <div class="space-y-3">
        {#each tasks as task (task.id)}
          <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center space-x-3 mb-2">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    on:change={() => toggleTaskCompletion(task.id)}
                    class="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <h3 class="text-lg font-medium {task.completed ? 'line-through text-gray-500' : 'text-gray-900'}">
                    {task.title}
                  </h3>
                  <span class="px-2 py-1 text-xs font-medium rounded-full {
                    task.priority === 'high' ? 'bg-red-100 text-red-800' :
                    task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }">
                    {task.priority}
                  </span>
                </div>
                
                {#if task.description}
                  <p class="text-gray-600 mb-2">{task.description}</p>
                {/if}
                
                <div class="flex items-center space-x-4 text-sm text-gray-500">
                  {#if task.dueDate && task.dueDate instanceof Date}
                    <span>Due: {formatDate(task.dueDate)}</span>
                  {/if}
                  <span>Created: {formatDate(task.createdAt)}</span>
                </div>
              </div>
              
              <div class="flex space-x-2 ml-4">
                <Button
                  on:click={() => editTask(task)}
                  className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-sm"
                >
                  Edit
                </Button>
                <Button
                  on:click={() => deleteTask(task.id)}
                  className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  /* Add any custom styles here */
</style> 