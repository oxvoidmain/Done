<script lang="ts">
  import { authStore } from '$lib/stores/authStore';
  import { createEventDispatcher } from 'svelte';
  import FilterSelect from '../filters/FilterSelect.svelte';
  
  const dispatch = createEventDispatcher();
  
  export let title: string = 'Page Title';
  export let showSearch: boolean = true;
  export let showAddButton: boolean = true;
  export let onAddClick: (() => void) | undefined = undefined;
  export let isTaskRoute: boolean = false;
  export let activeFilter: string = 'all';
  export let filters: Array<{id: string, label: string, count?: number}> = [
    { id: 'all', label: 'All Tasks' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'high-priority', label: 'High Priority' },
    { id: 'active', label: 'Active' },
  ];
  
  let showUserMenu = false;
  
  async function handleLogout() {
    try {
      await authStore.signOut();
      showUserMenu = false;
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }
  
  function handleClickOutside() {
    showUserMenu = false;
  }
  
  function handleFilterChange(filterId: string) {
    activeFilter = filterId;
    dispatch('filterChange', { filterId });
  }
  
  function handleCreateView(event: CustomEvent) {
    dispatch('createView', event.detail);
  }
  
  function handleEditView(event: CustomEvent) {
    dispatch('editView', event.detail);
  }
  
  function handleDeleteView(event: CustomEvent) {
    dispatch('deleteView', event.detail);
  }
</script>

<svelte:window on:click={handleClickOutside} />

<header class="px-6 py-4 flex items-center justify-between">

  <!-- Left Side: Title, Add Button, and Filter -->
  <div class="flex items-center space-x-4">
    <h1 class="text-2xl font-bold text-gray-900">{title}</h1>
    
    {#if isTaskRoute}
      <!-- Add Button -->
      {#if showAddButton}
        <button 
          class="h-8 w-8 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex items-center justify-center" 
          aria-label="Add new item"
          on:click={onAddClick}
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
        </button>
      {/if}

      <!-- Filter Select -->
      <div class="ml-1">
        <FilterSelect 
          {activeFilter} 
          {filters} 
          on:filterChange={(e) => handleFilterChange(e.detail.filterId)}
          on:createView={handleCreateView}
          on:editView={handleEditView}
          on:deleteView={handleDeleteView}
        />
      </div>
    {/if}
  </div>

  <div class="flex items-center space-x-4">
    <!-- Right Side: Search Bar -->
    {#if isTaskRoute && showSearch}
      <div class="relative">
        <input 
          type="text" 
          placeholder="Search for a task..." 
          class="h-8 pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent w-72"
        />
        <svg class="absolute left-3 top-2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
        </svg>
      </div>
    {/if}
  </div>
</header> 