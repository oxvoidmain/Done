<svelte:options runes={true} />

<script lang="ts">
  import Icon from '@iconify/svelte';
  import { taskIcons } from '../icons/index.js';
  import type { UITask } from '$lib/shared/models';
  import { UserService } from '$lib/services';
  import { onMount } from 'svelte';
  
  let {
    task,
    isSelected = false,
    onSelect = () => {},
    onDragStart = () => {},
    onDragOver = () => {},
    onDrop = () => {},
    onDragEnd = () => {},
    isDragOver = false,
    onEdit = () => {},
    onDelete = () => {}
  }: {
    task: UITask;
    isSelected?: boolean;
    onSelect?: (taskId: string) => void;
    onDragStart?: (e: DragEvent) => void;
    onDragOver?: (e: DragEvent) => void;
    onDrop?: (e: DragEvent) => void;
    onDragEnd?: () => void;
    isDragOver?: boolean;
    onEdit?: (taskId: string) => void;
    onDelete?: (taskId: string) => void;
  } = $props();

  import { TASK_STATUS_CONFIG, TASK_PRIORITY_CONFIG } from '$lib/shared/constants/task';
  
  const statusConfig = TASK_STATUS_CONFIG;
  const priorityConfig = TASK_PRIORITY_CONFIG;
  const status = statusConfig[task.status] || statusConfig['not-started'];
  const priority = priorityConfig[task.priority] || priorityConfig['medium'];

  // Check if task is completed
  const isCompleted = $derived(task.completed || task.status === 'completed');

  // Check if task is overdue
  const isOverdue = $derived(() => {
    if (!task.dueDate) return false;
    try {
      const dueDate = new Date(task.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison
      return dueDate < today;
    } catch {
      return false;
    }
  });

  // Get assigned users information from Firestore
  let assignedUsers = $state<Array<{ id: string; name: string; avatar?: string; role?: string; department?: string }>>([]);
  let loadingUsers = $state(false);

  // More menu state
  let showMoreMenu = $state(false);
  let moreMenuRef: HTMLDivElement;

  onMount(() => {
    loadAssignedUsers();
    
    // Close menu when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef && !moreMenuRef.contains(event.target as Node)) {
        showMoreMenu = false;
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  });

  // Handle card click for editing
  function handleCardClick(event: MouseEvent) {
    // Don't trigger edit if clicking on the More menu or checkbox
    if ((event.target as Element).closest('.more-menu') || 
        (event.target as Element).closest('input[type="checkbox"]')) {
      return;
    }
    onEdit(task.id);
  }

  // Handle More menu toggle
  function toggleMoreMenu(event: MouseEvent) {
    event.stopPropagation();
    showMoreMenu = !showMoreMenu;
  }

  // Handle delete action
  function handleDelete(event: MouseEvent) {
    event.stopPropagation();
    showMoreMenu = false;
    onDelete(task.id);
  }

  async function loadAssignedUsers() {
    if (!task.assignedTo || task.assignedTo.length === 0) {
      assignedUsers = [];
      return;
    }

    loadingUsers = true;
    try {
      const userPromises = task.assignedTo.map(async (userId) => {
        try {
          const result = await UserService.getUser(userId);
          if (result.success && result.data) {
            return {
              id: result.data.id,
              name: result.data.displayName || result.data.name,
              avatar: result.data.photoURL,
              role: result.data.role,
              department: result.data.department
            };
          } else {
            // Fallback to basic user info
            return {
              id: userId,
              name: `User ${userId}`,
              avatar: undefined,
              role: undefined,
              department: undefined
            };
          }
        } catch (err) {
          console.warn('Failed to fetch user:', userId, err);
          return {
            id: userId,
            name: `User ${userId}`,
            avatar: undefined,
            role: undefined,
            department: undefined
          };
        }
      });

      assignedUsers = await Promise.all(userPromises);
    } catch (err) {
      console.error('Error loading assigned users:', err);
      assignedUsers = [];
    } finally {
      loadingUsers = false;
    }
  }

  // Helper function to format long names
  function formatName(name: string): string {
    if (!name || name.length <= 12) {
      return name;
    }
    return `${name.substring(0, 7)}...${name.substring(name.length - 3)}`;
  }
</script>

<div class="border border-gray-200 rounded-lg px-4 py-1 hover:shadow-md transition-shadow shadow-sm {isDragOver ? 'border-blue-400 bg-blue-50' : isCompleted ? 'bg-green-100 border-green-200' : 'bg-gray-100'} relative cursor-pointer h-28 flex flex-col" 
     draggable="true"
     role="button"
     tabindex="0"
     onclick={handleCardClick}
     onkeydown={(e) => e.key === 'Enter' && handleCardClick(e as any)}
     ondragstart={onDragStart}
     ondragover={onDragOver}
     ondrop={onDrop}
     ondragend={onDragEnd}>
  
  <!-- More menu button - positioned absolutely in top right -->
  <div class="absolute top-3 right-1 more-menu" bind:this={moreMenuRef}>
    <button 
      onclick={toggleMoreMenu}
      class="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors duration-200"
      aria-label="More options"
      title="More options"
    >
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
      </svg>
    </button>

    <!-- Dropdown menu -->
    {#if showMoreMenu}
      <div class="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
        <button 
          onclick={handleDelete}
          class="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span>Delete</span>
        </button>
      </div>
    {/if}
  </div>

  <div class="flex items-center space-x-3 flex-1 min-h-0">
    <!-- Left side: Drag handle and checkbox -->
    <div class="h-inherit flex flex-col items-center space-y-2 pt-1 pb-3">
      <!-- Drag handle -->
      <div class="text-gray-500 hover:text-gray-700 cursor-move flex justify-center items-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors" aria-label="Drag to reorder">
        <svg class="w-5 h-6" fill="currentColor" viewBox="0 0 24 36">
          <path d="M8 6a2 2 0 11-4 0 2 2 0 014 0zM8 18a2 2 0 11-4 0 2 2 0 014 0zM8 30a2 2 0 11-4 0 2 2 0 014 0zM20 6a2 2 0 11-4 0 2 2 0 014 0zM20 18a2 2 0 11-4 0 2 2 0 014 0zM20 30a2 2 0 11-4 0 2 2 0 014 0z"/>
        </svg>
      </div>
    </div>
    

    <!-- Main content area -->
    <div class="flex-1 min-w-0 flex flex-col h-full py-4 justify-center">
      <!-- Title and description -->
      <div class="mb-3 flex items-center min-h-0">
        <input 
          type="checkbox" 
          checked={isSelected || isCompleted}
          onchange={() => onSelect(task.id)}
          class="w-4 h-4 text-green-600 rounded-full mt-1 flex-shrink-0"
          style="accent-color: rgb(34 197 94); -webkit-appearance: none; appearance: none; border: {(isSelected || isCompleted) ? 'none' : '2px solid rgb(156 163 175)'}; background-color: {(isSelected || isCompleted) ? 'rgb(34 197 94)' : 'rgb(243 244 246)'};"
        />
        <div class="flex flex-col min-w-0 w-full">
          <div class="flex items-start space-x-2 flex-1 min-w-0 pl-4 mb-1">
            <div class="flex-1 min-w-0">
              <h3 class="text-lg font-semibold text-gray-900 mb-1 pl-2 {isCompleted ? 'line-through text-gray-500' : ''} w-[90%] leading-tight overflow-hidden" style="display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical;">
                {task.title}
              </h3>
              <!-- {#if isEditing}
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 ml-2">
                  <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Editing
                </span>
              {/if} -->
            </div>
          </div>

          <p class="text-gray-600 text-sm leading-relaxed pl-6 overflow-hidden pr-[10%]" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
            {#if task.description && task.description.trim()}
              {#each task.description.split(' ') as word}
                {#if word.startsWith('@')}
                  <span class="text-blue-600 font-medium">{word}</span>
                {:else}
                  {word}
                {/if}
                {' '}
              {/each}
            {/if}
          </p>
        </div>
      </div>
    </div>

    <!-- Right side: All metadata labels -->
    <div class="flex flex-col space-y-3 h-full py-4 w-[60%] md:w-[60%] sm:w-[75%] flex-shrink-0 justify-center">
      <!-- Top row: Priority, Linked to, Progress -->
      <div class="flex items-center space-x-2">
        <div class="flex items-center px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium whitespace-nowrap">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
          </svg>
          <span>Linked to</span>
        </div>
        <div class="px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium whitespace-nowrap">
          Start {(() => {
            try {
              return task.startDate && task.startDate.trim() ? new Date(task.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';
            } catch {
              return 'Not set';
            }
          })()}
        </div>
        {#if !isCompleted}
          <div class="px-3 py-1 {isOverdue() ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'} rounded-full text-xs font-medium whitespace-nowrap">
            Due {(() => {
              try {
                return task.dueDate ? task.dueDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set';
              } catch {
                return 'Not set';
              }
            })()}
          </div>
        {/if}
        {#if isCompleted && task.dateCompleted}
          <div class="px-3 py-1 bg-green-200 text-green-700 rounded-full text-xs font-medium border border-green-200 whitespace-nowrap">
            Done {(() => {
              try {
                return task.dateCompleted.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
              } catch {
                return 'Unknown';
              }
            })()}
          </div>
        {/if}
      </div>

      <!-- Bottom row: Status, Attachments, Assigned to, Created by -->
      <div class="flex items-center space-x-2">
        <!-- Status -->
        <button class="flex items-center px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap { task.completed ? 'bg-green-200 text-green-700' : (statusConfig[task.status]?.color || 'bg-gray-100 text-gray-700')}">
          {#if task.completed}
            <div class="w-2 h-2 rounded-full bg-green-300 mr-2"></div>
          {:else if statusConfig[task.status]?.label === 'In Progress'}
            <div class="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
          {:else if statusConfig[task.status]?.label === 'Completed'}
            <div class="w-2 h-2 rounded-full bg-green-300 mr-2"></div>
          {:else if statusConfig[task.status]?.label === 'Overdue'}
            <div class="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
          {:else if statusConfig[task.status]?.label === 'Cancelled'}
            <div class="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
          {:else if statusConfig[task.status]?.label === 'Paused'}
            <div class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
          {:else}
            <div class="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
          {/if}
          {task.completed ? 'Completed' : statusConfig[task.status]?.label || 'Not Started'}
        </button>

        <!-- Priority -->
        <span class="px-3 py-1 rounded-full text-xs font-medium text-white whitespace-nowrap {
          task.priority === 'high' ? 'bg-blue-800' : 
          task.priority === 'medium' ? 'bg-blue-500' : 
          'bg-blue-300'
        }">
          {(task.priority || 'Medium').charAt(0).toUpperCase() + (task.priority || 'Medium').slice(1).toLowerCase()}
        </span>

        <!-- Assigned to -->
        <div class="flex items-center px-3 py-1 bg-[#306aba] text-white rounded-full text-xs font-medium whitespace-nowrap">
          <div class="flex -space-x-3 mr-2">
            {#each (assignedUsers || []).slice(0, 3) as user, index}
              <div class="w-4 h-4 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium text-gray-700">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            {/each}
            {#if (assignedUsers || []).length > 3}
              <div class="w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-700">
                +{(assignedUsers || []).length - 3}
              </div>
            {/if}
          </div>
          <span>
            {#if (assignedUsers || []).length === 0}
              Assigned to
            {:else if (assignedUsers || []).length === 1}
              Assigned to {assignedUsers[0].name}
            {:else if (assignedUsers || []).length === 2}
              Assigned to {assignedUsers[0].name} & {assignedUsers[1].name}
            {:else}
              Assigned to {assignedUsers[0].name} & {assignedUsers.length - 1} others
            {/if}
          </span>
        </div>

        <!-- Attachments -->
        <!-- {#if task.attachments > 0}
          <button class="flex items-center px-3 py-1 bg-[#306aba] text-white rounded-full text-xs font-medium">
            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
            </svg>
            {task.attachments} Attachments
          </button>
        {/if} -->
        <!-- {#if task.attachments > 0} -->
        <button class="flex items-center px-3 py-1 bg-[#2e5283] text-white rounded-full text-xs font-medium whitespace-nowrap">
          <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
          </svg>
          Attachments 1
        </button>
        <!-- {/if} -->
        <!-- Created by -->
        <!-- <div class="flex items-center px-3 py-1 bg-[#2e5283] text-white rounded-full text-xs font-medium">
          {#if task.createdByUser?.avatar}
            <img src={task.createdByUser.avatar} alt={task.createdByUser.name || 'Unknown'} class="w-5 h-5 rounded-full mr-2" />
          {:else}
            <div class="w-5 h-5 bg-gray-300 rounded-full mr-2 flex items-center justify-center text-xs font-medium text-gray-700">
              {(task.createdByUser?.name || 'U').charAt(0).toUpperCase()}
            </div>
          {/if}
          <span>Created by {formatName(task.createdByUser?.name || 'Unknown')}</span>
        </div> -->
      </div>
    </div>
  </div>
</div> 