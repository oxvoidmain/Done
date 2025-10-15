<svelte:options runes={true} />

<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { page } from '$app/stores';
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar, TaskDrawer, ConnectionStatus } from '$lib/shared/components';
  import { TaskService, UserService, getUserById, getUsersByIds, ViewService } from '$lib/services';
  import type { Task, UITask, User, View } from '$lib/shared/models';
  import { currentUserId, setCurrentUserId } from '$lib/stores/userStore';
  import { authStore } from '$lib/stores/authStore';
  import { taskStore } from '$lib/stores/taskStore';

  // Local state for UI interactions
  let message = $state('');
  let selectedTasks = $state<string[]>([]);
  let draggedTaskId = $state<string | null>(null);
  let draggedOverTaskId = $state<string | null>(null);
  let isDrawerOpen = $state(false);

  // Reactive state from task store
  let tasks = $state<Task[]>([]);
  let enhancedTasks = $state<UITask[]>([]);
  let filteredTasks = $state<UITask[]>([]);
  let loading = $state(false);
  let loadingUsers = $state(false);
  let error = $state<string | null>(null);
  let activeFilter = $state('all');

  // Views state
  let views = $state<View[]>([]);
  let loadingViews = $state(false);
  let filters = $state<Array<{id: string, label: string, count?: number}>>([
    { id: 'all', label: 'All Tasks' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'high-priority', label: 'High Priority' },
    { id: 'active', label: 'Active' },
  ]);

  // Form data for creating/editing tasks
  let taskForm = $state({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high', // Default: Medium
    dueDate: '',
    startedDate: ''
  });

  let editingTaskId = $state<string | null>(null);

  // Get user ID from URL parameters and store it
  // $: {
  //   const urlUserId = $page.url.searchParams.get('id');
  //   if (urlUserId && urlUserId !== $currentUserId) {
  //     setCurrentUserId(urlUserId);
  //   }
  // }

  // Use the stored user ID
  let userId = $state<string | null>(null);
  
  $effect(() => {
    const unsubscribe = currentUserId.subscribe((id) => {
      if (userId !== id) {
        userId = id;
        // Update the task store with the current user ID
        taskStore.setCurrentUserId(id);
        // Load views when user changes
        if (id) {
          loadViews(id);
        }
      }
    });
    return unsubscribe;
  });

  // Load views from Firestore
  async function loadViews(currentUserId: string) {
    loadingViews = true;
    try {
      // Get default views
      const defaultViewsResult = await ViewService.getDefaultViews();
      const defaultViews = defaultViewsResult.success ? defaultViewsResult.data || [] : [];

      // Get user custom views
      const userViewsResult = await ViewService.getUserViews(currentUserId);
      const userViews = userViewsResult.success ? userViewsResult.data || [] : [];
      // Combine all views
      views = [...defaultViews, ...userViews];

      // Update filters array for the dropdown
      filters = views.map(view => ({
        id: view.id,
        label: view.name,
        count: undefined
      }));

    } catch (err) {
      console.error('Error loading views:', err);
      error = 'Failed to load views';
    } finally {
      loadingViews = false;
    }
  }

  onMount(() => {
    // Subscribe to store values
    const unsubscribeTasks = taskStore.tasks.subscribe(value => tasks = value);
    const unsubscribeEnhancedTasks = taskStore.enhancedTasks.subscribe(value => enhancedTasks = value);
    const unsubscribeFilteredTasks = taskStore.filteredTasks.subscribe(value => filteredTasks = value);
    const unsubscribeLoading = taskStore.loading.subscribe(value => loading = value);
    const unsubscribeLoadingUsers = taskStore.loadingUsers.subscribe(value => loadingUsers = value);
    const unsubscribeError = taskStore.error.subscribe(value => error = value);
    const unsubscribeActiveFilter = taskStore.activeFilter.subscribe(value => activeFilter = value);

    return () => {
      unsubscribeTasks();
      unsubscribeEnhancedTasks();
      unsubscribeFilteredTasks();
      unsubscribeLoading();
      unsubscribeLoadingUsers();
      unsubscribeError();
      unsubscribeActiveFilter();
    };
  });

  onDestroy(() => {
    // Clean up when component is destroyed
    taskStore.destroy();
  });

  // Handle filter changes
  function handleFilterChange(event: CustomEvent) {
    const filterId = event.detail.filterId;
    activeFilter = filterId;
    taskStore.setFilter(filterId);
  }
  
  // Handle view creation
  async function handleCreateView(event: CustomEvent) {
    const newView = event.detail as View;
    console.log('New view created:', newView);
    message = `View "${newView.name}" created successfully!`;
    
    // Reload views to include the newly created view
    if (userId) {
      await loadViews(userId);
    }
    
    // Optionally switch to the new view
    activeFilter = newView.id;
    taskStore.setFilter(newView.id);
    
    setTimeout(() => {
      message = '';
    }, 3000);
  }
  
  // Handle view editing
  function handleEditView(event: CustomEvent) {
    const viewId = event.detail.filterId;
    console.log('Edit view:', viewId);
    // Implement view editing logic here
    // This could open an edit modal similar to create view
  }
  
  // Handle view deletion
  async function handleDeleteView(event: CustomEvent) {
    const viewId = event.detail.filterId;
    
    if (!confirm('Are you sure you want to delete this view?')) {
      return;
    }
    
    try {
      const result = await ViewService.deleteView(viewId);
      if (result.success) {
        message = 'View deleted successfully!';
        
        // Reload views to remove the deleted view
        if (userId) {
          await loadViews(userId);
        }
        
        // If the deleted view was active, switch to 'all'
        if (activeFilter === viewId) {
          activeFilter = 'all';
          taskStore.setFilter('all');
        }
        
        setTimeout(() => {
          message = '';
        }, 3000);
      } else {
        error = result.error || 'Failed to delete view';
      }
    } catch (err) {
      error = 'Error deleting view';
      console.error(err);
    }
  }

  // All task loading and enhancement is now handled by the task store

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
        status: 'not-started' as 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused', // Default: Not Started
        description: taskForm.description,
        completed: false,
        createdBy: 'user-2', // Replace with actual user ID from Firebase Auth
        assignedTo: ['user-2'], // Replace with actual user ID from Firebase Auth
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : new Date(), // Default: Current date
        startedDate: taskForm.startedDate ? new Date(taskForm.startedDate) : new Date(), // Default: Current date
        priority: taskForm.priority // Default: Medium (already set in form)
      };

      const result = await TaskService.createTask(newTask);
      
      if (result.success) {
        message = 'Task created successfully!';
        resetForm();
        // No need to manually load tasks - real-time stream will update automatically
        isDrawerOpen = false;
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
        // No need to manually load tasks - real-time stream will update automatically
        isDrawerOpen = false;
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
    const task = tasks.find(t => t.id === taskId);
    const taskTitle = task?.title || 'this task';
    
    if (!confirm(`Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`)) {
      return;
    }

    loading = true;
    error = '';
    
    try {
      const result = await TaskService.deleteTask(taskId);
      
      if (result.success) {
        message = `Task "${taskTitle}" deleted successfully!`;
        // Real-time stream will update automatically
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


  function editTask(task: Task) {
    editingTaskId = task.id;
    taskForm = {
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate && task.dueDate instanceof Date ? task.dueDate.toISOString().split('T')[0] : '',
      startedDate: task.startedDate && task.startedDate instanceof Date ? task.startedDate.toISOString().split('T')[0] : ''
    };
    isDrawerOpen = true;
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
    isDrawerOpen = false;
  }

  async function handleTaskSelect(taskId: string) {
    // Optimistically toggle task completion for instant UI feedback
    const success = await taskStore.optimisticToggleTaskCompletion(taskId);
    
    if (success) {
      message = 'Task completion toggled!';
    } else {
      error = 'Failed to toggle task completion';
    }
  }

  function handleDragStart(e: DragEvent, taskId: string) {
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskId);
      draggedTaskId = taskId;
    }
  }

  function handleDragOver(e: DragEvent, taskId: string) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
      draggedOverTaskId = taskId;
    }
  }

  async function handleDrop(e: DragEvent, targetTaskId: string) {
    e.preventDefault();
    if (draggedTaskId && draggedTaskId !== targetTaskId) {
      const draggedIndex = filteredTasks.findIndex(task => task.id === draggedTaskId);
      const targetIndex = filteredTasks.findIndex(task => task.id === targetTaskId);
      
      if (draggedIndex !== -1 && targetIndex !== -1) {
        // Optimistically update the UI first
        const [draggedTask] = filteredTasks.splice(draggedIndex, 1);
        filteredTasks.splice(targetIndex, 0, draggedTask);
        filteredTasks = [...filteredTasks]; // Trigger reactivity
        
        // Also update the original tasks array to maintain consistency
        const originalDraggedIndex = tasks.findIndex(task => task.id === draggedTaskId);
        const originalTargetIndex = tasks.findIndex(task => task.id === targetTaskId);
        if (originalDraggedIndex !== -1 && originalTargetIndex !== -1) {
          const [originalDraggedTask] = tasks.splice(originalDraggedIndex, 1);
          tasks.splice(originalTargetIndex, 0, originalDraggedTask);
          tasks = [...tasks];
        }

        // Now persist the order change to the database by swapping orderIds
        try {
          if (!userId) {
            console.error('User ID is required for swapping task order');
            return;
          }
          const result = await TaskService.swapTaskOrder(draggedTaskId, targetTaskId, userId);
          if (!result.success) {
            console.error('Failed to swap task order:', result.error);
            // Optionally revert the UI changes if the database update failed
            // For now, we'll just log the error and keep the optimistic update
            error = result.error || 'Failed to update task order';
          } else {
            // Optionally show success message
            message = 'Task order updated successfully!';
            // Clear the message after a short delay
            setTimeout(() => {
              message = '';
            }, 2000);
          }
        } catch (err) {
          console.error('Error swapping task order:', err);
          error = 'Error updating task order';
        }
      }
    }
    draggedTaskId = null;
    draggedOverTaskId = null;
  }

  function handleDragEnd() {
    draggedTaskId = null;
    draggedOverTaskId = null;
  }

  function handleAddTask() {
    editingTaskId = null; // Ensure we're in create mode
    resetForm();
    isDrawerOpen = true;
  }

  function handleCloseDrawer() {
    isDrawerOpen = false;
    editingTaskId = null; // Clear editing state
    resetForm();
  }

  async function handleTaskSubmit(event: CustomEvent) {
    const task = event.detail;
    
    // After successful task creation or update, refresh the task list
    if (task && task.id) {
        // Real-time stream will update automatically
      // Clear editing state if we were editing
      if (editingTaskId) {
        editingTaskId = null;
      }
    }
  }

  // Utility function to safely format dates
  function formatDate(date: Date | undefined | null): string {
    if (!date || !(date instanceof Date)) {
      return 'Unknown';
    }
    return date.toLocaleDateString();
  }

