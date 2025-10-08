<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  export let isOpen = false;
  
  // Debug: Log when isOpen changes
  $: console.log('CreateViewModal isOpen:', isOpen);
  
  // Filter states
  let enableTitle = false;
  let titleOperator = 'contains';
  let titleValue = '';
  
  let enableDescription = false;
  let descriptionOperator = 'contains';
  let descriptionValue = '';
  
  let enableStartDate = false;
  let startDateFrom = '';
  let startDateTo = '';
  
  let enableDueDate = false;
  let dueDateFrom = '';
  let dueDateTo = '';
  
  let enableCompleted = false;
  let completedFilter = 'any'; // 'any', 'completed', 'not_completed'
  
  let enablePriority = false;
  let selectedPriorities: string[] = [];
  
  let enableStatus = false;
  let selectedStatuses: string[] = [];
  
  let sortField = 'dueDate';
  let sortDirection = 'asc';
  
  let viewName = '';
  
  function togglePriority(priority: string) {
    if (selectedPriorities.includes(priority)) {
      selectedPriorities = selectedPriorities.filter(p => p !== priority);
    } else {
      selectedPriorities = [...selectedPriorities, priority];
    }
  }
  
  function toggleStatus(status: string) {
    if (selectedStatuses.includes(status)) {
      selectedStatuses = selectedStatuses.filter(s => s !== status);
    } else {
      selectedStatuses = [...selectedStatuses, status];
    }
  }
  
  function handleReset() {
    enableTitle = false;
    titleOperator = 'contains';
    titleValue = '';
    
    enableDescription = false;
    descriptionOperator = 'contains';
    descriptionValue = '';
    
    enableStartDate = false;
    startDateFrom = '';
    startDateTo = '';
    
    enableDueDate = false;
    dueDateFrom = '';
    dueDateTo = '';
    
    enableCompleted = false;
    completedFilter = 'any';
    
    enablePriority = false;
    selectedPriorities = [];
    
    enableStatus = false;
    selectedStatuses = [];
    
    sortField = 'dueDate';
    sortDirection = 'asc';
    
    viewName = '';
  }
  
  function handleSave() {
    // TODO: Implement save logic
    dispatch('save', {
      name: viewName,
      filters: buildFilters(),
      sort: { field: sortField, direction: sortDirection }
    });
  }
  
  function buildFilters() {
    // TODO: Build the filter object
    return [];
  }
  
  function handleClose() {
    isOpen = false;
    dispatch('close');
  }
  
  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }
</script>

