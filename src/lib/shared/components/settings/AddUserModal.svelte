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
  let selectedVisibility: Visibility = 'team';
  let selectedTeams: string[] = [];
  let availableTeams: { id: string; name: string }[] = [];
  
  // UI state
  let loading = false;
  let error = '';
  let success = '';
  
  // Load available teams when component opens
  $: if (isOpen && businessId) {
    loadAvailableTeams();
  }
  
  async function loadAvailableTeams() {
    if (!businessId) return;
    
    try {
      const teamsResult = await BusinessService.getBusinessTeams(businessId);
      if (teamsResult.success && teamsResult.data) {
        availableTeams = teamsResult.data.map(team => ({
          id: team.id,
          name: team.name
        }));
      }
    } catch (err) {
      console.error('Error loading teams:', err);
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
    email = '';
    displayName = '';
    selectedVisibility = 'team';
    selectedTeams = [];
    error = '';
    success = '';
  }
  
  function handleTeamToggle(teamId: string) {
    if (selectedTeams.includes(teamId)) {
      selectedTeams = selectedTeams.filter(id => id !== teamId);
    } else {
      selectedTeams = [...selectedTeams, teamId];
    }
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
        [], // Start with no teams, we'll add them separately
        false // Not primary owner
      );
      
      if (!addUserResult.success) {
        throw new Error(addUserResult.error || 'Failed to add user to business');
      }
      
      // Add user to each selected team (this updates both team members and user permissions)
      for (const teamId of selectedTeams) {
        const addToTeamResult = await BusinessUtils.addUserToTeam(
          businessId,
          teamId,
          userId
        );
        
        if (!addToTeamResult.success) {
          console.warn(`Failed to add user to team ${teamId}:`, addToTeamResult.error);
          // Continue with other teams even if one fails
        }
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
          class="absolute right-6 text-black hover:text-gray-600 transition-colors"
          aria-label="Close modal"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
        <div class="flex-1 text-center">
          <h2 class="text-lg font-semibold text-gray-900">Add New User</h2>
        </div>
      </div>
      
      <!-- Content -->
      <div class="flex-1 overflow-y-auto px-6 py-4">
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
        <form on:submit|preventDefault={handleSubmit} class="space-y-4">
          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              bind:value={email}
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="user@example.com"
              required
              disabled={loading}
            />
          </div>
          
          <!-- Display Name -->
          <div>
            <label for="displayName" class="block text-sm font-medium text-gray-700 mb-1">
              Display Name *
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
          
          <!-- Visibility -->
          <div>
            <fieldset>
              <legend class="block text-sm font-medium text-gray-700 mb-2">
                Visibility Level
              </legend>
              <div class="space-y-2">
                <label class="flex items-center">
                  <input
                    type="radio"
                    bind:group={selectedVisibility}
                    value="team"
                    class="text-blue-600 focus:ring-blue-500"
                    disabled={loading}
                  />
                  <span class="ml-2 text-sm text-gray-700">Team Only</span>
                </label>
                <label class="flex items-center">
                  <input
                    type="radio"
                    bind:group={selectedVisibility}
                    value="business"
                    class="text-blue-600 focus:ring-blue-500"
                    disabled={loading}
                  />
                  <span class="ml-2 text-sm text-gray-700">Business Wide</span>
                </label>
              </div>
            </fieldset>
          </div>
          
          <!-- Team Selection -->
          {#if availableTeams.length > 0}
            <div>
              <fieldset>
                <legend class="block text-sm font-medium text-gray-700 mb-2">
                  Assign to Teams
                </legend>
                <div class="space-y-2 max-h-32 overflow-y-auto border border-gray-200 rounded-md p-2">
                  {#each availableTeams as team}
                    <label class="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedTeams.includes(team.id)}
                        on:change={() => handleTeamToggle(team.id)}
                        class="text-blue-600 focus:ring-blue-500"
                        disabled={loading}
                      />
                      <span class="ml-2 text-sm text-gray-700">{team.name}</span>
                    </label>
                  {/each}
                </div>
              </fieldset>
            </div>
          {/if}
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
