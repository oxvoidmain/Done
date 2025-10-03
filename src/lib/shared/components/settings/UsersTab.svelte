<script lang="ts">
  import { onMount } from 'svelte';
  import EditUser from './EditUser.svelte';
  import AddUserModal from './AddUserModal.svelte';
  import { businessStore, currentBusinessId, businessUsersForUI, initializeBusinessContext } from '$lib/stores/businessStore';
  import { currentUserId } from '$lib/stores/userStore';
  import type { BusinessUser } from '$lib/shared/models/business';

  // Business users from Firestore
  let users: Array<{
    id: string;
    name: string;
    email: string;
    selected: boolean;
    visibility: string;
    businessPermissions: any;
    ownership: any;
    joinedAt: Date;
  }> = [];

  // Dropdown state management
  let openDropdown: string | null = null;
  
  // EditUser modal state
  let showEditUser = false;
  let selectedUser: BusinessUser | null = null;
  
  // AddUser modal state
  let showAddUser = false;
  
  // Loading and error states
  let loading = true; // Start with loading true to prevent showing "no users" initially
  let error = '';
  let hasInitiallyLoaded = false; // Track if we've completed the first load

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

  function handleUserSelect(userId: string, event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    users = users.map(user => 
      user.id === userId 
        ? { ...user, selected: isChecked }
        : user
    );
  }

  function toggleDropdown(dropdownId: string) {
    openDropdown = openDropdown === dropdownId ? null : dropdownId;
  }

  function closeDropdown() {
    openDropdown = null;
  }

  function handleEditUser(userId: string) {
    const user = users.find(u => u.id === userId);
    if (user) {
      // Find the full BusinessUser object from the store
      const businessUser = $businessStore.businessUsers.find(u => u.id === userId);
      if (businessUser) {
        selectedUser = businessUser;
        showEditUser = true;
      }
    }
    closeDropdown();
  }

  async function handleRemoveUser(userId: string) {
    const businessId = $currentBusinessId;
    if (!businessId) {
      error = 'No business context available';
      return;
    }

    try {
      loading = true;
      error = '';
      await businessStore.removeUserFromBusiness(businessId, userId);
      closeDropdown();
    } catch (err) {
      error = 'Failed to remove user';
      console.error('Error removing user:', err);
    } finally {
      loading = false;
    }
  }
  
  function handleEditUserClose() {
    showEditUser = false;
    selectedUser = null;
  }
  
  function handleEditUserSave(event: CustomEvent) {
    console.log('User permissions saved:', event.detail);
    // Here you would typically update the user's permissions in your data store
    showEditUser = false;
    selectedUser = null;
  }
  
  function handleAddUser() {
    showAddUser = true;
  }
  
  function handleAddUserClose() {
    showAddUser = false;
  }
  
  function handleAddUserSave(event: CustomEvent) {
    console.log('New user added:', event.detail);
    showAddUser = false;
    // Reload users to show the new user
    loadBusinessUsers();
  }

  // Initialize business context when user changes
  $: if ($currentUserId) {
    initializeBusinessContext($currentUserId);
  }

  // Load business users when component mounts or business changes
  $: if ($currentBusinessId) {
    loadBusinessUsers();
  }

  // Sync users with business store
  $: users = $businessUsersForUI;

  // Sync loading and error states
  $: {
    const storeLoading = $businessStore.loading;
    if (!storeLoading && !hasInitiallyLoaded) {
      hasInitiallyLoaded = true;
    }
    loading = storeLoading;
  }
  $: error = $businessStore.error || error;
  
  async function loadBusinessUsers() {
    const businessId = $currentBusinessId;
    if (businessId) {
      await businessStore.loadBusinessUsers(businessId);
    }
  }

  // Close dropdown when clicking outside and ensure initial load
  onMount(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        closeDropdown();
      }
    }

    document.addEventListener('click', handleClickOutside);
    
    // Ensure we start loading immediately if we have a business ID
    if ($currentBusinessId && !hasInitiallyLoaded) {
      loadBusinessUsers();
    }
    
    return () => document.removeEventListener('click', handleClickOutside);
  });
</script>

<div>
  <!-- <div class="flex items-center justify-start gap-4 mb-3">
    <h3 class="text-xl font-semibold text-gray-900">Users</h3>
    <button class="bg-blue-500 text-white rounded-full p-1.5 hover:bg-blue-600 transition-colors" aria-label="Add new user">
      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
      </svg>
    </button>
  </div> -->
  <div class="flex items-center justify-start gap-4">
    <h3 class="text-xl font-semibold text-gray-900">Users</h3>
    <button
      type="button"
      class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
      aria-label="Add new user"
      on:click={handleAddUser}
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12M6 12h12"/>
      </svg>
    </button>
  </div>

  <!-- Error Message -->
  {#if error}
    <div class="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
      {error}
    </div>
  {/if}

  <!-- Loading State -->
  {#if loading}
    <div class="flex justify-center items-center mt-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  {/if}

  <!-- Select All Checkbox -->
  {#if !loading && users.length > 0}
    <div class="mt-4 flex items-center border-gray-200 border-solid border-b-2 pb-2">
      <input 
        type="checkbox" 
        id="select-all" 
        class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        checked={selectAllChecked}
        indeterminate={selectAllIndeterminate}
        on:change={handleSelectAll}
      >
      <label for="select-all" class="ml-2 text-base font-medium {selectAllChecked ? 'text-gray-700' : 'text-gray-400'}">Select All</label>
    </div>
  {/if}

  <!-- Users List -->
  {#if !loading && hasInitiallyLoaded && users.length === 0}
    <div class="mt-4 p-4 text-center text-gray-500">
      No users found in this business.
    </div>
  {/if}
  
  {#if !loading && hasInitiallyLoaded && users.length > 0}
    <div class="space-y-0.5">
      {#each users as user}
        <div class="">
          <!-- User Header -->
          <div class="flex items-center justify-between pr-4 pt-3">
            <div class="flex items-center space-x-3">
              <input 
                type="checkbox" 
                class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={user.selected}
                on:change={(e) => handleUserSelect(user.id, e)}
              >
              <span class="font-medium {user.selected ? 'text-gray-700' : 'text-gray-500'}">{user.name}</span>
            </div>
            <div class="flex items-center space-x-2">
              <div class="relative dropdown-container">
                <button 
                  on:click={() => toggleDropdown(`user-${user.id}`)}
                  class="p-1 hover:bg-gray-100 rounded" 
                  aria-label="User options"
                >
                  <svg class="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                  </svg>
                </button>
                
                {#if openDropdown === `user-${user.id}`}
                  <div class="absolute right-0 top-8 border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[216px] bg-gray-200">
                    <button 
                      on:click={() => handleEditUser(user.id)}
                      class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                    >
                      <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                      <span class="whitespace-nowrap">Modify Permissions</span>
                    </button>
                    <button 
                      on:click={() => handleRemoveUser(user.id)}
                      class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                      <span class="whitespace-nowrap">Remove User</span>
                    </button>
                  </div>
                {/if}
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
  
  <!-- EditUser Modal -->
  {#if selectedUser}
    <EditUser 
      bind:isOpen={showEditUser}
      userName={selectedUser.displayName}
      userId={selectedUser.id}
      businessId={$currentBusinessId || null}
      sourceTab="users"
      on:close={handleEditUserClose}
      on:save={handleEditUserSave}
    />
  {/if}
  
  <!-- AddUser Modal -->
  <AddUserModal 
    bind:isOpen={showAddUser}
    businessId={$currentBusinessId || null}
    on:close={handleAddUserClose}
    on:save={handleAddUserSave}
  />
</div>
