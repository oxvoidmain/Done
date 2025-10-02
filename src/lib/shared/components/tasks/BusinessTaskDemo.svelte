<script lang="ts">
  import { onMount } from 'svelte';
  import { BusinessTaskService } from '$lib/services';
  import type { BusinessTask } from '$lib/shared/models/business';

  // Demo data
  const businessId = 'demo-business-123';
  const userId = 'demo-user-123';
  
  let tasks: BusinessTask[] = [];
  let loading = false;
  let error = '';
  let newTaskTitle = '';
  let newTaskDescription = '';
  let selectedVisibility: 'private' | 'team' | 'business' = 'team';
  let selectedPriority: 'low' | 'medium' | 'high' = 'medium';

  onMount(() => {
    loadTasks();
  });

  async function loadTasks() {
    loading = true;
    error = '';
    
    try {
      const result = await BusinessTaskService.getBusinessTasks(businessId, userId);
      if (result.success && result.data) {
        tasks = result.data;
      } else {
        error = result.error || 'Failed to load tasks';
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Error loading tasks:', err);
    } finally {
      loading = false;
    }
  }

  async function createTask() {
    if (!newTaskTitle.trim()) {
      error = 'Task title is required';
      return;
    }

    loading = true;
    error = '';

    try {
      const result = await BusinessTaskService.createBusinessTask(businessId, {
        title: newTaskTitle,
        description: newTaskDescription,
        createdBy: userId,
        assignedTo: [userId],
        visibility: selectedVisibility,
        priority: selectedPriority,
        status: 'not-started'
      });

      if (result.success && result.data) {
        tasks = [result.data, ...tasks];
        newTaskTitle = '';
        newTaskDescription = '';
      } else {
        error = result.error || 'Failed to create task';
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Error creating task:', err);
    } finally {
      loading = false;
    }
  }

  async function toggleTaskCompletion(task: BusinessTask) {
    loading = true;
    error = '';

    try {
      const result = await BusinessTaskService.toggleTaskCompletion(
        businessId,
        task.id,
        userId
      );

      if (result.success && result.data) {
        // Update the task in the local array
        tasks = tasks.map(t => 
          t.id === task.id ? result.data! : t
        );
      } else {
        error = result.error || 'Failed to toggle task completion';
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Error toggling task:', err);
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
      const result = await BusinessTaskService.deleteBusinessTask(
        businessId,
        taskId,
        userId
      );

      if (result.success) {
        tasks = tasks.filter(t => t.id !== taskId);
      } else {
        error = result.error || 'Failed to delete task';
      }
    } catch (err) {
      error = 'An unexpected error occurred';
      console.error('Error deleting task:', err);
    } finally {
      loading = false;
    }
  }

  function getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  }

  function getPriorityColor(priority: string): string {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }

  function getVisibilityColor(visibility: string): string {
    switch (visibility) {
      case 'private': return 'text-purple-600 bg-purple-100';
      case 'team': return 'text-blue-600 bg-blue-100';
      case 'business': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  }
</script>

<div class="max-w-4xl mx-auto p-6">
  <h1 class="text-3xl font-bold text-gray-900 mb-8">Business Task Service Demo</h1>
  
  {#if error}
    <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
      {error}
    </div>
  {/if}

  <!-- Create Task Form -->
  <div class="bg-white shadow rounded-lg p-6 mb-8">
    <h2 class="text-xl font-semibold text-gray-900 mb-4">Create New Task</h2>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
      <div>
        <label for="title" class="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <input
          id="title"
          type="text"
          bind:value={newTaskTitle}
          placeholder="Enter task title"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      
      <div>
        <label for="priority" class="block text-sm font-medium text-gray-700 mb-1">
          Priority
        </label>
        <select
          id="priority"
          bind:value={selectedPriority}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          bind:value={newTaskDescription}
          placeholder="Enter task description"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        ></textarea>
      </div>
      
      <div>
        <label for="visibility" class="block text-sm font-medium text-gray-700 mb-1">
          Visibility
        </label>
        <select
          id="visibility"
          bind:value={selectedVisibility}
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="private">Private</option>
          <option value="team">Team</option>
          <option value="business">Business</option>
        </select>
      </div>
    </div>

    <button
      on:click={createTask}
      disabled={loading || !newTaskTitle.trim()}
      class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50 font-medium"
    >
      {loading ? 'Creating...' : 'Create Task'}
    </button>
  </div>

  <!-- Tasks List -->
  <div class="bg-white shadow rounded-lg p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold text-gray-900">Tasks ({tasks.length})</h2>
      <button
        on:click={loadTasks}
        disabled={loading}
        class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md disabled:opacity-50 font-medium"
      >
        {loading ? 'Loading...' : 'Refresh'}
      </button>
    </div>

    {#if loading && tasks.length === 0}
      <div class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p class="mt-2 text-gray-600">Loading tasks...</p>
      </div>
    {:else if tasks.length === 0}
      <div class="text-center py-8 text-gray-500">
        <p>No tasks found. Create your first task above!</p>
      </div>
    {:else}
      <div class="space-y-4">
        {#each tasks as task (task.id)}
          <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start mb-2">
              <h3 class="text-lg font-medium text-gray-900">{task.title}</h3>
              <div class="flex space-x-2">
                <span class="px-2 py-1 text-xs font-medium rounded-full {getStatusColor(task.status)}">
                  {task.status}
                </span>
                <span class="px-2 py-1 text-xs font-medium rounded-full {getPriorityColor(task.priority)}">
                  {task.priority}
                </span>
                <span class="px-2 py-1 text-xs font-medium rounded-full {getVisibilityColor(task.visibility)}">
                  {task.visibility}
                </span>
              </div>
            </div>
            
            {#if task.description}
              <p class="text-gray-600 mb-3">{task.description}</p>
            {/if}
            
            <div class="flex justify-between items-center">
              <div class="text-sm text-gray-500">
                <p>Created: {task.createdAt.toLocaleDateString()}</p>
                {#if task.dueDate}
                  <p>Due: {task.dueDate.toLocaleDateString()}</p>
                {/if}
                {#if task.teamId}
                  <p>Team: {task.teamId}</p>
                {/if}
              </div>
              
              <div class="flex space-x-2">
                <button
                  on:click={() => toggleTaskCompletion(task)}
                  disabled={loading}
                  class="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm disabled:opacity-50 font-medium"
                >
                  {task.status === 'completed' ? 'Mark Incomplete' : 'Mark Complete'}
                </button>
                
                <button
                  on:click={() => deleteTask(task.id)}
                  disabled={loading}
                  class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm disabled:opacity-50 font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>
