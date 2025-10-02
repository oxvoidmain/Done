<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  export let userName = '';
  export let isOpen = false;
  
  // Permission states
  let generalExpanded = true;
  let businessExpanded = false;
  let visibilityExpanded = false;
  
  let generalEnabled = false;
  let readEnabled = true;
  let createEnabled = false;
  let editEnabled = false;
  let deleteEnabled = false;
  
  // Business permissions
  let businessEnabled = false;
  let usersEnabled = true;
  let teamsEnabled = false;
  let businessSettingsEnabled = false;
  let permissionsEnabled = false;
  let billingsEnabled = false;
  
  // Visibility permissions
  let visibilityEnabled = false;
  let teamOnlyEnabled = true;
  let multiTeamEnabled = false;
  let businessReadOnlyEnabled = false;
  let businessFullAccessEnabled = false;
  
  function closeModal() {
    dispatch('close');
  }
  
  function saveChanges() {
    const permissions = {
      general: {
        enabled: generalEnabled,
        read: readEnabled,
        create: createEnabled,
        edit: editEnabled,
        delete: deleteEnabled
      },
      business: {
        users: usersEnabled,
        teams: teamsEnabled,
        business: businessSettingsEnabled,
        permissions: permissionsEnabled,
        billings: billingsEnabled
      },
      visibility: {
        teamOnly: teamOnlyEnabled,
        multiTeam: multiTeamEnabled,
        businessReadOnly: businessReadOnlyEnabled,
        businessFullAccess: businessFullAccessEnabled
      }
    };
    
    dispatch('save', { userName, permissions });
    closeModal();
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
  
  function toggleGeneralSection() {
    generalExpanded = !generalExpanded;
  }
  
  function toggleBusinessSection() {
    businessExpanded = !businessExpanded;
  }
  
  function toggleVisibilitySection() {
    visibilityExpanded = !visibilityExpanded;
  }

  function toggleVisibility() {
    if (visibilityEnabled) {
      teamOnlyEnabled = true;
      multiTeamEnabled = false;
      businessReadOnlyEnabled = false;
      businessFullAccessEnabled = false;
    } else {
      teamOnlyEnabled = false;
      multiTeamEnabled = false;
      businessReadOnlyEnabled = false;
      businessFullAccessEnabled = false;
    }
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
      <div class="px-6 py-2 space-y-2 overflow-y-auto h-[calc(100vh-18rem)]"  >
        <div class="text-lg font-semibold text-gray-900">Permissions</div>
        <!-- General Permissions -->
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
        
        <!-- Business Permissions -->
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
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  bind:checked={visibilityEnabled}
                  on:change={toggleVisibility}
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
          
          {#if visibilityExpanded}
            <div class="space-y-1">
              <!-- Team Only Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-sm text-gray-900">Team Only</div>
                  <div class="text-xs text-gray-500">Can only see their assigned</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={teamOnlyEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              
              <!-- Multi-Team Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-sm text-gray-900">Multi-Team</div>
                  <div class="text-xs text-gray-500">Can view selected teams</div>
                </div>
                <div class="flex items-center space-x-2">
                  <button class="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded transition-colors">
                    Select
                    <svg class="w-3 h-3 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>
                  <!-- <label class="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      bind:checked={multiTeamEnabled}
                      class="sr-only peer"
                    >
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label> -->
                </div>
              </div>
              
              <!-- Business (Read Only) Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-sm text-gray-900">Business (Read Only)</div>
                  <div class="text-xs text-gray-500">Can view everything across business, but not edit</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={businessReadOnlyEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              
              <!-- Business (Full Access) Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-sm text-gray-900">Business (Full Access)</div>
                  <div class="text-xs text-gray-500">Can view and act on everything across business</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={businessFullAccessEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          {/if}
        </div>
      </div>
      
      <!-- Footer -->
      <div class="p-4">
        <button 
          on:click={saveChanges}
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
        >
          Save Changes
        </button>
      </div>
    </div>
  </div>
{/if}