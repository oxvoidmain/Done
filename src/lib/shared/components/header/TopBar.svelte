<script lang="ts">
  import { authStore } from '$lib/stores/authStore';
  
  export let title: string = 'Page Title';
  export let showSearch: boolean = true;
  export let showAddButton: boolean = true;
  export let onAddClick: (() => void) | undefined = undefined;
  export let isTaskRoute: boolean = false;
  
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
</script>

<svelte:window on:click={handleClickOutside} />

<header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">

  <!-- Middle: Add Button and Menu -->
  <div class="flex items-center space-x-2 justify-start">
      <!-- Left Side: Title -->
    <h1 class="text-2xl font-bold text-gray-900">{title}</h1>
    {#if isTaskRoute}
      <div class="flex items-center justify-center pl-4 pr-1 space-x-3">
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

        <!-- Menu Button -->
        <button class="h-8 w-8 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center" aria-label="Open menu">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 20 20">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h14M4 18h12"></path>
          </svg>
        </button>
      </div>
      <!-- Search Bar -->
      {#if showSearch}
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
    {/if}
  </div>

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
</header> 