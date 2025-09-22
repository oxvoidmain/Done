<svelte:options runes={true} />

<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Button from '../buttons/Button.svelte';
  import { TaskService } from '$lib/services/task/taskService';
  import type { Task } from '$lib/shared/models';
  import { UserService } from '$lib/services/user/userService';
  import type { User } from '$lib/shared/models';
  import { validateFormData } from '$lib/services/validate/task.validate';
  import { currentUserId } from '$lib/stores/userStore';
  
  let {
    isOpen = false,
    onClose,
    editingTask = null,
    isEditMode = false
  }: {
    isOpen?: boolean;
    onClose: () => void;
    editingTask?: Task | null;
    isEditMode?: boolean;
  } = $props();
  
  const dispatch = createEventDispatcher();
  let assignSelect: HTMLSelectElement; // reference to the select

  let formData = $state({
    title: '',
    status: '',
    description: '',
    priority: '',
    assignTo: '', // Changed from array to single string
    startDate: '',
    dueDate: '',
    dateCompleted: '',
    completed: false
  });
  
  let isLoading = $state(false);
  let errorMessage = $state('');
  let users = $state<User[]>([]);
  let isLoadingUsers = $state(false);
  
  // Focus state tracking for date inputs
  let startDateFocused = $state(false);
  let dueDateFocused = $state(false);
  let dateCompletedFocused = $state(false);
  
  import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '$lib/shared/constants/task';
    import { taskIcons } from '../icons';
  
  const priorityOptions = TASK_PRIORITY_OPTIONS;
  // Filter out 'completed' status when creating new tasks
  const statusOptions = $derived(isEditMode 
    ? TASK_STATUS_OPTIONS 
    : TASK_STATUS_OPTIONS.filter(option => option.value !== 'completed'));
  
  // For now, using a mock user ID. In a real app, this would come from authentication
  let createdUserId = $state<string | null>(null);
  
  $effect(() => {
    const unsubscribe = currentUserId.subscribe((id) => {
      createdUserId = id;
    });
    return unsubscribe;
  });
  
  // Fetch users when component mounts
  async function fetchUsers() {
    isLoadingUsers = true;
    try {
      const result = await UserService.getAllUsers();
      if (result.success && result.data) {
        // Filter out admin users
        users = result.data.filter(user => !user.isAdmin && user.department !== 'Client');
      } else {
        console.error('Failed to fetch users:', result.error);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      isLoadingUsers = false;
    }
  }
  
  // Fetch users when drawer opens
  $effect(() => {
    if (isOpen) {
      fetchUsers();
      if (isEditMode && editingTask) {
        // Populate form with editing task data
        // If task is completed, set status to 'completed'
        const initialStatus = editingTask.completed ? 'completed' : (editingTask.status || '');
        formData = {
          title: editingTask.title,
          status: initialStatus,
          description: editingTask.description || '',
          priority: editingTask.priority || '',
          assignTo: editingTask.assignedTo && editingTask.assignedTo.length > 0 ? editingTask.assignedTo[0] : '', // Take first assigned user
          startDate: editingTask.startedDate ? editingTask.startedDate.toISOString().split('T')[0] : '',
          dueDate: editingTask.dueDate ? editingTask.dueDate.toISOString().split('T')[0] : '',
          dateCompleted: editingTask.dateCompleted ? editingTask.dateCompleted.toISOString().split('T')[0] : '',
          completed: editingTask.completed || false
        };
      } else {
        // Reset form for new task with defaults
        const today = new Date().toISOString().split('T')[0];
        formData = {
          title: '',
          status: 'not-started', // Default: Not Started
          description: '',
          priority: 'medium', // Default: Medium
          assignTo: '',
          startDate: today, // Default: Current date
          dueDate: today, // Default: Current date
          dateCompleted: '',
          completed: false
        };
      }
    }
  });

  // Reactive statement to sync completed field with status field
  $effect(() => {
    if (formData.status === 'completed') {
      formData.completed = true;
      // Auto-set dateCompleted to today if not already set
      if (!formData.dateCompleted) {
        const today = new Date();
        formData.dateCompleted = today.toISOString().split('T')[0];
      }
    } else if (formData.status && formData.status !== 'completed') {
      formData.completed = false;
    }
  });

  // Check if due date is before start date
  const isDateInvalid = $derived(!!(formData.startDate && formData.dueDate && new Date(formData.dueDate) < new Date(formData.startDate)));
  
  async function handleSubmit() {
    const validationError = validateFormData(formData, users);
    if (validationError) {
      errorMessage = validationError;
      return;
    }

    isLoading = true; 
    errorMessage = '';
    
    try {
      if (isEditMode && editingTask) {
        // Update existing task
        const baseUpdates: any = {
          title: formData.title.trim(),
          description: formData.description.trim() || "",
          assignedTo: formData.assignTo ? [formData.assignTo] : ["y1X5GQjh6v43bGHj2bKV"], // Convert single value to array for API
          dueDate: formData.dueDate ? new Date(formData.dueDate) : new Date(),
          startedDate: formData.startDate ? new Date(formData.startDate) : new Date(),
          priority: (formData.priority as 'low' | 'medium' | 'high') || 'medium',
          completed: formData.completed
        };

        // Add dateCompleted only if it has a value
        if (formData.dateCompleted) {
          baseUpdates.dateCompleted = new Date(formData.dateCompleted);
        }

        const updates = formData.status === 'completed' ? {
          ...baseUpdates
        } : {
          ...baseUpdates,
          status: (formData.status as 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused') || 'not-started'
        };
        
        const result = await TaskService.updateTask(editingTask.id, updates);
        
        if (result.success && result.data) {
          // Dispatch the updated task
          dispatch('submit', result.data);
          handleClose();
        } else {
          errorMessage = result.error || 'Failed to update task';
        }
      } else {
        // Create new task
        const taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'orderId'> = {
          title: formData.title.trim(),
          description: formData.description.trim() || '',
          completed: false,
            createdBy: createdUserId || 'unknown',
          assignedTo: formData.assignTo ? [formData.assignTo] : ["y1X5GQjh6v43bGHj2bKV"], // Convert single value to array for API
          dueDate: formData.dueDate ? new Date(formData.dueDate) : new Date(),
          startedDate: formData.startDate ? new Date(formData.startDate) : new Date(),
          priority: (formData.priority as 'low' | 'medium' | 'high') || 'medium',
          status: (formData.status as 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused') || 'not-started'
        };
        
        const result = await TaskService.createTask(taskData);
        
        if (result.success && result.data) {
          // Dispatch the created task
          dispatch('submit', result.data);
          handleClose();
        } else {
          errorMessage = result.error || 'Failed to create task';
        }
      }
    } catch (error) {
      console.error('Error creating task:', error);
      errorMessage = 'An unexpected error occurred';
    } finally {
      isLoading = false;
    }
  }
  
  function handleClose() {
    if (onClose) {
      onClose();
    }
  }

  // Handle assign user - simplified for single assignment
  function handleAssign(userId: string) {
    if (userId) {
      formData.assignTo = userId;
    }

    if (assignSelect) {
      assignSelect.value = '';
      assignSelect.focus();
    }
  }

  // Handle remove user - simplified for single assignment
  function removeAssign() {
    formData.assignTo = '';
  }
</script>

<!-- Backdrop -->
{#if isOpen}
    <div 
      class="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
      onclick={handleClose}
      onkeydown={(e) => e.key === 'Escape' && handleClose()}
      tabindex="0"
      role="button"
      aria-label="Close drawer"
    ></div>
{/if}

<!-- Drawer -->
<div 
  class="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col {isOpen ? 'translate-x-0' : 'translate-x-full'}"
>
  <!-- Header -->
  <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
    <h2 class="text-xl font-semibold text-gray-900">{isEditMode ? 'Edit Task' : 'Create Task'}</h2>
      <button
        onclick={handleClose}
        class="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
        aria-label="Close drawer"
      >
      <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
  
  <!-- Form -->
  <div class="flex-1 px-6 py-4 overflow-y-auto">
    <form onsubmit={handleSubmit} class="h-full flex flex-col">
      <!-- Error Message -->
      <!-- {#if errorMessage}
        <div class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {errorMessage}
        </div>
      {/if} -->
      
      <div class="flex-1 space-y-4">
        <!-- Title -->
        <div>
          <input
            id="title"
            type="text"
            bind:value={formData.title}
            class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-900 placeholder-gray-400"
            placeholder="Title"
            required
          />
        </div>
        
        <!-- Description -->
        <div>
          <textarea
            id="description"
            bind:value={formData.description}
            rows="4"
            class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 resize-none text-gray-900 placeholder-gray-400"
            placeholder="Description"
          ></textarea>
        </div>

        <!-- Start Date -->
        <div>
          {#if isEditMode}
            <label for="startDate" class="block text-sm font-medium text-gray-400 mb-1">Start Date</label>
          {/if}
          <div class="relative">
            <input
              id="startDate"
              type="date"
              bind:value={formData.startDate}
                onfocus={() => startDateFocused = true}
                onblur={() => startDateFocused = false}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
              style="color: {formData.startDate ? '#111827' : (startDateFocused ? '#6b7280' : 'transparent')}"
            />
            {#if !formData.startDate && !startDateFocused}
              <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <span class="text-gray-400 text-sm">Start Date</span>
              </div>
            {/if}
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <!-- Due Date -->
        <div>
          {#if isEditMode}
            <label for="dueDate" class="block text-sm font-medium text-gray-400 mb-1">Due Date</label>
          {/if}
          <div class="relative">
            <input
              id="dueDate"
              type="date"
              bind:value={formData.dueDate}
                onfocus={() => dueDateFocused = true}
                onblur={() => dueDateFocused = false}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
              style="color: {formData.dueDate ? '#111827' : (dueDateFocused ? '#6b7280' : 'transparent')}"
            />
            {#if !formData.dueDate && !dueDateFocused}
              <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <span class="text-gray-400 text-sm">Due Date</span>
              </div>
            {/if}
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          {#if isDateInvalid}
            <p class="text-red-500 text-sm mt-1">Start date must be before due date</p>
          {/if}
        </div>
        
        <!-- Date Completed (only show in edit mode) -->
        {#if isEditMode && formData.completed}
          <div>
            <label for="dateCompleted" class="block text-sm font-medium text-gray-400 mb-1">Date Completed</label>
            <div class="relative">
              <input
                id="dateCompleted"
                type="date"
                bind:value={formData.dateCompleted}
                  onfocus={() => dateCompletedFocused = true}
                  onblur={() => dateCompletedFocused = false}
                class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                style="color: {formData.dateCompleted ? '#111827' : (dateCompletedFocused ? '#6b7280' : 'transparent')}"
              />
              {#if !formData.dateCompleted && !dateCompletedFocused}
                <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <span class="text-gray-400 text-sm">Completed Date</span>
                </div>
              {/if}
              <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        {/if}
        
        <!-- Priority -->
        <div>
          <div class="relative">
            <select
              id="priority"
              bind:value={formData.priority}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 appearance-none bg-white"
            >
              <option value="">Priority</option>
              {#each priorityOptions as option}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
        <!-- Status -->
        <div>
          <div class="relative">
            <select
              id="status"
              bind:value={formData.status}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 appearance-none bg-white"
            >
              <option value="">Status</option>
              {#each statusOptions as option}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      
        <div>
          <div class="relative">
            <select
              id="assignTo"
              bind:this={assignSelect}
                onchange={(e) => handleAssign(assignSelect.value)}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 
                     focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 
                     text-gray-400 appearance-none bg-white"
              disabled={isLoadingUsers}
            >
              <option value="">
                {isLoadingUsers ? 'Loading users...' : 
                 formData.assignTo ? users.find(u => u.id === formData.assignTo)?.name || 'Assign To' : 'Assign To'}
              </option>
              {#if !isLoadingUsers && users.length > 0}
                {#each users as user}
                  <option value={user.id}>{user.name}</option>
                {/each}
              {/if}
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Submit Button -->
      <div class="pt-6">
        <Button 
          type="submit" 
          variant="primary" 
          size="lg" 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading || (isDateInvalid)}
        >
          {isLoading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update' : 'Add')}
        </Button>
      </div>
    </form>
  </div>
</div>

<style>
  /* Remove the complex CSS rules since we're using inline styles */
</style>