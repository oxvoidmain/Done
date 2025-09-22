<script lang="ts">
  import { authStore } from '$lib/stores/authStore';
  import { createEventDispatcher } from 'svelte';
  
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
  let showFilterDropdown = false;
  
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
    showFilterDropdown = false;
  }
  
  function handleFilterChange(filterId: string) {
    activeFilter = filterId;
    showFilterDropdown = false;
    dispatch('filterChange', { filterId });
  }
</script>

<svelte:window on:click={handleClickOutside} />

<header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">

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

      <!-- Filter Dropdown -->
      <div class="relative">
        <button 
          class="bg-blue-600 text-white ml-1 px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          on:click|stopPropagation={() => showFilterDropdown = !showFilterDropdown}
        >
          <span>{filters.find(f => f.id === activeFilter)?.label || 'All Tasks'}</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>
        
        <!-- Dropdown Menu -->
        {#if showFilterDropdown}
          <div 
            class="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50" 
            on:click|stopPropagation
            on:keydown|stopPropagation
            role="menu"
            tabindex="-1"
          >
            <div class="py-1">
              {#each filters as filter}
                <button
                  on:click={() => handleFilterChange(filter.id)}
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors {activeFilter === filter.id ? 'bg-blue-50 text-blue-700' : ''}"
                  role="menuitem"
                >
                  {filter.label}
                  {#if filter.count !== undefined}
                    <span class="ml-2 px-1.5 py-0.5 text-xs bg-gray-200 text-gray-600 rounded-full">
                      {filter.count}
                    </span>
                  {/if}
                </button>
              {/each}
            </div>
          </div>
        {/if}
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
          class="h-8 pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent w-80"
        />
        <svg class="absolute left-3 top-2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
        </svg>
      </div>
    {/if}

    <!-- Right Side: User Profile -->
    <div class="flex items-center space-x-4 relative">
      <!-- User Avatar with Dropdown -->
      <div class="relative">
        <button
          on:click|stopPropagation={() => showUserMenu = !showUserMenu}
          class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center hover:bg-gray-400 transition-colors"
          aria-label="User menu"
        >
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
        </button>
        
        <!-- Dropdown Menu -->
        {#if showUserMenu}
          <div 
            class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50" 
            on:click|stopPropagation
            on:keydown|stopPropagation
            role="menu"
            tabindex="-1"
          >
            <div class="py-1">
              <button
                on:click={handleLogout}
                class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                role="menuitem"
              >
                Sign out
              </button>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</header> 