<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { BusinessService } from '$lib/services/business/businessService';
  import { UserService } from '$lib/services/user/userService';
  import type { BusinessUser, Visibility } from '$lib/shared/models/business';
  
  const dispatch = createEventDispatcher();
  
  export let userName = '';
  export let userId = '';
  export let businessId: string | null = null;
  export let isOpen = false;
  export let sourceTab: 'users' | 'teams' = 'users';
  export let teamId: string | null = null;
  
  // User data from Firestore
  let userData: BusinessUser | null = null;
  let loading = false;
  let error = '';
  let availableTeams: { id: string; name: string }[] = [];
  
  // Permission states
  let generalExpanded = true;
  let businessExpanded = true;
  let visibilityExpanded = sourceTab === 'users' ? true : false;
  
  // General permissions - will be populated from Firestore
  let generalEnabled = false;
  let readEnabled = false;
  let createEnabled = false;
  let editEnabled = false;
  let deleteEnabled = false;
  
  // Business permissions - will be populated from Firestore
  let businessEnabled = false;
  let usersEnabled = false;
  let teamsEnabled = false;
  let businessSettingsEnabled = false;
  let permissionsEnabled = false;
  let billingsEnabled = false;
  
  // Visibility permissions - will be populated from Firestore
  let selectedVisibility: Visibility = 'team';
  let selectedTeams: string[] = [];
  let showTeamSelection = false;
  
  // Load user data from Firestore
  async function loadUserData() {
    if (!userId) return;
    
    console.log('Loading user data for user:', userId, businessId);

    try {
      loading = true;
      error = '';
      
      // If no businessId, we're in mock mode - use default permissions
      if (!businessId) {
        // Set default permissions for mock mode
        userData = {
          id: userId,
          displayName: userName,
          email: '',
          joinedAt: new Date(),
          teamIds: [],
          teamPermissions: {},
          businessPermissions: {
            users: false,
            teams: false,
            business: false,
            permissions: false,
            billing: false
          },
          visibility: 'team' as Visibility,
          ownership: {
            isPrimaryOwner: false,
            canTransferOwnership: false
          }
        };
        populatePermissionStates();
        return;
      }
      
      // Load user data from business
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (userResult.success && userResult.data) {
        userData = userResult.data;
        console.log('User data loaded:', userData);
        populatePermissionStates();
      } else {
        error = 'Failed to load user data';
      }
      
      // Load available teams
      await loadAvailableTeams();
    } catch (err) {
      console.error('Error loading user data:', err);
      error = 'Failed to load user data';
    } finally {
      loading = false;
    }
  }
  
  // Populate permission states from user data
  function populatePermissionStates() {
    if (!userData) return;
    
    // Set business permissions
    const businessPerms = userData.businessPermissions;
    usersEnabled = businessPerms.users;
    teamsEnabled = businessPerms.teams;
    businessSettingsEnabled = businessPerms.business;
    permissionsEnabled = businessPerms.permissions;
    billingsEnabled = businessPerms.billing;
    
    // Set business enabled if any business permission is true
    businessEnabled = Object.values(businessPerms).some(perm => perm);
    
    // Set visibility
    selectedVisibility = userData.visibility;
    selectedTeams = userData.visibleTeamIds || userData.teamIds || [];
    
    // For general permissions, use the specific team ID if provided (from TeamsTab), 
    // otherwise use the first team ID (from UsersTab or default behavior)
    const targetTeamId = teamId || (userData.teamIds && userData.teamIds.length > 0 ? userData.teamIds[0] : null);
    const generalPerms = targetTeamId ? userData.teamPermissions[targetTeamId] : null;
    
    if (generalPerms) {
      generalEnabled = false;
      readEnabled = generalPerms.view || false;
      createEnabled = generalPerms.create || false;
      editEnabled = generalPerms.edit || false;
      deleteEnabled = generalPerms.delete || false;
    } else {
      // Default permissions if no team permissions found
      generalEnabled = false;
      readEnabled = true; // Most users should have read access
      createEnabled = false;
      editEnabled = false;
      deleteEnabled = false;
    }
  }
  
  // Load available teams for multi-team selection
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
  
  // Save changes to Firestore
  async function saveChanges() {
    if (!userData || !userId) return;
    
    try {
      loading = true;
      error = '';
      
      // Update business permissions
      const businessPermissions = {
        users: usersEnabled,
        teams: teamsEnabled,
        business: businessSettingsEnabled,
        permissions: permissionsEnabled,
        billing: billingsEnabled
      };
      
      // Handle mock mode (no businessId)
      if (!businessId) {
        // In mock mode, just dispatch the save event without updating Firestore
        dispatch('save', { 
          userName, 
          userId,
          businessId: null,
          permissions: {
            general: {
              enabled: generalEnabled,
              read: readEnabled,
              create: createEnabled,
              edit: editEnabled,
              delete: deleteEnabled
            },
            business: businessPermissions,
            visibility: selectedVisibility,
            visibleTeamIds: selectedVisibility === 'multi-team' ? selectedTeams : undefined
          }
        });
        closeModal();
        return;
      }
      
      // Prepare comprehensive update with all permissions
      const comprehensiveUpdate: Partial<BusinessUser> = {
        businessPermissions
      };
      
      // Update visibility
      comprehensiveUpdate.visibility = selectedVisibility;
      
      // Handle multi-team visibility
      if (selectedVisibility === 'multi-team') {
        if (!selectedTeams || selectedTeams.length === 0) {
          error = 'Multi-team visibility requires team selection';
          return;
        }
        comprehensiveUpdate.visibleTeamIds = selectedTeams;
      } else {
        // Clear visibleTeamIds for non-multi-team visibility
        comprehensiveUpdate.visibleTeamIds = undefined;
      }
      
      // Update team permissions if we have team data
      // Use the specific team ID if provided (from TeamsTab), otherwise use the first team ID
      const targetTeamId = teamId || (userData.teamIds && userData.teamIds.length > 0 ? userData.teamIds[0] : null);
      if (targetTeamId && userData.teamPermissions[targetTeamId]) {
        const updatedTeamPermissions = {
          ...userData.teamPermissions,
          [targetTeamId]: {
            ...userData.teamPermissions[targetTeamId],
            view: readEnabled,
            create: createEnabled,
            edit: editEnabled,
            delete: deleteEnabled
          }
        };
        comprehensiveUpdate.teamPermissions = updatedTeamPermissions;
      }
      
      console.log('Updating all permissions in one operation:', comprehensiveUpdate);
      const updateResult = await BusinessService.updateBusinessUser(businessId, userId, comprehensiveUpdate);
      console.log('Comprehensive update result:', updateResult);
      
      if (!updateResult.success) {
        error = updateResult.error || 'Failed to update permissions';
        return;
      }
      
      // Both updates succeeded
      dispatch('save', { 
        userName, 
        userId,
        businessId,
        permissions: {
          general: {
            enabled: generalEnabled,
            read: readEnabled,
            create: createEnabled,
            edit: editEnabled,
            delete: deleteEnabled
          },
          business: businessPermissions,
          visibility: selectedVisibility,
          visibleTeamIds: selectedVisibility === 'multi-team' ? selectedTeams : undefined
        }
      });
      closeModal();
    } catch (err) {
      console.error('Error saving changes:', err);
      error = 'Failed to save changes';
    } finally {
      loading = false;
    }
  }
  
  function closeModal() {
    dispatch('close');
  }
  
  // Load user data when component opens or userId changes
  $: if (isOpen && userId) {
    loadUserData();
  }
  
  function toggleGeneral() {
    // generalEnabled = !generalEnabled;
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

  function setVisibility(visibility: Visibility) {
    selectedVisibility = visibility;
    // Reset team selection when changing away from multi-team
    if (visibility !== 'multi-team') {
      selectedTeams = [];
      showTeamSelection = false;
    }
  }

  function toggleTeamSelectionPanel() {
    showTeamSelection = !showTeamSelection;
  }

  function toggleTeamSelection(teamId: string) {
    if (selectedTeams.includes(teamId)) {
      selectedTeams = selectedTeams.filter(id => id !== teamId);
    } else {
      selectedTeams = [...selectedTeams, teamId];
    }
  }

  function selectAllTeams() {
    selectedTeams = availableTeams.map(team => team.id);
  }

  function clearTeamSelection() {
    selectedTeams = [];
  }

  function handleOverlayClick(event: MouseEvent) {
    // Close modal when clicking on the overlay (gray background)
    if (event.target === event.currentTarget) {
      closeModal();
    }
  }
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
      <div class="flex items-center justify-between px-6 py-2 border-b">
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
          <h2 class="text-lg font-semibold text-gray-900">{userName}</h2>
        </div>

      </div>
      
      <!-- Content -->
      <div class="px-6 py-2 space-y-2 overflow-y-auto h-[calc(100%-7.75rem)]">
        <div class="text-lg font-semibold text-gray-900">Permissions</div>
        
        <!-- Loading State -->
        {#if loading}
          <div class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span class="ml-2 text-gray-600">Loading user data...</span>
          </div>
        {/if}
        
        <!-- Error State -->
        {#if error}
          <div class="bg-red-50 border border-red-200 rounded-lg p-3">
            <div class="flex items-center">
              <svg class="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span class="text-red-700 text-sm">{error}</span>
            </div>
          </div>
        {/if}
        <!-- Permission Sections - Only show when not loading and no error -->
        {#if !loading && !error && userData}
        
        <!-- General Permissions - Only show when sourceTab is 'teams' -->
        {#if sourceTab === 'teams'}
        <div class="bg-gray-50 rounded-lg px-4 py-2">
          <div class="flex items-center justify-between {generalExpanded ? 'mb-2' : ''}">
            <h4 class="font-medium text-gray-900">General</h4>
            <div class="flex items-center space-x-2">
              <button 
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
        {/if}
        
        <!-- Business Permissions - Only show when sourceTab is 'teams' -->
        {#if sourceTab === 'teams'}
        <div class="bg-gray-50 rounded-lg px-4 py-2">
          <div class="flex items-center justify-between {businessExpanded ? 'mb-2' : ''}">
            <h4 class="font-medium text-gray-900">Business</h4>
            <div class="flex items-center space-x-2">
              <button 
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
        {/if}
        
        <!-- Visibility Permissions -->
        <div class="bg-gray-50 rounded-lg px-4 py-2">
          <div class="flex items-center justify-between {visibilityExpanded ? 'mb-2' : ''}">
            <h4 class="font-medium text-gray-900">Visibility</h4>
            <div class="flex items-center space-x-2">
              <button 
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
              <div class="space-y-2">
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
                    <div class="text-xs text-gray-500">Can view selected teams across business</div>
                  </div>
                </label>
                
                {#if selectedVisibility === 'multi-team'}
                  <div class="ml-7 space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="text-sm text-gray-600">Selected teams: {selectedTeams.length}</span>
                      <button 
                        on:click={toggleTeamSelectionPanel}
                        class="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded transition-colors"
                      >
                        {showTeamSelection ? 'Hide' : 'Select Teams'}
                      </button>
                    </div>
                    
                    {#if showTeamSelection}
                      <div class="bg-white border border-gray-200 rounded-lg p-3 space-y-2 max-h-32 overflow-y-auto">
                        {#if availableTeams.length > 0}
                          <div class="flex justify-between items-center mb-2">
                            <span class="text-xs text-gray-500">Available Teams</span>
                            <div class="space-x-1">
                              <button 
                                on:click={selectAllTeams}
                                class="text-xs text-blue-600 hover:text-blue-800"
                              >
                                Select All
                              </button>
                              <span class="text-xs text-gray-300">|</span>
                              <button 
                                on:click={clearTeamSelection}
                                class="text-xs text-gray-600 hover:text-gray-800"
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                          
                          {#each availableTeams as team}
                            <label class="flex items-center space-x-2 cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={selectedTeams.includes(team.id)}
                                on:change={() => toggleTeamSelection(team.id)}
                                class="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                              >
                              <span class="text-sm text-gray-700">{team.name}</span>
                            </label>
                          {/each}
                        {:else}
                          <div class="text-xs text-gray-500 text-center py-2">
                            No teams available
                          </div>
                        {/if}
                      </div>
                    {/if}
                  </div>
                {/if}
              </div>
              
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
        {/if}
      </div>
      
      <!-- Footer -->
      <div class="p-4">
        <button 
          on:click={saveChanges}
          disabled={loading}
          class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
        >
          {#if loading}
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Saving...
          {:else}
            Save Changes
          {/if}
        </button>
      </div>
    </div>
  </div>
{/if}