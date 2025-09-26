<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  export let activeFilter: string = 'all';
  export let filters: Array<{id: string, label: string, count?: number}> = [
    { id: 'all', label: 'All Tasks' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'high-priority', label: 'High Priority' },
    { id: 'active', label: 'Active' },
  ];
  
  let showDropdown = false;
  
  function handleFilterChange(filterId: string) {
    activeFilter = filterId;
    showDropdown = false;
    dispatch('filterChange', { filterId });
  }
  
  function handleActiveFilterClick() {
    showDropdown = !showDropdown;
  }
  
  function handleClickOutside() {
    showDropdown = false;
  }
</script>

<svelte:window on:click={handleClickOutside} />

<div class="relative">
  <!-- Active Filter Button -->
  <button
    on:click|stopPropagation={handleActiveFilterClick}
    class="flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-left w-full bg-blue-600 text-white hover:bg-blue-700 text-sm h-8"
  >
    <span class="font-medium">{filters.find(f => f.id === activeFilter)?.label || 'All Tasks'}</span>
    
    <!-- Chevron icon - changes direction based on dropdown state -->
    <svg class="w-4 h-4 ml-16 transition-transform {showDropdown ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
    </svg>
  </button>
  
  <!-- Dropdown Menu -->
  {#if showDropdown}
    <div 
      class="absolute left-0 top-full p-1 w-full bg-white rounded-lg shadow-lg border border-gray-200 z-50"
      on:click|stopPropagation
      on:keydown|stopPropagation
      role="menu"
      tabindex="-1"
    >
      <div>
        {#each filters as filter}
          {#if filter.id !== activeFilter}
            <button
              on:click={() => handleFilterChange(filter.id)}
              class="flex items-center justify-between rounded-md mt-2 pl-4 pr-2 py-3 my-0.5 text-left w-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm h-8"
              role="menuitem"
            >
              <span class="font-medium">{filter.label}</span>
              
              <!-- Vertical ellipsis for inactive filters -->
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="6" r="1.5"/>
                <circle cx="12" cy="12" r="1.5"/>
                <circle cx="12" cy="18" r="1.5"/>
              </svg>
            </button>
          {/if}
        {/each}
         <button
           class="flex items-center justify-center rounded-md mt-2 px-4 py-3 my-0.5 text-left w-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm h-8"
           role="menuitem"
         >           
           <!-- Plus icon for All Tasks -->
           <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
           </svg>
         </button>
      </div>
    </div>
  {/if}
</div>
