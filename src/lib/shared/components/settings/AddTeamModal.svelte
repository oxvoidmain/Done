<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { BusinessService } from '$lib/services/business/businessService';
  import { BusinessUtils } from '$lib/services/business/businessUtils';
  import { UserService } from '$lib/services/user/userService';
  import type { Visibility } from '$lib/shared/models/business';
  
  const dispatch = createEventDispatcher();
  
  export let isOpen = false;
  export let businessId: string | null = null;
  
  // Edit mode props
  export let isEditMode = false;
  export let editTeamId: string | null = null;
  export let editTeamName: string = '';
  export let editTeamDescription: string = '';
  export let editTeamMembers: string[] = [];
  export let editTeamPermissions: any = {};
  export let editTeamVisibility: Visibility = 'team';
  
  // Form data
  let teamName = '';
  let teamDescription = '';
  let selectedUsers: string[] = [];
  let selectedVisibility: Visibility = 'team';
  let availableUsers: { id: string; name: string; email: string }[] = [];
  
  // UI state
  let loading = false;
  let error = '';
  let success = '';
  let permissionsExpanded = false;
  
  // Permission states
  let generalExpanded = true;
  let businessExpanded = true;
  let visibilityExpanded = true;
  
  // General permissions
  let generalEnabled = false;
  let readEnabled = false;
  let createEnabled = false;
  let editEnabled = false;
  let deleteEnabled = false;
  
  // Business permissions
  let businessEnabled = false;
  let usersEnabled = false;
  let teamsEnabled = false;
  let businessSettingsEnabled = false;
  let permissionsEnabled = false;
  let billingsEnabled = false;
  
  
  // Initialize form data when component opens or edit props change
  $: if (isOpen) {
    initializeFormData();
  }
  
  // Load available users when component opens
  $: if (isOpen && businessId) {
    loadAvailableUsers();
  }
  
  function initializeFormData() {
    if (isEditMode) {
      // Edit mode - populate with existing data
      teamName = editTeamName;
      teamDescription = editTeamDescription;
      selectedUsers = [...editTeamMembers];
      selectedVisibility = editTeamVisibility;
      
      // Initialize permissions based on editTeamPermissions
      if (editTeamPermissions) {
        readEnabled = editTeamPermissions.view || false;
        createEnabled = editTeamPermissions.create || false;
        editEnabled = editTeamPermissions.edit || false;
        deleteEnabled = editTeamPermissions.delete || false;
        usersEnabled = editTeamPermissions.manageUsers || false;
        
        // Set general enabled if any general permission is enabled
        generalEnabled = readEnabled || createEnabled || editEnabled || deleteEnabled;
        
        // Set business enabled if any business permission is enabled
        businessEnabled = usersEnabled || teamsEnabled || businessSettingsEnabled || permissionsEnabled || billingsEnabled;
      }
    } else {
      // Add mode - reset to defaults
      resetForm();
    }
  }
  
  async function loadAvailableUsers() {
    if (!businessId) return;
    
    try {
      const usersResult = await BusinessService.getBusinessUsers(businessId);
      if (usersResult.success && usersResult.data) {
        availableUsers = usersResult.data.map(user => ({
          id: user.id,
          name: user.displayName,
          email: user.email
        }));
      }
    } catch (err) {
      console.error('Error loading users:', err);
    }
  }
  
  function handleOverlayClick() {
    closeModal();
  }
  
  function closeModal() {
    isOpen = false;
    resetForm();
    dispatch('close');
  }
  
  function resetForm() {
    teamName = '';
    teamDescription = '';
    selectedUsers = [];
    selectedVisibility = 'team';
    permissionsExpanded = false;
    error = '';
    success = '';
  }
  
  function handleUserToggle(userId: string) {
    if (selectedUsers.includes(userId)) {
      selectedUsers = selectedUsers.filter(id => id !== userId);
    } else {
      selectedUsers = [...selectedUsers, userId];
    }
  }
  
  function togglePermissions() {
    permissionsExpanded = !permissionsExpanded;
  }
  
  function toggleGeneral() {
    if (generalEnabled) {
      readEnabled = true;
      createEnabled = true;
      editEnabled = true;
      deleteEnabled = true;
    } else {
      readEnabled = false;
      createEnabled = false;
      editEnabled = false;
      deleteEnabled = false;
    }
  }
  
  function toggleBusiness() {
    if (businessEnabled) {
      usersEnabled = true;
      teamsEnabled = true;
      businessSettingsEnabled = true;
      permissionsEnabled = true;
      billingsEnabled = true;
    } else {
      usersEnabled = false;
      teamsEnabled = false;
      businessSettingsEnabled = false;
      permissionsEnabled = false;
      billingsEnabled = false;
    }
  }
  
  // Update businessEnabled when individual permissions change
  $: businessEnabled = usersEnabled || teamsEnabled || businessSettingsEnabled || permissionsEnabled || billingsEnabled;
  
  function toggleGeneralSection() {
    generalExpanded = !generalExpanded;
  }
  
  function toggleBusinessSection() {
    businessExpanded = !businessExpanded;
  }
  
  function toggleVisibilitySection() {
    visibilityExpanded = !visibilityExpanded;
  }
  
  async function handleSubmit() {
    if (!teamName || !businessId) {
      error = 'Please fill in the team name';
      return;
    }
    
    loading = true;
    error = '';
    success = '';
    
    try {
      if (isEditMode && editTeamId) {
        // Update existing team
        const updateTeamResult = await BusinessService.updateTeam(businessId, editTeamId, {
          name: teamName,
          permissions: {
            view: readEnabled,
            create: createEnabled,
            edit: editEnabled,
            delete: deleteEnabled,
            assign: false, // This might need to be handled separately
            manageUsers: usersEnabled
          }
        });
        
        if (!updateTeamResult.success) {
          throw new Error(updateTeamResult.error || 'Failed to update team');
        }
        
        // Update team members
        // First, remove all current members
        const currentMembers = editTeamMembers;
        for (const userId of currentMembers) {
          if (!selectedUsers.includes(userId)) {
            const removeResult = await BusinessUtils.removeUserFromTeam(
              businessId,
              editTeamId,
              userId
            );
            
            if (!removeResult.success) {
              console.warn(`Failed to remove user ${userId} from team:`, removeResult.error);
            }
          }
        }
        
        // Then, add new members
        for (const userId of selectedUsers) {
          if (!currentMembers.includes(userId)) {
            const addResult = await BusinessUtils.addUserToTeam(
              businessId,
              editTeamId,
              userId
            );
            
            if (!addResult.success) {
              console.warn(`Failed to add user ${userId} to team:`, addResult.error);
            }
          }
        }
        
        success = 'Team updated successfully!';
        
        // Dispatch success event
        dispatch('save', {
          teamId: editTeamId,
          teamName,
          teamDescription,
          selectedUsers,
          permissions: {
            view: readEnabled,
            create: createEnabled,
            edit: editEnabled,
            delete: deleteEnabled,
            assign: false,
            manageUsers: usersEnabled
          },
          visibility: selectedVisibility
        });
        
      } else {
        // Create new team
      const createTeamResult = await BusinessService.createTeam(businessId, {
        name: teamName,
        permissions: {
            view: readEnabled,
            create: createEnabled,
            edit: editEnabled,
            delete: deleteEnabled,
          assign: false,
            manageUsers: usersEnabled
        },
        members: [],
        createdBy: 'current-user' // This should be the actual current user ID
      });
      
      if (!createTeamResult.success || !createTeamResult.data) {
        throw new Error(createTeamResult.error || 'Failed to create team');
      }
      
      const teamId = createTeamResult.data.id;
      
      // Add selected users to the team
      for (const userId of selectedUsers) {
        const addToTeamResult = await BusinessUtils.addUserToTeam(
          businessId,
          teamId,
          userId
        );
        
        if (!addToTeamResult.success) {
          console.warn(`Failed to add user ${userId} to team:`, addToTeamResult.error);
          // Continue with other users even if one fails
        }
      }
      
      success = 'Team created successfully!';
      
      // Dispatch success event
      dispatch('save', {
        team: createTeamResult.data,
        teamName,
        teamDescription,
        selectedUsers
      });
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        closeModal();
      }, 1500);
      
    } catch (err: any) {
      error = err.message || (isEditMode ? 'Failed to update team' : 'Failed to create team');
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} team:`, err);
    } finally {
      loading = false;
    }
  }
  
  // Handle escape key
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      closeModal();
    }
  }
  
  onMount(() => {
    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  });
</script>

{#if isOpen}
  <!-- Gray overlay background -->
  <div 
    class="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
    on:click={handleOverlayClick}
    role="button"
    tabindex="0"
    on:keydown={(e) => e.key === 'Escape' && closeModal()}
  ></div>
  
  <!-- Modal panel -->
  <div class="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col {isOpen ? 'translate-x-0' : 'translate-x-full'}">
    <div class="rounded-lg shadow-xl w-full max-w-md h-full">
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b">
        <button 
          on:click={closeModal}
          class="absolute right-6 text-black hover:text-gray-600 transition-colors"
          aria-label="Close modal"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <div class="flex-1 text-center">
          <h2 class="text-lg font-semibold text-gray-900">{isEditMode ? 'Edit Team' : 'Add Team'}</h2>
        </div>
      </div>
      
      <!-- Content -->
      <div class="flex-1 overflow-y-auto px-6 py-4 h-[calc(100vh-18.75rem)]">
        <!-- Error Message -->
        {#if error}
          <div class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        {/if}
        
        <!-- Success Message -->
        {#if success}
          <div class="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        {/if}
        
        <!-- Form -->
        <form on:submit|preventDefault={handleSubmit} class="space-y-6">
          <!-- 1. Team Name -->
          <div>
            <label for="teamName" class="block text-sm font-medium text-gray-700 mb-1">
              1. Team Name *
            </label>
            <input
              id="teamName"
              type="text"
              bind:value={teamName}
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter team name"
              required
              disabled={loading}
            />
          </div>
          
          <!-- 2. Team Description -->
          <div>
            <label for="teamDescription" class="block text-sm font-medium text-gray-700 mb-1">
              2. Team Description
            </label>
            <textarea
              id="teamDescription"
              bind:value={teamDescription}
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter team description"
              disabled={loading}
            ></textarea>
          </div>
          
          <!-- 3. Select Users -->
          <div>
            <label for="user-selection" class="block text-sm font-medium text-gray-700 mb-2">
              3. Select Users
            </label>
            <div id="user-selection" class="max-h-40 overflow-y-auto border border-gray-300 rounded-md p-2 space-y-2">
              {#each availableUsers as user}
                <label class="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    on:change={() => handleUserToggle(user.id)}
                    class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    disabled={loading}
                  />
                  <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">{user.name}</div>
                    <div class="text-xs text-gray-500">{user.email}</div>
                  </div>
                </label>
              {/each}
              {#if availableUsers.length === 0}
                <div class="text-sm text-gray-500 text-center py-2">No users available</div>
              {/if}
            </div>
          </div>
          
          <!-- 4. Teams Permissions (Collapsible) -->
          <div>
            <button
              type="button"
              on:click={togglePermissions}
              class="flex items-center justify-between w-full text-left text-sm font-medium text-gray-700 mb-2 hover:text-gray-900"
            >
              <span>4. Teams Permissions</span>
              <svg 
                class="w-4 h-4 transition-transform duration-200 {permissionsExpanded ? 'rotate-180' : ''}" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            
            {#if permissionsExpanded}
              <div class="space-y-2">
                <!-- General Permissions -->
                <div class="bg-gray-50 rounded-lg px-4 py-2">
                  <div class="flex items-center justify-between {generalExpanded ? 'mb-2' : ''}">
                    <h4 class="font-medium text-gray-900">General</h4>
                    <div class="flex items-center space-x-2">
                      <button 
                        type="button"
                        on:click={toggleGeneralSection}
                        class="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Toggle general permissions section"
                      >
                        <svg 
                          class="w-4 h-4 transition-transform duration-200 {generalExpanded ? 'rotate-180' : ''}" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </button>
                      <label class="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          bind:checked={generalEnabled}
                          on:change={toggleGeneral}
                          class="sr-only peer"
                        >
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                  
                  {#if generalExpanded}
                    <div class="space-y-1">
                      <!-- Read Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Read</div>
                          <div class="text-xs text-gray-500">View tasks, projects, goals and decisions</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={readEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Create Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Create</div>
                          <div class="text-xs text-gray-500">Create tasks, projects, goals and decisions</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={createEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Edit Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Edit</div>
                          <div class="text-xs text-gray-500">Edit tasks, projects, goals and decisions</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={editEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Delete Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Delete</div>
                          <div class="text-xs text-gray-500">Delete tasks, projects, goals and decisions</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={deleteEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  {/if}
                </div>
                
                <!-- Business Permissions -->
                <div class="bg-gray-50 rounded-lg px-4 py-2">
                  <div class="flex items-center justify-between {businessExpanded ? 'mb-2' : ''}">
                    <h4 class="font-medium text-gray-900">Business</h4>
                    <div class="flex items-center space-x-2">
                      <button 
                        type="button"
                        on:click={toggleBusinessSection}
                        class="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Toggle business permissions section"
                      >
                        <svg 
                          class="w-4 h-4 transition-transform duration-200 {businessExpanded ? 'rotate-180' : ''}" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </button>
                      <label class="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          bind:checked={businessEnabled}
                          on:change={toggleBusiness}
                          class="sr-only peer"
                        >
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                  
                  {#if businessExpanded}
                    <div class="space-y-1">
                      <!-- Users Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Users</div>
                          <div class="text-xs text-gray-500">Invite and Remove Users from the business</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={usersEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Teams Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Teams</div>
                          <div class="text-xs text-gray-500">Create and Remove Teams from the business</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={teamsEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Business Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Business</div>
                          <div class="text-xs text-gray-500">Modify Business settings</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={businessSettingsEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Permissions Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Permissions</div>
                          <div class="text-xs text-gray-500">Edit Permissions for Users</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={permissionsEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                      
                      <!-- Billings Permission -->
                      <div class="flex items-center justify-between">
                        <div>
                          <div class="font-medium text-sm text-gray-900">Billings</div>
                          <div class="text-xs text-gray-500">Manage or Modify Billing Details</div>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            bind:checked={billingsEnabled}
                            class="sr-only peer"
                          >
                          <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  {/if}
                </div>
                
                <!-- Visibility Permissions -->
                <div class="bg-gray-50 rounded-lg px-4 py-2">
                  <div class="flex items-center justify-between {visibilityExpanded ? 'mb-2' : ''}">
                    <h4 class="font-medium text-gray-900">Visibility</h4>
                    <div class="flex items-center space-x-2">
                      <button 
                        type="button"
                        on:click={toggleVisibilitySection}
                        class="text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Toggle visibility permissions section"
                      >
                        <svg 
                          class="w-4 h-4 transition-transform duration-200 {visibilityExpanded ? 'rotate-180' : ''}" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  {#if visibilityExpanded}
                    <div class="space-y-3">
                      <!-- Team Only Permission -->
                      <label class="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="visibility"
                          value="team"
                          bind:group={selectedVisibility}
                          class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300"
                        >
                        <div class="flex-1">
                          <div class="font-medium text-sm text-gray-900">Team Only</div>
                          <div class="text-xs text-gray-500">Can only see their assigned teams</div>
                        </div>
                      </label>
                      
                      <!-- Multi-Team Permission -->
                      <label class="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="visibility"
                          value="multi-team"
                          bind:group={selectedVisibility}
                          class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300"
                        >
                        <div class="flex-1">
                          <div class="font-medium text-sm text-gray-900">Multi-Team</div>
                          <div class="text-xs text-gray-500">Can see multiple assigned teams</div>
                        </div>
                      </label>
                      
                      <!-- Business (Read Only) Permission -->
                      <label class="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="visibility"
                          value="business-read"
                          bind:group={selectedVisibility}
                          class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300"
                        >
                        <div class="flex-1">
                          <div class="font-medium text-sm text-gray-900">Business (Read Only)</div>
                          <div class="text-xs text-gray-500">Can view everything across business, but not edit</div>
                        </div>
                      </label>
                      
                      <!-- Business (Full Access) Permission -->
                      <label class="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="visibility"
                          value="business-full"
                          bind:group={selectedVisibility}
                          class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300"
                        >
                        <div class="flex-1">
                          <div class="font-medium text-sm text-gray-900">Business (Full Access)</div>
                          <div class="text-xs text-gray-500">Can view and act on everything across business</div>
                        </div>
                      </label>
                    </div>
                  {/if}
                </div>
              </div>
            {/if}
          </div>
        </form>
      </div>
      
      <!-- Footer -->
      <div class="px-6 py-4 border-t">
        <div class="flex justify-end space-x-3">
          <button
            type="button"
            on:click={closeModal}
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            on:click={handleSubmit}
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !teamName}
          >
            {#if loading}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            {/if}
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Team' : 'Create Team')}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
