<script lang="ts">
  export let activeFilter: string = 'all';
  export let filters: Array<{id: string, label: string, count?: number}> = [
    { id: 'all', label: 'All' },
    { id: 'my-tasks', label: 'My Tasks' },
    { id: 'overdue', label: '10 Overdue' },
    { id: 'start-soon', label: '2 Start Soon' },
    { id: 'due-soon', label: '4 Due Soon' }
  ];
</script>

<div class="bg-white border-b border-gray-200 px-6 py-4">
  <div class="flex items-center space-x-2 overflow-x-auto">
    {#each filters as filter}
      <button 
        class="px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap {activeFilter === filter.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
        on:click={() => activeFilter = filter.id}
      >
        {filter.label}
      </button>
    {/each}
    
    <!-- Add Filter Button -->
    <button class="p-2 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors" aria-label="Add filter">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
      </svg>
    </button>
  </div>
</div> 