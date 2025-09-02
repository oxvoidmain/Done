<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Button from '../buttons/Button.svelte';
  
  export let isOpen = false;
  export let onClose: () => void;
  
  const dispatch = createEventDispatcher();
  
  let formData = {
    title: '',
    description: '',
    priority: '',
    status: '',
    assignTo: '',
    startDate: '',
    startedDate: '',
    dueDate: ''
  };
  
  import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '$lib/shared/constants/task';
  
  const priorityOptions = TASK_PRIORITY_OPTIONS;
  const statusOptions = TASK_STATUS_OPTIONS;
  
  function handleSubmit() {
    dispatch('submit', formData);
    // Reset form
    formData = {
      title: '',
      description: '',
      priority: '',
      status: '',
      assignTo: '',
      startDate: '',
      startedDate: '',
      dueDate: ''
    };
  }
  
  function handleClose() {
    if (onClose) {
      onClose();
    }
  }
</script>

<!-- Backdrop -->
{#if isOpen}
  <div 
    class="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
    on:click={handleClose}
    on:keydown={(e) => e.key === 'Escape' && handleClose()}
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
    <h2 class="text-xl font-semibold text-gray-900">Create Task</h2>
    <button
      on:click={handleClose}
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
    <form on:submit|preventDefault={handleSubmit} class="h-full flex flex-col">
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
        
        <!-- Assign To -->
        <div>
          <div class="relative">
            <select
              id="assignTo"
              bind:value={formData.assignTo}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 appearance-none bg-white"
            >
              <option value="">Assign To</option>
              <option value="user1">John Doe</option>
              <option value="user2">Jane Smith</option>
              <option value="user3">Bob Johnson</option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
        
        <!-- Start Date -->
        <div>
          <div class="relative">
            <input
              id="startDate"
              type="date"
              bind:value={formData.startDate}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 placeholder-gray-400"
              placeholder="Start Date"
            />
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <!-- Started Date -->
        <div>
          <div class="relative">
            <input
              id="startedDate"
              type="date"
              bind:value={formData.startedDate}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 placeholder-gray-400"
              placeholder="Started Date"
            />
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <!-- Due Date -->
        <div>
          <div class="relative">
            <input
              id="dueDate"
              type="date"
              bind:value={formData.dueDate}
              class="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-400 placeholder-gray-400"
              placeholder="Due Date"
            />
            <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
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
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
        >
          Add
        </Button>
      </div>
    </form>
  </div>
</div> 