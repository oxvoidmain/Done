<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { BusinessService } from '$lib/services/business/businessService';
  import { BusinessUtils } from '$lib/services/business/businessUtils';
  import { UserService } from '$lib/services/user/userService';
  import type { Visibility } from '$lib/shared/models/business';
  
  const dispatch = createEventDispatcher();
  
  export let isOpen = false;
  export let businessId: string | null = null;
  
  // Form data
  let email = '';
  let displayName = '';
  let selectedPermission = '';
  let selectedVisibility: Visibility = 'team';
  let selectedProjects = '';
  
  // Business permissions
  let businessPermissionsEnabled = false;
  let businessPermissionsExpanded = true;
  let userPermission = true; // Default to true as shown in the image
  let teamsPermission = false;
  let businessPermission = false;
  let permissionsPermission = false;
  let billingsPermission = false;
  
  // UI state
  let loading = false;
  let error = '';
  let success = '';
  
  function handleOverlayClick() {
    closeModal();
  }
  
  function closeModal() {
    isOpen = false;
    resetForm();
    dispatch('close');
  }
  
  function resetForm() {
    email = '';
    displayName = '';
    selectedPermission = '';
    selectedVisibility = 'team';
    selectedProjects = '';
    businessPermissionsEnabled = false;
    userPermission = true; // Reset to default true state
    teamsPermission = false;
    businessPermission = false;
    permissionsPermission = false;
    billingsPermission = false;
    error = '';
    success = '';
  }
  
  async function handleSubmit() {
    if (!email || !displayName || !businessId) {
      error = 'Please fill in all required fields';
      return;
    }
    
    if (!email.includes('@')) {
      error = 'Please enter a valid email address';
      return;
    }
    
    loading = true;
    error = '';
    success = '';
    
    try {
      // First, check if user exists by email
      const existingUserResult = await UserService.getUserByEmail(email);
      
      let userId: string;
      
      if (existingUserResult.success && existingUserResult.data) {
        // User exists, use their ID
        userId = existingUserResult.data.id;
      } else {
        // Create new user
        const newUserResult = await UserService.createUser({
          name: displayName,
          email: email,
          displayName: displayName,
          role: 'User',
          isAdmin: false,
          department: 'Client'
        });
        
        if (!newUserResult.success || !newUserResult.data) {
          throw new Error(newUserResult.error || 'Failed to create user');
        }
        
        userId = newUserResult.data.id;
      }
      
      // Add user to business with default permissions
      const addUserResult = await BusinessUtils.addUserToBusinessWithDefaults(
        businessId,
        userId,
        displayName,
        email,
        false // Not primary owner
      );
      
      if (!addUserResult.success) {
        throw new Error(addUserResult.error || 'Failed to add user to business');
      }
      
      // Update visibility if needed
      if (selectedVisibility !== 'team') {
        await BusinessService.updateBusinessUser(businessId, userId, {
          visibility: selectedVisibility
        });
      }
      
      success = 'User added successfully!';
      
      // Dispatch success event
      dispatch('save', {
        user: addUserResult.data,
        email,
        displayName
      });
      
      // Close modal after a short delay
      setTimeout(() => {
        closeModal();
      }, 1500);
      
    } catch (err: any) {
      error = err.message || 'Failed to add user';
      console.error('Error adding user:', err);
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
          class="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close modal"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <div class="flex-1 text-center">
          <h2 class="text-xl font-semibold text-gray-900">Add User</h2>
        </div>
        <div class="w-6"></div> <!-- Spacer for centering -->
      </div>
      
      <!-- Content -->
      <div class="flex-1 overflow-y-auto px-6 py-2 space-y-2 h-[calc(100%-7.5rem)]">
        <!-- Error Message -->
        {#if error}
          <div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        {/if}
        
        <!-- Success Message -->
        {#if success}
          <div class="p-3 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        {/if}
        
        <!-- Form -->
        <form on:submit|preventDefault={handleSubmit} class="space-y-6">
          
          <!-- User Details Section -->
          <div class="space-y-1">
            <!-- Display Name -->
            <div>
              <label for="displayName" class="block text-sm font-medium text-gray-700 mb-2">
                User Display Name *
              </label>
              <input
                id="displayName"
                type="text"
                bind:value={displayName}
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Doe"
                required
                disabled={loading}
              />
            </div>
            
            <!-- Email -->
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                bind:value={email}
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="user@firm.com"
                required
                disabled={loading}
              />
            </div>
            
            <!-- Permission Dropdown -->
            <div>
              <label for="permission" class="block text-sm font-medium text-gray-700 mb-2">
                Select Permission (Optional)
              </label>
              <div class="relative">
                <select
                  id="permission"
                  bind:value={selectedPermission}
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  disabled={loading}
                >
                  <option value="">Select Permission (Optional)</option>
                  <option value="admin">Administrator</option>
                  <option value="manager">Manager</option>
                  <option value="user">User</option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- Project Visibility Section -->
          <div class="space-y-1">
            <h3 class="text-lg font-medium text-gray-900">Project Visibility</h3>
            
            <div class="space-y-1">
              <label class="flex items-start space-x-3 cursor-pointer">
                <input
                  type="radio"
                  bind:group={selectedVisibility}
                  value="business-full"
                  class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  disabled={loading}
                />
                <div>
                  <div class="font-medium text-gray-900">Full Participation</div>
                  <div class="text-sm text-gray-500">Can view and participate in all projects.</div>
                </div>
              </label>
              
              <label class="flex items-start space-x-3 cursor-pointer">
                <input
                  type="radio"
                  bind:group={selectedVisibility}
                  value="business-read"
                  class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  disabled={loading}
                />
                <div>
                  <div class="font-medium text-gray-900">Full View</div>
                  <div class="text-sm text-gray-500">Can view all projects, but only participate in the ones they are assigned to.</div>
                </div>
              </label>
              
              <label class="flex items-start space-x-3 cursor-pointer">
                <input
                  type="radio"
                  bind:group={selectedVisibility}
                  value="team"
                  class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  disabled={loading}
                />
                <div>
                  <div class="font-medium text-gray-900">Own Projects Only</div>
                  <div class="text-sm text-gray-500">Can view and participate only in the projects they are assigned to.</div>
                </div>
              </label>
              
              <label class="flex items-start space-x-3 cursor-pointer">
                <input
                  type="radio"
                  bind:group={selectedVisibility}
                  value="multi-team"
                  class="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  disabled={loading}
                />
                <div>
                  <div class="font-medium text-gray-900">Multi-Project</div>
                  <div class="text-sm text-gray-500">Can view and participate only in the projects they are assigned to, and view projects they are not assigned to.</div>
                </div>
              </label>
            </div>
            
            <!-- Project Selection Dropdown -->
            <div>
              <label for="projects" class="block text-sm font-medium text-gray-700 mb-2">
                Select Projects User can View
              </label>
              <div class="relative">
                <select
                  id="projects"
                  bind:value={selectedProjects}
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  disabled={loading}
                >
                  <option value="">Select Projects</option>
                  <option value="all">All Projects</option>
                  <option value="specific">Specific Projects</option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <!-- Decision Log Permissions Section -->
          <div class="space-y-1 bg-gray-50 rounded-lg px-4 py-2 h-[150px] flex flex-col">
            <h3 class="text-lg font-medium text-gray-900">Decision Log Permissions</h3>
            <div class="flex-1 flex items-center justify-center">
              <div class="text-gray-500 italic">Placeholder</div>
            </div>
          </div>

          <!-- Business Permissions Section -->
          <div class="space-y-1 {businessPermissionsExpanded ? 'bg-gray-50 rounded-lg px-4 py-2' : ''}">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <h3 class="text-lg font-medium text-gray-900">Business Permissions</h3>
              </div>
              <div class="flex items-center space-x-2">
                <button
                  type="button"
                  on:click={() => businessPermissionsExpanded = !businessPermissionsExpanded}
                  class="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Toggle business permissions section"
                >
                  <svg 
                    class="w-4 h-4 transform transition-transform duration-200 {businessPermissionsExpanded ? 'rotate-180' : ''}" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path>
                  </svg>
                </button>
                <button
                  type="button"
                  on:click={() => businessPermissionsEnabled = !businessPermissionsEnabled}
                  class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {businessPermissionsEnabled ? 'bg-blue-600' : 'bg-gray-200'}"
                  disabled={loading}
                >
                  <span class="sr-only">Enable business permissions</span>
                  <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {businessPermissionsEnabled ? 'translate-x-5' : 'translate-x-0'}"></span>
                </button>
              </div>
            </div>
            
            {#if businessPermissionsExpanded}
              <div class="space-y-1 pl-4 border-gray-200">
                <!-- Users Permission -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">Users</div>
                    <div class="text-sm text-gray-500">Invite and Remove Users from the business</div>
                  </div>
                  <button
                    type="button"
                    on:click={() => userPermission = !userPermission}
                    class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {userPermission ? 'bg-blue-600' : 'bg-gray-200'}"
                    disabled={loading}
                    aria-label="Toggle Users permission"
                  >
                    <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {userPermission ? 'translate-x-5' : 'translate-x-0'}"></span>
                  </button>
                </div>
                
                <!-- Teams Permission -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">Teams</div>
                    <div class="text-sm text-gray-500">Create and Remove Teams from the business</div>
                  </div>
                  <button
                    type="button"
                    on:click={() => teamsPermission = !teamsPermission}
                    class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {teamsPermission ? 'bg-blue-600' : 'bg-gray-200'}"
                    disabled={loading}
                    aria-label="Toggle Teams permission"
                  >
                    <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {teamsPermission ? 'translate-x-5' : 'translate-x-0'}"></span>
                  </button>
                </div>
                
                <!-- Business Permission -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">Business</div>
                    <div class="text-sm text-gray-500">Modify Business settings</div>
                  </div>
                  <button
                    type="button"
                    on:click={() => businessPermission = !businessPermission}
                    class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {businessPermission ? 'bg-blue-600' : 'bg-gray-200'}"
                    disabled={loading}
                    aria-label="Toggle Business permission"
                  >
                    <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {businessPermission ? 'translate-x-5' : 'translate-x-0'}"></span>
                  </button>
                </div>
                
                <!-- Permissions Permission -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">Permissions</div>
                    <div class="text-sm text-gray-500">Edit Permissions for Users</div>
                  </div>
                  <button
                    type="button"
                    on:click={() => permissionsPermission = !permissionsPermission}
                    class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {permissionsPermission ? 'bg-blue-600' : 'bg-gray-200'}"
                    disabled={loading}
                    aria-label="Toggle Permissions permission"
                  >
                    <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {permissionsPermission ? 'translate-x-5' : 'translate-x-0'}"></span>
                  </button>
                </div>
                
                <!-- Billings Permission -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-medium text-gray-900">Billings</div>
                    <div class="text-sm text-gray-500">Manage or Modify Billing Details</div>
                  </div>
                  <button
                    type="button"
                    on:click={() => billingsPermission = !billingsPermission}
                    class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {billingsPermission ? 'bg-blue-600' : 'bg-gray-200'}"
                    disabled={loading}
                    aria-label="Toggle Billings permission"
                  >
                    <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {billingsPermission ? 'translate-x-5' : 'translate-x-0'}"></span>
                  </button>
                </div>
              </div>
            {/if}
          </div>
        </form>
      </div>
      
      <!-- Footer -->
      <div class="px-6 py-2 border-t">
        <div class="flex justify-center">
          <button
            type="button"
            on:click={handleSubmit}
            class="px-8 py-3 w-[90%] text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !email || !displayName}
          >
            {#if loading}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            {/if}
            {loading ? 'Adding...' : 'Add User'}
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
