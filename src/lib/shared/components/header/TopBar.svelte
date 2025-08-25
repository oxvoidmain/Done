<script lang="ts">
  export let title: string = 'Page Title';
  export let showSearch: boolean = true;
  export let showAddButton: boolean = true;
</script>

<header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
  <!-- Page Title -->
  <h1 class="text-2xl font-bold text-gray-900">{title}</h1>

  <!-- Right Side Actions -->
  <div class="flex items-center space-x-4">
    <!-- Search Bar -->
    {#if showSearch}
      <div class="relative">
        <input 
          type="text" 
          placeholder="Search for a task..." 
          class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
        />
        <svg class="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
        </svg>
      </div>
    {/if}

    <!-- Add Button -->
    {#if showAddButton}
      <button class="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" aria-label="Add new item">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
        </svg>
      </button>
    {/if}

    <!-- Menu Button -->
    <button class="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" aria-label="Open menu">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
      </svg>
    </button>

    <!-- User Profile -->
    <div class="flex items-center space-x-3">
      <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
        <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
        </svg>
      </div>
    </div>
  </div>
</header> 