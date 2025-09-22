<svelte:options runes={true} />

<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar, TaskDrawer } from '$lib/shared/components';
  import { TaskService, UserService, getUserById, getUsersByIds } from '$lib/services';
  import type { Task, UITask, User } from '$lib/shared/models';
  import { currentUserId, setCurrentUserId } from '$lib/stores/userStore';
  import { authStore } from '$lib/stores/authStore';

  // Use TaskService to fetch real data
  let tasks = $state<Task[]>([]);
  let enhancedTasks = $state<UITask[]>([]);
  let filteredTasks = $state<UITask[]>([]);
  let loading = $state(false);
  let loadingUsers = $state(false);
  let error = $state('');
  let message = $state('');

  let selectedTasks = $state<string[]>([]);
  let draggedTaskId = $state<string | null>(null);
  let draggedOverTaskId = $state<string | null>(null);
  let isDrawerOpen = $state(false);
  let activeFilter = $state('all');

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
      userId = id;
    });
    return unsubscribe;
  });

  // Apply filters based on activeFilter
  $effect(() => {
    if (activeFilter === 'all') {
      filteredTasks = userId ? enhancedTasks.filter(task => 
        task.assignedTo?.includes(userId!) || task.createdBy === userId
      ) : enhancedTasks;
    } else if (activeFilter === 'overdue') {
      filteredTasks = enhancedTasks.filter(task => 
        task.dueDate && new Date() > new Date(task.dueDate.getTime() + 24 * 60 * 60 * 1000) && task.completed === false &&
        (userId ? (task.assignedTo?.includes(userId!) || task.createdBy === userId) : true)
      );
    } else if (activeFilter === 'high-priority') {
      filteredTasks = enhancedTasks.filter(task => 
        task.priority === 'high' && task.completed === false &&
        (userId ? (task.assignedTo?.includes(userId!) || task.createdBy === userId) : true)
      );
    } else if (activeFilter === 'active') {
      filteredTasks = enhancedTasks.filter(task => 
        task.completed === false && 
        (userId ? (task.assignedTo?.includes(userId!) || task.createdBy === userId) : true)
      );
    } else {
      filteredTasks = enhancedTasks;
    }
  });

  onMount(() => {
    // Only load tasks if userId is present
    if (userId) {
      loadTasks();
      loadUser(userId);
    }
  });

  // Watch for changes in userId and load tasks accordingly
  $effect(() => {
    if (userId) {
      loadTasks();
      loadUser(userId);
    }
  });

  // Handle filter changes
  function handleFilterChange(event: CustomEvent) {
    activeFilter = event.detail.filterId;
  }

  // Enhanced conversion function that fetches real user data from Firestore
  async function convertTaskToUITaskWithRealUsers(task: Task): Promise<UITask> {
    // Determine status based on completion and due date
    // let status: 'Not Started' | 'In Progress' | 'Completed' | 'Overdue' = 'Not Started';
    // if (task.completed) {
    //   status = 'Completed';
    // } else if (task.dueDate && new Date() > task.dueDate) {
    //   status = 'Overdue';
    // } else if (task.startedDate && task.dueDate && new Date() > task.startedDate && new Date() < task.dueDate) {
    //   status = 'In Progress';
    // } else if (task.startedDate && new Date() < task.startedDate) {
    //   status = 'Not Started';
    // }

    // Get user information for createdBy from Firestore
    let createdByUser = { name: 'Unknown User', avatar: undefined as string | undefined };
    if (task.createdBy) {
      try {
        const userResult = await UserService.getUser(task.createdBy);
        if (userResult.success && userResult.data) {
          createdByUser = {
            name: userResult.data.displayName || userResult.data.name,
            avatar: userResult.data.photoURL
          };
        } else {
          // Fallback to mock data if Firebase fails
          const mockUser = await getUserById(task.createdBy);
          if (mockUser) {
            createdByUser = {
              name: mockUser.name,
              avatar: mockUser.avatar
            };
          }
        }
      } catch (err) {
        console.warn('Failed to fetch user info for:', task.createdBy, err);
        // Fallback to mock data if Firebase fails
        const mockUser = await getUserById(task.createdBy);
        if (mockUser) {
          createdByUser = {
            name: mockUser.name,
            avatar: mockUser.avatar
          };
        }
      }
    }

    return {
      ...task,
      // status,
      startDate: task.startedDate ? task.startedDate.toISOString() : '',
      isLinked: false, // Default value
      attachments: 0, // Default value
      createdByUser,
      mentions: [],
      assignedTo: task.assignedTo || [], // Keep original IDs for TaskCard to handle
      description: task.description || '', // Ensure description is always a string
      priority: task.priority || 'medium' // Ensure priority has a default value
    };
  }

  async function loadTasks() {
    loading = true;
    error = '';
    
    try {
      const result = await TaskService.getAllTasks();
      if (result.success) {
        tasks = result.data || [];
        // Enhance tasks with real user data from Firestore
        await enhanceTasksWithUserData();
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

  // Enhance tasks with real user data from Firestore
  async function enhanceTasksWithUserData() {
    loadingUsers = true;
    try {
      const enhancedPromises = tasks.map(task => convertTaskToUITaskWithRealUsers(task));
      enhancedTasks = await Promise.all(enhancedPromises);
    } catch (err) {
      console.error('Error enhancing tasks with user data:', err);
      // Fallback to basic conversion if enhancement fails
      enhancedTasks = tasks.map(task => {
        // Simple fallback conversion without user data
        // let status: 'Not Started' | 'In Progress' | 'Completed' | 'Overdue' = 'Not Started';
        // if (task.completed) {
        //   status = 'Completed';
        // } else if (task.dueDate && new Date() > task.dueDate) {
        //   status = 'Overdue';
        // } else if (task.startedDate) {
        //   status = 'In Progress';
        // }  
        console.log('task', task);

        return {
          ...task,
          startDate: task.startedDate ? task.startedDate.toISOString() : '',
          isLinked: false,
          attachments: 0,
          createdByUser: { name: 'Unknown User', avatar: undefined },
          mentions: [],
          assignedTo: task.assignedTo || [],
          description: task.description || '',
          priority: task.priority || 'medium'
        };
      });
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
        await loadTasks();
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
        await loadTasks();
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

  function handleTaskSelect(taskId: string) {
    // if (selectedTasks.includes(taskId)) {
    //   selectedTasks = selectedTasks.filter(id => id !== taskId);
    // } else {
    //   selectedTasks = [...selectedTasks, taskId];
      // Automatically mark task as completed when selected
      toggleTaskCompletion(taskId);
    // }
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
      await loadTasks();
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

  async function loadUser(userId: string) {
    if (userId) {
      const user = await getUserById(userId);
      if (!user) {
        // If user doesn't exist, sign out
        await authStore.signOut();
      } else {
        setCurrentUserId(userId);
      }
    }
  }
</script>

  <DashboardLayout
    title="Tasks"
    activePage="tasks"
    showFilters={true}
    bind:activeFilter 
    onAddClick={handleAddTask}
    onFilterChange={handleFilterChange}
  >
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
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
          <p class="mt-2 text-sm text-gray-600">Loading user information...</p>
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