<!-- Backdrop -->
{#if isOpen}
  <div 
    class="fixed inset-0 bg-black bg-opacity-50 z-[100] transition-opacity duration-300"
    on:click={handleBackdropClick}
    on:keydown={(e) => e.key === 'Escape' && handleClose()}
    role="button"
    aria-label="Close modal"
    tabindex="-1"
  ></div>
{/if}

<!-- Drawer -->
<div 
  class="fixed right-0 top-0 h-full w-[600px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[101] flex flex-col {isOpen ? 'translate-x-0' : 'translate-x-full'}"
>
  <div 
    class="flex flex-col h-full overflow-hidden"
    on:click|stopPropagation
    on:keydown|stopPropagation
    role="dialog"
    aria-modal="true"
    tabindex="-1"
  >
    <!-- Header -->
    <div class="flex-shrink-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h2 class="text-xl font-semibold text-gray-800">Create View</h2>
      <button
        on:click={handleClose}
        class="text-gray-400 hover:text-gray-600 transition-colors"
        aria-label="Close modal"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
    
    <!-- Content - Scrollable -->
    <div class="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        <!-- View Name -->
        <div>
          <label for="view-name" class="block text-sm font-medium text-gray-700 mb-2">
            View Name
          </label>
          <input
            id="view-name"
            type="text"
            bind:value={viewName}
            placeholder="e.g., Overdue Tasks"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
          />
        </div>
        
        <div class="border-t border-gray-200 pt-4">
          <h3 class="text-sm font-semibold text-gray-700 mb-4">Filters</h3>
          
          <!-- Title Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableTitle}
              id="enable-title"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-title" class="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <div class="flex gap-2">
                <select
                  bind:value={titleOperator}
                  disabled={!enableTitle}
                  class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="contains">contains</option>
                  <option value="equals">equals</option>
                  <option value="not_equals">not equals</option>
                </select>
                <input
                  type="text"
                  bind:value={titleValue}
                  disabled={!enableTitle}
                  placeholder="Enter value..."
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>
          
          <!-- Description Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableDescription}
              id="enable-description"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-description" class="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <div class="flex gap-2">
                <select
                  bind:value={descriptionOperator}
                  disabled={!enableDescription}
                  class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="contains">contains</option>
                </select>
                <input
                  type="text"
                  bind:value={descriptionValue}
                  disabled={!enableDescription}
                  placeholder="Enter value..."
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div class="border-t border-gray-200 pt-4">
          <!-- Start Date Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableStartDate}
              id="enable-start-date"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-start-date" class="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <div class="flex gap-2">
                <div class="flex-1">
                  <label for="start-date-from" class="block text-xs text-gray-500 mb-1">From (&gt;=)</label>
                  <input
                    id="start-date-from"
                    type="date"
                    bind:value={startDateFrom}
                    disabled={!enableStartDate}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                  />
                </div>
                <div class="flex-1">
                  <label for="start-date-to" class="block text-xs text-gray-500 mb-1">To (&lt;=)</label>
                  <input
                    id="start-date-to"
                    type="date"
                    bind:value={startDateTo}
                    disabled={!enableStartDate}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <!-- Due Date Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableDueDate}
              id="enable-due-date"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-due-date" class="block text-sm font-medium text-gray-700 mb-2">
                Due Date
              </label>
              <div class="flex gap-2">
                <div class="flex-1">
                  <label for="due-date-from" class="block text-xs text-gray-500 mb-1">From (&gt;=)</label>
                  <input
                    id="due-date-from"
                    type="date"
                    bind:value={dueDateFrom}
                    disabled={!enableDueDate}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                  />
                </div>
                <div class="flex-1">
                  <label for="due-date-to" class="block text-xs text-gray-500 mb-1">To (&lt;=)</label>
                  <input
                    id="due-date-to"
                    type="date"
                    bind:value={dueDateTo}
                    disabled={!enableDueDate}
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-100"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <!-- Completed Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableCompleted}
              id="enable-completed"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-completed" class="block text-sm font-medium text-gray-700 mb-2">
                Completed
              </label>
              <div class="space-y-2">
                <label class="flex items-center gap-2">
                  <input
                    type="radio"
                    bind:group={completedFilter}
                    value="any"
                    disabled={!enableCompleted}
                    class="w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span class="text-sm text-gray-700">Any</span>
                </label>
                <label class="flex items-center gap-2">
                  <input
                    type="radio"
                    bind:group={completedFilter}
                    value="completed"
                    disabled={!enableCompleted}
                    class="w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span class="text-sm text-gray-700">Only Completed</span>
                </label>
                <label class="flex items-center gap-2">
                  <input
                    type="radio"
                    bind:group={completedFilter}
                    value="not_completed"
                    disabled={!enableCompleted}
                    class="w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  />
                  <span class="text-sm text-gray-700">Not Completed</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        
        <div class="border-t border-gray-200 pt-4">
          <!-- Priority Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enablePriority}
              id="enable-priority"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-priority" class="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  on:click={() => togglePriority('low')}
                  disabled={!enablePriority}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedPriorities.includes('low') ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  Low
                </button>
                <button
                  type="button"
                  on:click={() => togglePriority('medium')}
                  disabled={!enablePriority}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedPriorities.includes('medium') ? 'bg-yellow-100 border-yellow-500 text-yellow-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  Medium
                </button>
                <button
                  type="button"
                  on:click={() => togglePriority('high')}
                  disabled={!enablePriority}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedPriorities.includes('high') ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  High
                </button>
              </div>
            </div>
          </div>
          
          <!-- Status Filter -->
          <div class="flex items-start gap-3 mb-4">
            <input
              type="checkbox"
              bind:checked={enableStatus}
              id="enable-status"
              class="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div class="flex-1">
              <label for="enable-status" class="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  on:click={() => toggleStatus('open')}
                  disabled={!enableStatus}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedStatuses.includes('open') ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  Open
                </button>
                <button
                  type="button"
                  on:click={() => toggleStatus('in_progress')}
                  disabled={!enableStatus}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedStatuses.includes('in_progress') ? 'bg-purple-100 border-purple-500 text-purple-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  In Progress
                </button>
                <button
                  type="button"
                  on:click={() => toggleStatus('completed')}
                  disabled={!enableStatus}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedStatuses.includes('completed') ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  Completed
                </button>
                <button
                  type="button"
                  on:click={() => toggleStatus('archived')}
                  disabled={!enableStatus}
                  class="px-4 py-2 rounded-lg border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed {selectedStatuses.includes('archived') ? 'bg-gray-200 border-gray-500 text-gray-700' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'}"
                >
                  Archived
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="border-t border-gray-200 pt-4">
          <h3 class="text-sm font-semibold text-gray-700 mb-4">Sorting</h3>
          
          <div class="flex gap-4">
            <div class="flex-1">
              <label for="sort-field" class="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                id="sort-field"
                bind:value={sortField}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="title">Title</option>
                <option value="startDate">Start Date</option>
                <option value="dueDate">Due Date</option>
                <option value="completedDate">Completed Date</option>
                <option value="priority">Priority</option>
                <option value="status">Status</option>
              </select>
            </div>
            
            <div class="flex-1">
              <label for="sort-direction" class="block text-sm font-medium text-gray-700 mb-2">
                Direction
              </label>
              <select
                id="sort-direction"
                bind:value={sortDirection}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
          </div>
        </div>
    </div>
    
    <!-- Footer - Sticky at bottom -->
    <div class="flex-shrink-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3">
      <button
        on:click={handleReset}
        class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Reset
      </button>
      <button
        on:click={handleSave}
        disabled={!viewName.trim()}
        class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Save View
      </button>
    </div>
  </div>
</div>

