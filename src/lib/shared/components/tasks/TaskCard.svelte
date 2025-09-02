<script lang="ts">
  import Icon from '@iconify/svelte';
  import { taskIcons } from '../icons/index.js';
  
  export let task: {
    id: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
    startDate: string;
    dueDate: string;
    isLinked: boolean;
    attachments: number;
    assignedTo: string[];
    createdBy: {
      name: string;
      avatar?: string;
    };
    mentions?: string[];
  };

  export let isSelected: boolean = false;
  export let onSelect: (taskId: string) => void = () => {};
  export let onDragStart: (e: DragEvent) => void = () => {};
  export let onDragOver: (e: DragEvent) => void = () => {};
  export let onDrop: (e: DragEvent) => void = () => {};
  export let onDragEnd: () => void = () => {};
  export let isDragOver: boolean = false;

  const statusConfig = {
    'not-started': { label: 'Incomplete', color: 'bg-gray-200 text-gray-700' },
    'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    'completed': { label: 'Completed', color: 'bg-green-100 text-green-700' },
    'overdue': { label: 'Overdue', color: 'bg-red-100 text-red-700' }
  };

  const priorityConfig = {
    'low': { label: 'Low', color: 'bg-green-100 text-green-700' },
    'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
    'high': { label: 'High', color: 'bg-red-100 text-red-700' }
  };

  const status = statusConfig[task.status];
  const priority = priorityConfig[task.priority];
</script>

<div class="bg-gray-100 border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow shadow-sm {isDragOver ? 'border-blue-400 bg-blue-50' : ''}" 
     draggable="true"
     role="button"
     tabindex="0"
     on:dragstart={onDragStart}
     on:dragover={onDragOver}
     on:drop={onDrop}
     on:dragend={onDragEnd}>
  <div class="flex items-center space-x-3">
    <!-- Left side: Drag handle and checkbox -->
    <div class="h-full flex flex-col items-center space-y-2 pt-1">
      <!-- Drag handle -->
      <div class="text-gray-500 hover:text-gray-700 cursor-move flex justify-center items-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors" aria-label="Drag to reorder">
        <svg class="w-5 h-6" fill="currentColor" viewBox="0 0 24 36">
          <path d="M8 6a2 2 0 11-4 0 2 2 0 014 0zM8 18a2 2 0 11-4 0 2 2 0 014 0zM8 30a2 2 0 11-4 0 2 2 0 014 0zM20 6a2 2 0 11-4 0 2 2 0 014 0zM20 18a2 2 0 11-4 0 2 2 0 014 0zM20 30a2 2 0 11-4 0 2 2 0 014 0z"/>
        </svg>
      </div>
    </div>
    

    <!-- Main content area -->
    <div class="flex-1 min-w-0">
      <!-- Title and description -->
      <div class="mb-3">
        <div class="flex items-center space-x-2">
          <input 
            type="checkbox" 
            checked={isSelected}
            on:change={() => onSelect(task.id)}
            class="w-4 h-4 text-gray-600 rounded-full"
            style="accent-color: rgb(156 163 175); -webkit-appearance: none; appearance: none; border: 2px solid rgb(156 163 175); background-color: {isSelected ? 'rgb(209 213 219)' : 'rgb(243 244 246)'};"
          />
          <h3 class="text-lg font-semibold text-gray-900 mb-1 pl-2">{task.title}</h3>
        </div>
        <p class="text-gray-600 text-sm leading-relaxed pl-8">
          {#each task.description.split(' ') as word}
            {#if word.startsWith('@')}
              <span class="text-blue-600 font-medium">{word}</span>
            {:else}
              {word}
            {/if}
            {' '}
          {/each}
          {#if task.description.length > 100}
            <span class="text-blue-600 cursor-pointer">...More</span>
          {/if}
        </p>
      </div>
    </div>

    <!-- Right side: All metadata labels -->
    <div class="flex flex-col space-y-2 w-2/3">
      <!-- Top row: Priority, Linked to, Progress -->
      <div class="flex items-center space-x-2">
        <span class="px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium">
          {priority.label}
        </span>
        {#if task.isLinked}
          <div class="flex items-center px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium">
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
            </svg>
            <span>Linked to</span>
          </div>
        {/if}
        <span class="px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium">Progress</span>
      </div>

      <!-- Middle row: Dates -->
      <div class="flex items-center space-x-2">
        <div class="px-3 py-1 bg-white text-gray-700 rounded-full text-xs font-medium">
          Start {new Date(task.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
        <div class="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
          Due {new Date(task.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>

      <!-- Bottom row: Status, Attachments, Assigned to, Created by -->
      <div class="flex items-center space-x-2">
        <!-- Status -->
        <button class="flex items-center px-3 py-1 rounded-full text-xs font-medium {status.color}">
          {#if task.status === 'in-progress'}
            <div class="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
          {:else if task.status === 'completed'}
            <div class="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
          {:else}
            <div class="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
          {/if}
          {status.label}
        </button>

        <!-- Attachments -->
        {#if task.attachments > 0}
          <button class="flex items-center px-3 py-1 bg-[#306aba] text-white rounded-full text-xs font-medium">
            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
            </svg>
            {task.attachments} Attachments
          </button>
        {/if}

        <!-- Assigned to -->
        <div class="flex items-center px-3 py-1 bg-[#2e5283] text-white rounded-full text-xs font-medium">
          <div class="flex -space-x-3 mr-2">
            {#each task.assignedTo.slice(0, 3) as user, index}
              <div class="w-5 h-5 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium text-gray-700">
                {user.charAt(0).toUpperCase()}
              </div>
            {/each}
            {#if task.assignedTo.length > 3}
              <div class="w-5 h-5 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium text-gray-700">
                +{task.assignedTo.length - 3}
              </div>
            {/if}
          </div>
          <span>Assigned to</span>
        </div>

        <!-- Created by -->
        <div class="flex items-center px-3 py-1 bg-[#2e5283] text-white rounded-full text-xs font-medium">
          {#if task.createdBy.avatar}
            <img src={task.createdBy.avatar} alt={task.createdBy.name} class="w-5 h-5 rounded-full mr-2" />
          {:else}
            <div class="w-5 h-5 bg-gray-300 rounded-full mr-2 flex items-center justify-center text-xs font-medium text-gray-700">
              {task.createdBy.name.charAt(0).toUpperCase()}
            </div>
          {/if}
          <span>Created by {task.createdBy.name}</span>
        </div>
      </div>
    </div>
  </div>
</div> 