<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import CreateViewModal from './CreateViewModal.svelte';
  
  const dispatch = createEventDispatcher();
  
  export let activeFilter: string = 'all';
  export let filters: Array<{id: string, label: string, count?: number}> = [
    { id: 'all', label: 'All Tasks' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'high-priority', label: 'High Priority' },
    { id: 'active', label: 'Active' },
  ];
  
  let showDropdown = false;
  let showActionsMenu: string | null = null;
  let showCreateViewModal = false;
  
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
    showActionsMenu = null;
  }
  
  function toggleActionsMenu(filterId: string, event: MouseEvent) {
    event.stopPropagation();
    showActionsMenu = showActionsMenu === filterId ? null : filterId;
  }
  
  function handleEditView(filterId: string, event: MouseEvent) {
    event.stopPropagation();
    dispatch('editView', { filterId });
    showActionsMenu = null;
  }
  
  function handleDeleteView(filterId: string, event: MouseEvent) {
    event.stopPropagation();
    dispatch('deleteView', { filterId });
    showActionsMenu = null;
  }
  
  function handleAddView() {
    console.log('Add View clicked, opening modal...');
    showCreateViewModal = true;
    showDropdown = false;
    console.log('showCreateViewModal:', showCreateViewModal);
  }
  
  function handleCreateViewSave(event: CustomEvent) {
    dispatch('createView', event.detail);
    showCreateViewModal = false;
  }
  
  function handleCreateViewClose() {
    showCreateViewModal = false;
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
            <div class="relative">
              <div class="flex items-center justify-between rounded-md mt-2 pl-4 pr-2 py-3 my-0.5 bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm h-8">
                <button
                  on:click={() => handleFilterChange(filter.id)}
                  class="flex-1 text-left font-medium"
                  role="menuitem"
                >
                  {filter.label}
                </button>
                
                <!-- Vertical ellipsis for inactive filters (only show for custom views) -->
                {#if !filter.id.startsWith('default-')}
                  <button
                    on:click={(e) => toggleActionsMenu(filter.id, e)}
                    class="p-1 rounded hover:bg-gray-300 transition-colors flex-shrink-0"
                    aria-label="Filter actions"
                  >
                    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="6" r="1.5"/>
                      <circle cx="12" cy="12" r="1.5"/>
                      <circle cx="12" cy="18" r="1.5"/>
                    </svg>
                  </button>
                {/if}
              </div>
              
              <!-- Actions Menu Dropdown -->
              {#if showActionsMenu === filter.id}
                <div 
                  class="absolute right-0 top-0 mt-10 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-[60] py-1"
                  on:click|stopPropagation
                  on:keydown|stopPropagation
                  role="menu"
                  tabindex="-1"
                >
                  <button
                    on:click={(e) => handleEditView(filter.id, e)}
                    class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
                    role="menuitem"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    Edit View
                  </button>
                  <button
                    on:click={(e) => handleDeleteView(filter.id, e)}
                    class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    role="menuitem"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                    Delete View
                  </button>
                </div>
              {/if}
            </div>
          {/if}
        {/each}
         <button
           on:click={handleAddView}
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

<!-- Create View Modal (outside relative container) -->
<CreateViewModal
  bind:isOpen={showCreateViewModal}
  on:save={handleCreateViewSave}
  on:close={handleCreateViewClose}
/>
