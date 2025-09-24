<script lang="ts">
  // Mock data
  let users = [
    { id: 1, name: 'Jenny Armstrong', selected: false },
    { id: 2, name: 'Mark Dudder', selected: false },
    { id: 3, name: 'Derek Johnson', selected: false }
  ];

  // Select all functionality
  $: selectAllChecked = users.length > 0 && users.every(user => user.selected);
  $: selectAllIndeterminate = users.some(user => user.selected) && !selectAllChecked;

  function handleSelectAll(event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    users = users.map(user => ({
      ...user,
      selected: isChecked
    }));
  }

  function handleUserSelect(userId: number, event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    users = users.map(user => 
      user.id === userId 
        ? { ...user, selected: isChecked }
        : user
    );
  }
</script>

<div class="space-y-6">
  <div class="flex items-center justify-start gap-4">
    <h3 class="text-lg font-semibold text-gray-900">Users</h3>
    <button class="bg-blue-500 text-white rounded-full p-1.5 hover:bg-blue-600 transition-colors" aria-label="Add new user">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
      </svg>
    </button>
  </div>

  <!-- Select All Checkbox -->
  <div class="flex items-center">
    <input 
      type="checkbox" 
      id="select-all-users" 
      class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      checked={selectAllChecked}
      indeterminate={selectAllIndeterminate}
      on:change={handleSelectAll}
    >
    <label for="select-all-users" class="ml-2 text-base font-medium text-gray-700">Select All</label>
  </div>

  <!-- Users List -->
  <div class="space-y-2">
    {#each users as user}
      <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
        <div class="flex items-center space-x-3">
          <input 
            type="checkbox" 
            class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            checked={user.selected}
            on:change={(e) => handleUserSelect(user.id, e)}
          >
          <span class="font-medium text-gray-900">{user.name}</span>
        </div>
        <button class="p-1 hover:bg-gray-100 rounded" aria-label="User options">
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
          </svg>
        </button>
      </div>
    {/each}
  </div>
</div>
