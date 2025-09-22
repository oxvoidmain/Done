<svelte:options runes={true} />

<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  let {
    activeFilter = 'all',
    filters = [
      { id: 'all', label: 'All' },
      { id: 'overdue', label: 'Overdue' },
      { id: 'high-priority', label: 'High Priority' },
      { id: 'active', label: 'Active' },
    ]
  }: {
    activeFilter?: string;
    filters?: Array<{id: string, label: string, count?: number}>;
  } = $props();

  function handleFilterChange(filterId: string) {
    activeFilter = filterId;
    dispatch('filterChange', { filterId });
  }
</script>

<div class="bg-gray-50 px-6 pt-4 pb-2">
  <div class="flex items-center space-x-2 overflow-x-auto">
    {#each filters as filter}
      <button 
        class="px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap {activeFilter === filter.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        onclick={() => handleFilterChange(filter.id)}
      >
        {filter.label}
        {#if filter.count !== undefined}
          <span class="ml-1 px-1.5 py-0.5 text-xs bg-white bg-opacity-20 rounded-full">
            {filter.count}
          </span>
        {/if}
      </button>
    {/each}
    
    <!-- Add Filter Button -->
    <!-- <button class="p-2 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors" aria-label="Add filter">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
      </svg>
    </button> -->
  </div>
</div> 