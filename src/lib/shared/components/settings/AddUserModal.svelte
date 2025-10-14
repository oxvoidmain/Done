<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { BusinessService } from '$lib/services/business/businessService';
  import { BusinessUtils } from '$lib/services/business/businessUtils';
  import { TemplateService } from '$lib/services/business';
  import { UserService } from '$lib/services/user/userService';
  import CreateTemplateModal from './CreateTemplateModal.svelte';
  import { authStore } from '$lib/stores/authStore';
  import type { Visibility, BusinessPermissionTemplate } from '$lib/shared/models/business';
  import type { PermissionTemplate } from '$lib/shared/models/template';
  
  const dispatch = createEventDispatcher();
  
  export let isOpen = false;
  export let businessId: string | null = null;
  
  // Form data
  let email = '';
  let displayName = '';
  let selectedPermission: BusinessPermissionTemplate | string | '' = '';
  let selectedVisibility: Visibility = 'team';
  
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
  let templateExpanded = false;
  let projectsExpanded = false;
  let createTemplateModalOpen = false;
  
  // Template state
  let businessTemplates: PermissionTemplate[] = [];
  let templatesLoading = false;
  let openDropdownId: string | null = null;
  let editTemplateModalOpen = false;
  let selectedTemplateForEdit: PermissionTemplate | null = null;
  
  // Project selection state
  let availableProjects = [
    { id: 'nps1', name: 'Net Promoter Score', enabled: true },
    { id: 'growth1', name: 'Growth Plan', enabled: true },
    { id: 'nps2', name: 'Net Promoter Score', enabled: true },
    { id: 'growth2', name: 'Growth Plan', enabled: true },
    { id: 'marketing', name: 'Marketing Campaign', enabled: false },
    { id: 'sales', name: 'Sales Pipeline', enabled: false },
    { id: 'development', name: 'Development Project', enabled: false },
    { id: 'research', name: 'Research Initiative', enabled: false }
  ];
  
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
    businessPermissionsEnabled = false;
    userPermission = true; // Reset to default true state
    teamsPermission = false;
    businessPermission = false;
    permissionsPermission = false;
    billingsPermission = false;
    templateExpanded = false;
    projectsExpanded = false;
    createTemplateModalOpen = false;
    // Reset project toggles to default state
    availableProjects = availableProjects.map(project => ({
      ...project,
      enabled: project.id === 'nps1' || project.id === 'growth1' || project.id === 'nps2' || project.id === 'growth2'
    }));
    error = '';
    success = '';
  }
  
  function toggleProject(projectId: string) {
    availableProjects = availableProjects.map(project => 
      project.id === projectId 
        ? { ...project, enabled: !project.enabled }
        : project
    );
  }
  
  function openCreateTemplateModal() {
    createTemplateModalOpen = true;
  }
  
  async function loadBusinessTemplates() {
    if (!businessId) return;
    
    templatesLoading = true;
    try {
      const result = await TemplateService.getBusinessTemplates(businessId);
      if (result.success && result.data) {
        businessTemplates = result.data;
      }
    } catch (err) {
      console.error('Error loading business templates:', err);
    } finally {
      templatesLoading = false;
    }
  }

  function handleTemplateCreated(event: CustomEvent) {
    // Handle template creation/update success
    const { template, isEdit } = event.detail;
    console.log(isEdit ? 'Template updated:' : 'Template created:', template);
    
    if (isEdit) {
      // Update existing template in the list
      businessTemplates = businessTemplates.map(t => 
        t.id === template.id ? template : t
      );
      editTemplateModalOpen = false;
    } else {
      // Add the new template to the list
      businessTemplates = [template, ...businessTemplates];
      createTemplateModalOpen = false;
    }
    
    // Dispatch event to parent component to refresh templates or handle the new template
    dispatch('templateCreated', { template, isEdit });
    
    // You could also automatically select this new template
    // selectedPermission = 'custom'; // If you want to select the newly created template
  }

  function toggleDropdown(templateId: string) {
    openDropdownId = openDropdownId === templateId ? null : templateId;
  }

  function closeDropdown() {
    openDropdownId = null;
  }

  async function handleEditTemplate(template: PermissionTemplate) {
    closeDropdown();
    console.log('Opening edit modal for template:', template);
    selectedTemplateForEdit = template;
    editTemplateModalOpen = true;
  }

  async function handleRemoveTemplate(template: PermissionTemplate) {
    closeDropdown();
    
    if (confirm(`Are you sure you want to remove "${template.name}"?`)) {
      try {
        const result = await TemplateService.deleteTemplate(template.id);
        if (result.success) {
          // Remove template from the list
          businessTemplates = businessTemplates.filter(t => t.id !== template.id);
          success = `Template "${template.name}" removed successfully!`;
          setTimeout(() => success = '', 3000);
        } else {
          error = result.error || 'Failed to remove template';
        }
      } catch (err) {
        error = 'Failed to remove template';
        console.error('Error removing template:', err);
      }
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
      
      // Prepare business permissions based on toggle states
      const businessPermissions = businessPermissionsEnabled ? {
        users: userPermission,
        teams: teamsPermission,
        business: businessPermission,
        permissions: permissionsPermission,
        billing: billingsPermission
      } : undefined;

      // Prepare project assignments
      const projectAssignments = availableProjects.map(project => ({
        id: project.id,
        name: project.name,
        enabled: project.enabled
      }));

      // Prepare decision log permissions (placeholder for now)
      const decisionLogPermissions = {
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false
      };

      // Add user to business with full configuration
      const addUserResult = await BusinessUtils.addUserToBusinessWithConfig(
        businessId,
        userId,
        displayName,
        email,
        {
          permissionTemplate: (selectedPermission as BusinessPermissionTemplate) || undefined,
          visibility: selectedVisibility,
          businessPermissions: businessPermissions,
          projectAssignments: projectAssignments,
          decisionLogPermissions: decisionLogPermissions,
          isPrimaryOwner: false
        }
      );
      
      if (!addUserResult.success) {
        throw new Error(addUserResult.error || 'Failed to add user to business');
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
    document.addEventListener('click', closeDropdown); // Close dropdown when clicking outside
    loadBusinessTemplates();
    return () => {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('click', closeDropdown);
    };
  });

  // Reload templates when businessId changes
  $: if (businessId) {
    loadBusinessTemplates();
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
                placeholder="user@test.com"
                required
                disabled={loading}
              />
            </div>
            
            <!-- Template Selection -->
            <div class="pt-6">
              <div class="bg-white border border-gray-200 rounded-lg shadow-sm">
                <!-- Header -->
                <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50"
                     role="button"
                     tabindex="0"
                     on:click={() => templateExpanded = !templateExpanded}
                     on:keydown={(e) => e.key === 'Enter' && (templateExpanded = !templateExpanded)}>
                  <span class="text-sm font-medium text-gray-500">Select Template (Optional)</span>
                  <svg class="w-4 h-4 text-gray-400 transform transition-transform duration-200 {templateExpanded ? ' rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
                
                {#if templateExpanded}
                  <!-- Template List -->
                  <div class="max-h-48 overflow-y-auto">
                    {#if templatesLoading}
                      <div class="flex items-center justify-center py-4">
                        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span class="ml-2 text-xs text-gray-600">Loading templates...</span>
                      </div>
                    {:else}
                      <!-- System Templates -->
                      <!-- Owner Template -->
                      <div class="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer {selectedPermission === 'owner' ? 'bg-blue-50' : ''}" 
                           role="button"
                           tabindex="0"
                           on:click={() => selectedPermission = 'owner'}
                           on:keydown={(e) => e.key === 'Enter' && (selectedPermission = 'owner')}>
                        <span class="text-sm font-semibold text-gray-700">Owner Template</span>
                        <!-- <button class="p-1 hover:bg-gray-200 rounded-full" type="button" aria-label="Owner template options">
                          <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                          </svg>
                        </button> -->
                      </div>
                      
                      <!-- Admin Template -->
                      <div class="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer {selectedPermission === 'admin' ? 'bg-blue-50' : ''}" 
                           role="button"
                           tabindex="0"
                           on:click={() => selectedPermission = 'admin'}
                           on:keydown={(e) => e.key === 'Enter' && (selectedPermission = 'admin')}>
                        <span class="text-sm font-semibold text-gray-700">Admin Template</span>
                        <!-- <button class="p-1 hover:bg-gray-200 rounded-full" type="button" aria-label="Admin template options">
                          <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                          </svg>
                        </button> -->
                      </div>
                      
                      <!-- Member Template -->
                      <div class="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer {selectedPermission === 'member' ? 'bg-blue-50' : ''}" 
                           role="button"
                           tabindex="0"
                           on:click={() => selectedPermission = 'member'}
                           on:keydown={(e) => e.key === 'Enter' && (selectedPermission = 'member')}>
                        <span class="text-sm font-semibold text-gray-700">Member Template</span>
                        <!-- <button class="p-1 hover:bg-gray-200 rounded-full" type="button" aria-label="Member template options">
                          <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                          </svg>
                        </button> -->
                      </div>

                      <!-- Business Templates -->
                      {#if businessTemplates.length > 0}
                        <div class="border-t border-gray-200 my-2"></div>
                        {#each businessTemplates as template (template.id)}
                          <div class="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer {selectedPermission === template.id ? 'bg-blue-50' : ''}" 
                               role="button"
                               tabindex="0"
                               on:click={() => selectedPermission = template.id}
                               on:keydown={(e) => e.key === 'Enter' && (selectedPermission = template.id)}>
                            <div class="flex-1">
                              <span class="text-sm font-semibold text-gray-700">{template.name}</span>
                              {#if template.description}
                                <div class="text-xs text-gray-500 mt-1">{template.description}</div>
                              {/if}
                            </div>
                            <div class="relative">
                              <button 
                                class="p-1 hover:bg-gray-200 rounded-full" 
                                type="button" 
                                aria-label="{template.name} template options"
                                on:click|stopPropagation={() => toggleDropdown(template.id)}
                              >
                                <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                                </svg>
                              </button>
                              
                              {#if openDropdownId === template.id}
                                <div class="absolute right-0 top-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                                  <button
                                    class="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
                                    on:click|stopPropagation={() => handleEditTemplate(template)}
                                  >
                                    <div class="flex items-center">
                                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                      </svg>
                                      Edit
                                    </div>
                                  </button>
                                  <button
                                    class="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                                    on:click|stopPropagation={() => handleRemoveTemplate(template)}
                                  >
                                    <div class="flex items-center">
                                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                      </svg>
                                      Remove
                                    </div>
                                  </button>
                                </div>
                              {/if}
                            </div>
                          </div>
                        {/each}
                      {/if}
                    {/if}
                  </div>
                  
                  <!-- Add New Button -->
                  <div class="border-t border-gray-100 p-4">
                    <button 
                      type="button"
                      on:click={openCreateTemplateModal}
                      class="w-full flex items-center justify-center px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors duration-200"
                      disabled={loading}
                    >
                      <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                      </svg>
                      <span class="text-sm font-medium">Add New</span>
                    </button>
                  </div>
                {/if}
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
            
            <!-- Project Selection -->
            <div class="pt-6 pl-6">
              <div class="bg-white border border-gray-200 rounded-lg shadow-sm">
                <!-- Header -->
                <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50"
                     role="button"
                     tabindex="0"
                     on:click={() => projectsExpanded = !projectsExpanded}
                     on:keydown={(e) => e.key === 'Enter' && (projectsExpanded = !projectsExpanded)}>
                  <span class="text-sm font-semibold text-gray-900">Select Projects User Can View</span>
                  <svg class="w-4 h-4 text-gray-400 transform transition-transform duration-200 {projectsExpanded ? ' rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
                
                {#if projectsExpanded}
                  <!-- Project List -->
                  <div class="max-h-48 overflow-y-auto">
                    {#each availableProjects as project (project.id)}
                      <div class="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
                        <span class="text-sm font-medium text-gray-900">{project.name}</span>
                        <button
                          type="button"
                          on:click={() => toggleProject(project.id)}
                          class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 {project.enabled ? 'bg-blue-600' : 'bg-gray-200'}"
                          disabled={loading}
                          aria-label="Toggle {project.name} project"
                        >
                          <span class="sr-only">Toggle {project.name}</span>
                          <span class="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {project.enabled ? 'translate-x-5' : 'translate-x-0'}"></span>
                        </button>
                      </div>
                    {/each}
                  </div>
                {/if}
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

<!-- Create Template Modal -->
<CreateTemplateModal 
  bind:isOpen={createTemplateModalOpen}
  businessId={businessId}
  createdBy={$authStore.user?.id || null}
  on:save={handleTemplateCreated}
  on:close={() => createTemplateModalOpen = false}
/>

<!-- Edit Template Modal -->
<CreateTemplateModal 
  bind:isOpen={editTemplateModalOpen}
  businessId={businessId}
  createdBy={$authStore.user?.id || null}
  editTemplate={selectedTemplateForEdit}
  on:save={handleTemplateCreated}
  on:close={() => {
    editTemplateModalOpen = false;
    selectedTemplateForEdit = null;
  }}
/>
