<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Button from './buttons/Button.svelte';
  
  export let isOpen = false;
  export let onClose: () => void;
  
  const dispatch = createEventDispatcher();
  
  let formData = {
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    assignTo: '',
    startDate: '',
    dueDate: ''
  };
  
  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];
  
  const statusOptions = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'review', label: 'Review' },
    { value: 'done', label: 'Done' }
  ];
  
  function handleSubmit() {
    dispatch('submit', formData);
    // Reset form
    formData = {
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      assignTo: '',
      startDate: '',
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
  class="fixed right-0 top-0 h-screen w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col {isOpen ? 'translate-x-0' : 'translate-x-full'}"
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
  <div class="p-6 space-y-6 overflow-y-auto flex-1">
    <form on:submit|preventDefault={handleSubmit} class="space-y-6">
      <!-- Title -->
      <div>
        <input
          id="title"
          type="text"
          bind:value={formData.title}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
          placeholder="Enter task title"
          required
        />
      </div>
      
      <!-- Description -->
      <div>
        <textarea
          id="description"
          bind:value={formData.description}
          rows="4"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200 resize-none"
          placeholder="Enter task description"
        ></textarea>
      </div>
      
      <!-- Priority -->
      <div>
        <select
          id="priority"
          bind:value={formData.priority}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
        >
          {#each priorityOptions as option}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      </div>
      
      <!-- Status -->
      <div>
        <select
          id="status"
          bind:value={formData.status}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
        >
          {#each statusOptions as option}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      </div>
      
      <!-- Assign To -->
      <div>
        <select
          id="assignTo"
          bind:value={formData.assignTo}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
        >
          <option value="">Select assignee</option>
          <option value="user1">John Doe</option>
          <option value="user2">Jane Smith</option>
          <option value="user3">Bob Johnson</option>
        </select>
      </div>
      
      <!-- Start Date -->
      <div>
        <div class="relative">
          <input
            id="startDate"
            type="date"
            bind:value={formData.startDate}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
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
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
      </div>
      
      <!-- Submit Button -->
      <div class="pt-4">
        <Button 
          type="submit" 
          variant="primary" 
          size="lg" 
          className="w-full"
        >
          Add
        </Button>
      </div>
    </form>
  </div>
</div> 