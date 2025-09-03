<script lang="ts">
  import { onMount } from 'svelte';
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar, TaskDrawer } from '$lib/shared/components';
  import { TaskService, UserService } from '$lib/services';
  import type { Task, UITask, User } from '$lib/shared/models';
  import { getUserById } from '$lib/data/mock';

  // Use TaskService to fetch real data
  let tasks: Task[] = [];
  let enhancedTasks: UITask[] = [];
  let loading = false;
  let loadingUsers = false;
  let error = '';
  let message = '';

  let selectedTasks: string[] = [];
  let draggedTaskId: string | null = null;
  let draggedOverTaskId: string | null = null;
  let isDrawerOpen = false;

  // Form data for creating/editing tasks
  let taskForm = {
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    startedDate: ''
  };

  let editingTaskId: string | null = null;

  onMount(() => {
    loadTasks();
  });

  // Convert Task to UITask for TaskCard component (synchronous version for template)
  // This function currently uses mock data for user information
  // In the future, this can be enhanced to:
  // 1. Use UserService to fetch real user data from Firebase
  // 2. Cache user data to avoid repeated API calls
  // 3. Handle user data loading states
  function convertTaskToUITaskSync(task: Task): UITask {
    // Determine status based on completion and due date
    let status: 'not-started' | 'in-progress' | 'completed' | 'overdue' = 'not-started';
    if (task.completed) {
      status = 'completed';
    } else if (task.dueDate && new Date() > task.dueDate) {
      status = 'overdue';
    } else if (task.startedDate) {
      status = 'in-progress';
    }

    // Get user information from mock data for now (will be enhanced later)
    let createdByUser = { name: 'Unknown User', avatar: undefined as string | undefined };
    if (task.createdBy) {
      const mockUser = getUserById(task.createdBy);
      if (mockUser) {
        createdByUser = {
          name: mockUser.name,
          avatar: mockUser.avatar
        };
        // // Add role/department info to the name if available
        // if (mockUser.role || mockUser.department) {
        //   const roleInfo = [mockUser.role, mockUser.department].filter(Boolean).join(' • ');
        //   createdByUser.name = `${mockUser.name} (${roleInfo})`;
        // }
      }
    }

    // Get assigned users information
    const assignedUsers = task.assignedTo ? task.assignedTo.map(userId => {
      const user = getUserById(userId);
      return user ? { id: user.id, name: user.name, avatar: user.avatar } : { id: userId, name: `User ${userId}`, avatar: undefined };
    }) : [];

    return {
      ...task,
      status,
      startDate: task.startedDate ? task.startedDate.toISOString() : '',
      isLinked: false, // Default value
      attachments: 0, // Default value
      createdByUser,
      mentions: [],
      assignedTo: assignedUsers.map(u => u.id), // Keep the original IDs for compatibility
      description: task.description || '', // Ensure description is always a string
      priority: task.priority || 'medium' // Ensure priority has a default value
    };
  }

  // Enhanced conversion function that fetches real user data from Firestore
  async function convertTaskToUITaskWithRealUsers(task: Task): Promise<UITask> {
    // Determine status based on completion and due date
    let status: 'not-started' | 'in-progress' | 'completed' | 'overdue' = 'not-started';
    if (task.completed) {
      status = 'completed';
    } else if (task.dueDate && new Date() > task.dueDate) {
      status = 'overdue';
    } else if (task.startedDate) {
      status = 'in-progress';
    }

    // Get user information for createdBy from Firestore
    let createdByUser = { name: 'Unknown User', avatar: undefined as string | undefined };
    if (task.createdBy) {
      try {
        const userResult = await UserService.getUser(task.createdBy);
        console.log("userResult", userResult);
        if (userResult.success && userResult.data) {
          createdByUser = {
            name: userResult.data.displayName || userResult.data.name,
            avatar: userResult.data.photoURL
          };
        } else {
          // Fallback to mock data if Firebase fails
          const mockUser = getUserById(task.createdBy);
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
        const mockUser = getUserById(task.createdBy);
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
      status,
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
      enhancedTasks = tasks.map(task => convertTaskToUITaskSync(task));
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
        createdBy: 'user-2', // Replace with actual user ID from Firebase Auth
        assignedTo: ['user-2'], // Replace with actual user ID from Firebase Auth
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : undefined,
        startedDate: taskForm.startedDate ? new Date(taskForm.startedDate) : undefined,
        priority: taskForm.priority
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
    isDrawerOpen = true;
  }

  function resetForm() {
    taskForm = {
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      startedDate: ''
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
    if (selectedTasks.includes(taskId)) {
      selectedTasks = selectedTasks.filter(id => id !== taskId);
    } else {
      selectedTasks = [...selectedTasks, taskId];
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

  function handleDrop(e: DragEvent, targetTaskId: string) {
    e.preventDefault();
    if (draggedTaskId && draggedTaskId !== targetTaskId) {
      const draggedIndex = enhancedTasks.findIndex(task => task.id === draggedTaskId);
      const targetIndex = enhancedTasks.findIndex(task => task.id === targetTaskId);
      
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const [draggedTask] = enhancedTasks.splice(draggedIndex, 1);
        enhancedTasks.splice(targetIndex, 0, draggedTask);
        enhancedTasks = [...enhancedTasks]; // Trigger reactivity
        
        // Also update the original tasks array to maintain consistency
        const originalDraggedIndex = tasks.findIndex(task => task.id === draggedTaskId);
        const originalTargetIndex = tasks.findIndex(task => task.id === targetTaskId);
        if (originalDraggedIndex !== -1 && originalTargetIndex !== -1) {
          const [originalDraggedTask] = tasks.splice(originalDraggedIndex, 1);
          tasks.splice(originalTargetIndex, 0, originalDraggedTask);
          tasks = [...tasks];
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
    resetForm();
    isDrawerOpen = true;
  }

  function handleCloseDrawer() {
    isDrawerOpen = false;
    resetForm();
  }

  function handleTaskSubmit(event: CustomEvent) {
    const newTask = event.detail;
    console.log('New task submitted:', newTask);
    
    // The form submission is now handled by createTask/updateTask functions
    // This function can be removed if not needed elsewhere
  }

  // Utility function to safely format dates
  function formatDate(date: Date | undefined | null): string {
    if (!date || !(date instanceof Date)) {
      return 'Unknown';
    }
    return date.toLocaleDateString();
  }
</script>

<DashboardLayout title="Tasks" activePage="tasks" showFilters={true} activeFilter="all" onAddClick={handleAddTask}>
  <div class="space-y-6">
    <!-- Messages -->
    {#if message}
      <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
        {message}
      </div>
    {/if}
    
    {#if error}
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    {/if}

    <!-- Task cards showcase -->
    <div class="space-y-4">
      <!-- <div class="flex justify-between items-center">
        <h3 class="text-lg font-semibold text-gray-900">Current Tasks ({enhancedTasks.length || tasks.length})</h3>
        <Button
          on:click={loadTasks}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div> -->

      {#if loading && tasks.length === 0}
        <div class="text-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-2 text-gray-600">Loading tasks...</p>
        </div>
      {:else if tasks.length === 0}
        <div class="text-center py-8 text-gray-500">
          <p>No tasks found. Create your first task using the + button above!</p>
        </div>
      {:else if loadingUsers}
        <div class="text-center py-4">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
          <p class="mt-2 text-sm text-gray-600">Loading user information...</p>
        </div>
        {#each enhancedTasks as task}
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
            onToggleCompletion={toggleTaskCompletion}
          />
        {/each}
      {:else}
        {#each enhancedTasks as task}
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
            onToggleCompletion={toggleTaskCompletion}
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
  on:submit={handleTaskSubmit}
/> 
{/if}