</script>

<DashboardLayout 
  title="Tasks" 
  activePage="tasks" 
  activeFilter={activeFilter}
  filters={filters}
  onAddClick={handleAddTask}
  onFilterChange={handleFilterChange}
  onCreateView={handleCreateView}
  onEditView={handleEditView}
  onDeleteView={handleDeleteView}
>
  <!-- Connection Status Indicator -->
  <ConnectionStatus />
  
  <!-- Debug Component -->
  <!-- <TaskDebug /> -->
  
  <div class="space-y-6">
    <!-- Messages -->
    <!-- {#if message}
      <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
        {message}
      </div>
    {/if}
    
    {#if error}
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    {/if} -->

    <!-- Task cards showcase -->
    <div class="space-y-4">
      {#if loading && tasks.length === 0}
        <div class="text-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-2 text-gray-600">Loading tasks...</p>
        </div>
      {:else if filteredTasks.length === 0 && userId}
        <div class="flex justify-center items-start px-4">
          <!-- Plus Button styled to match TaskCard -->
            <div 
              class="border border-gray-200 rounded-lg bg-gray-100 hover:shadow-md transition-shadow shadow-sm cursor-pointer h-44 w-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors" 
              onclick={handleAddTask}
              onkeydown={(e) => e.key === 'Enter' && handleAddTask()}
              role="button"
              tabindex="0"
            >
            <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
          </div>
        </div>
      {:else if loadingUsers}
        <div class="text-center py-4">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
        </div>
        {#each filteredTasks as task}
          <TaskCard 
            task={task}
            isSelected={selectedTasks.includes(task.id)}
            onSelect={handleTaskSelect}
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDrop={(e) => handleDrop(e, task.id)}
            onDragEnd={handleDragEnd}
            isDragOver={draggedOverTaskId === task.id}
            onEdit={(taskId) => editTask(tasks.find(t => t.id === taskId)!)}
            onDelete={deleteTask}
          />
        {/each}
      {:else}
        {#each filteredTasks as task}
          <TaskCard 
            task={task}
            isSelected={selectedTasks.includes(task.id)}
            onSelect={handleTaskSelect}
            onDragStart={(e) => handleDragStart(e, task.id)}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDrop={(e) => handleDrop(e, task.id)}
            onDragEnd={handleDragEnd}
            isDragOver={draggedOverTaskId === task.id}
            onEdit={(taskId) => editTask(tasks.find(t => t.id === taskId)!)}
            onDelete={deleteTask}
          />
        {/each}
      {/if}
    </div>
  </div>
</DashboardLayout>

<!-- Task Drawer -->
{#if isDrawerOpen}
<TaskDrawer 
  isOpen={isDrawerOpen}
  onClose={handleCloseDrawer}
  editingTask={editingTaskId ? tasks.find(t => t.id === editingTaskId) || null : null}
  isEditMode={!!editingTaskId}
  on:submit={handleTaskSubmit}
/> 
{/if}