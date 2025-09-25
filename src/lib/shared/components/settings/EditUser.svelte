<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher();
  
  export let userName = '';
  export let isOpen = false;
  
  // Permission states
  let generalExpanded = true;
  let businessExpanded = false;
  
  let generalEnabled = false;
  let readEnabled = false;
  let createEnabled = false;
  let editEnabled = false;
  let deleteEnabled = false;
  
  let businessEnabled = false;
  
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
        enabled: businessEnabled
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
  
  function toggleGeneralSection() {
    generalExpanded = !generalExpanded;
  }
  
  function toggleBusinessSection() {
    businessExpanded = !businessExpanded;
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
      <div class="flex items-center justify-between p-6 border-b">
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
          <h2 class="text-lg font-semibold text-gray-900">{userName}</h2>
        </div>
        <div class="w-6"></div> <!-- Spacer for centering -->
      </div>
      
      <!-- Content -->
      <div class="p-6 space-y-4">
        <!-- General Permissions -->
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between mb-3">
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
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
          
          {#if generalExpanded}
            <div class="space-y-3">
              <!-- Read Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-gray-900">Read</div>
                  <div class="text-sm text-gray-500">View tasks, projects, goals and decisions</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={readEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              
              <!-- Create Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-gray-900">Create</div>
                  <div class="text-sm text-gray-500">Create tasks, projects, goals and decisions</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={createEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              
              <!-- Edit Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-gray-900">Edit</div>
                  <div class="text-sm text-gray-500">Edit tasks, projects, goals and decisions</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={editEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              
              <!-- Delete Permission -->
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-gray-900">Delete</div>
                  <div class="text-sm text-gray-500">Delete tasks, projects, goals and decisions</div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    bind:checked={deleteEnabled}
                    class="sr-only peer"
                  >
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          {/if}
        </div>
        
        <!-- Business Permissions -->
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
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
                  class="sr-only peer"
                >
                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
          
          {#if businessExpanded}
            <div class="mt-3">
              <!-- Business permissions content can be added here -->
              <div class="text-sm text-gray-500">Business-specific permissions</div>
            </div>
          {/if}
        </div>
      </div>
      
      <!-- Footer -->
      <div class="p-6 border-t">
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