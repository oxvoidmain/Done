<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { BusinessService } from '$lib/services/business/businessService';
  import { BusinessUtils } from '$lib/services/business/businessUtils';
  import { TemplateService } from '$lib/services/business';
  import { UserService } from '$lib/services/user/userService';
  import CreateTemplateModal from './CreateTemplateModal.svelte';
  import { authStore } from '$lib/stores/authStore';
  import type { Visibility, BusinessPermissionTemplate, UserAccessPermissions, BusinessUser } from '$lib/shared/models/business';
  import type { PermissionTemplate } from '$lib/shared/models/template';
  
  const dispatch = createEventDispatcher();
  
  export let isOpen = false;
  export let businessId: string | null = null;
  
  // Edit mode props
  export let editUser: BusinessUser | null = null;
  export let isEditMode = false;
  
  // Form data
  let email = 'user@firm.com';
  let displayName = 'John Doe';
  let selectedTemplate: PermissionTemplate | string | '' = '';
  
  // User Access Permissions - matching the image structure
  let userAccessPermissions: UserAccessPermissions = {
    goals: { area: 'Goals', create: true, view: true, edit: true, delete: true },
    decisions: { area: 'Decisions', create: false, view: false, edit: false, delete: false },
    projects: {
      all: { area: 'All', create: false, view: false, edit: false, delete: false },
      own: { area: 'Own', create: false, view: false, edit: false, delete: false },
      others: { area: 'Others', create: false, view: false, edit: false, delete: false }
    },
    tasks: {
      all: { area: 'All', create: false, view: false, edit: false, delete: false },
      own: { area: 'Own', create: false, view: false, edit: false, delete: false },
      others: { area: 'Others', create: false, view: false, edit: false, delete: false }
    },
    firmSettings: { area: 'Firm settings', create: false, view: false, edit: false, delete: false },
    users: { area: 'Users', create: false, view: false, edit: false, delete: false },
    permissions: { area: 'Permissions', create: false, view: false, edit: false, delete: false },
    billing: { area: 'Billing', create: false, view: false, edit: false, delete: false }
  };
  
  // UI state
  let loading = false;
  let error = '';
  let success = '';
  let templateExpanded = false;
  let createTemplateModalOpen = false;
  
  // Template state
  let businessTemplates: PermissionTemplate[] = [];
  let templatesLoading = false;
  let openDropdownId: string | null = null;
  let editTemplateModalOpen = false;
  let selectedTemplateForEdit: PermissionTemplate | null = null;
  
  function handleOverlayClick() {
    closeModal();
  }
  
  function closeModal() {
    isOpen = false;
    resetForm();
    dispatch('close');
  }
  
  function resetForm() {
    if (isEditMode && editUser) {
      // Populate form with existing user data
      email = editUser.email;
      displayName = editUser.displayName;
      
      // Set template if it exists
      if (editUser.permissionTemplateId) {
        selectedTemplate = editUser.permissionTemplateId;
      } else if (editUser.permissionTemplate) {
        selectedTemplate = editUser.permissionTemplate;
      } else {
        selectedTemplate = '';
      }
      
      // Set user access permissions if they exist
      if (editUser.userAccessPermissions) {
        userAccessPermissions = editUser.userAccessPermissions;
      } else {
        // Default permissions for existing users without new structure
        userAccessPermissions = {
          goals: { area: 'Goals', create: false, view: false, edit: false, delete: false },
          decisions: { area: 'Decisions', create: false, view: false, edit: false, delete: false },
          projects: {
            all: { area: 'All', create: false, view: false, edit: false, delete: false },
            own: { area: 'Own', create: false, view: false, edit: false, delete: false },
            others: { area: 'Others', create: false, view: false, edit: false, delete: false }
          },
          tasks: {
            all: { area: 'All', create: false, view: false, edit: false, delete: false },
            own: { area: 'Own', create: false, view: false, edit: false, delete: false },
            others: { area: 'Others', create: false, view: false, edit: false, delete: false }
          },
          firmSettings: { area: 'Firm settings', create: false, view: false, edit: false, delete: false },
          users: { area: 'Users', create: false, view: false, edit: false, delete: false },
          permissions: { area: 'Permissions', create: false, view: false, edit: false, delete: false },
          billing: { area: 'Billing', create: false, view: false, edit: false, delete: false }
        };
      }
    } else {
      // Default form for new users
      email = 'user@firm.com';
      displayName = 'John Doe';
      selectedTemplate = '';
      userAccessPermissions = {
        goals: { area: 'Goals', create: true, view: true, edit: true, delete: true },
        decisions: { area: 'Decisions', create: false, view: false, edit: false, delete: false },
        projects: {
          all: { area: 'All', create: false, view: false, edit: false, delete: false },
          own: { area: 'Own', create: false, view: false, edit: false, delete: false },
          others: { area: 'Others', create: false, view: false, edit: false, delete: false }
        },
        tasks: {
          all: { area: 'All', create: false, view: false, edit: false, delete: false },
          own: { area: 'Own', create: false, view: false, edit: false, delete: false },
          others: { area: 'Others', create: false, view: false, edit: false, delete: false }
        },
        firmSettings: { area: 'Firm settings', create: false, view: false, edit: false, delete: false },
        users: { area: 'Users', create: false, view: false, edit: false, delete: false },
        permissions: { area: 'Permissions', create: false, view: false, edit: false, delete: false },
        billing: { area: 'Billing', create: false, view: false, edit: false, delete: false }
      };
    }
    templateExpanded = false;
    createTemplateModalOpen = false;
    error = '';
    success = '';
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
    const { template, isEdit } = event.detail;
    console.log(isEdit ? 'Template updated:' : 'Template created:', template);
    
    if (isEdit) {
      businessTemplates = businessTemplates.map(t => 
        t.id === template.id ? template : t
      );
      editTemplateModalOpen = false;
    } else {
      businessTemplates = [template, ...businessTemplates];
      createTemplateModalOpen = false;
    }
    
    dispatch('templateCreated', { template, isEdit });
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
      if (isEditMode && editUser) {
        // Edit mode - update existing user
        const comprehensiveUpdate: Partial<BusinessUser> = {
          displayName,
          userAccessPermissions
        };
        
        // Update template if changed
        if (selectedTemplate) {
          if (typeof selectedTemplate === 'string') {
            comprehensiveUpdate.permissionTemplate = selectedTemplate as BusinessPermissionTemplate;
          } else {
            comprehensiveUpdate.permissionTemplateId = selectedTemplate.id;
          }
        }
        
        console.log('Updating user permissions:', comprehensiveUpdate);
        const updateResult = await BusinessService.updateBusinessUser(businessId, editUser.id, comprehensiveUpdate);
        console.log('Update result:', updateResult);
        
        if (!updateResult.success) {
          error = updateResult.error || 'Failed to update user';
          return;
        }
        
        success = 'User updated successfully!';
        
        // Dispatch success event
        dispatch('save', {
          user: updateResult.data,
          email,
          displayName,
          isEdit: true
        });
        
      } else {
        // Add mode - create new user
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
        
        // Prepare business permissions
        const businessPermissions = {
          users: false,
          teams: false,
          business: false,
          permissions: false,
          billing: false
        };

        // Add user to business with full configuration
        const addUserResult = await BusinessUtils.addUserToBusinessWithConfig(
          businessId,
          userId,
          displayName,
          email,
          {
            permissionTemplate: (selectedTemplate as BusinessPermissionTemplate) || undefined,
            visibility: 'team' as Visibility,
            businessPermissions: businessPermissions,
            userAccessPermissions: userAccessPermissions,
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
          displayName,
          isEdit: false
        });
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        closeModal();
      }, 1500);
      
    } catch (err: any) {
      error = err.message || (isEditMode ? 'Failed to update user' : 'Failed to add user');
      console.error('Error:', err);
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
    document.addEventListener('click', closeDropdown);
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
  
  // Reset form when editUser changes or modal opens
  $: if (isOpen) {
    resetForm();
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
      </div>
      
      <!-- Content -->
      <div class="flex-1 overflow-y-auto px-6 py-2 space-y-2 h-[calc(100%-8.25rem)]">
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
          <div class="space-y-2">
            <h2 class="text-sm font-semibold text-gray-900">User Details</h2>
            
            <div class='space-y-2 border border-gray-300 rounded-md p-2'>
               <!-- Display Name -->
               <div>
                 <label for="displayName" class="block text-xs font-medium text-gray-700 mb-2">
                   1. User Display Name *
                 </label>
                 <input
                   id="displayName"
                   type="text"
                   bind:value={displayName}
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs {displayName ? 'text-gray-400' : 'text-gray-900'}}"
                   placeholder="John Doe"
                   required
                   disabled={loading}
                 />
               </div>
               
               <!-- Email -->
               <div>
                 <label for="email" class="block text-xs font-medium text-gray-700 mb-2">
                   2. Email Address *
                 </label>
                 <input
                   id="email"
                   type="email"
                   bind:value={email}
                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs {email ? 'text-gray-400' : 'text-gray-900'}}"
                   placeholder="user@firm.com"
                   required
                   disabled={loading}
                 />
               </div>
             </div>
          </div>

          <!-- User Access Section -->
          <div class="space-y-4">
            <h2 class="text-sm font-semibold text-gray-900">User Access</h2>
            
            <!-- Template Selection -->
            <div>
              <div class="relative">
                <button
                  id="template-select"
                  type="button"
                  on:click={() => templateExpanded = !templateExpanded}
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent flex items-center justify-between text-xs text-gray-400 focus:text-gray-700"
                  disabled={loading}
                >
                  <span class="text-gray-700">{selectedTemplate || 'Select a template...'}</span>
                  <svg class="w-4 h-4 text-gray-400 transform transition-transform duration-200 {templateExpanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>
                
                {#if templateExpanded}
                  <div class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {#if templatesLoading}
                      <div class="flex items-center justify-center py-4">
                        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span class="ml-2 text-xs text-gray-600">Loading templates...</span>
                      </div>
                    {:else}
                      <!-- System Templates -->
                      <div class="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-b">System Templates</div>
                      
                      <button
                        type="button"
                        on:click={() => { selectedTemplate = 'owner'; templateExpanded = false; }}
                        class="w-full px-3 py-2 text-left hover:bg-gray-50 {selectedTemplate === 'owner' ? 'bg-blue-50' : ''}"
                      >
                        <span class="text-xs font-semibold text-gray-700">Owner Template</span>
                      </button>
                      
                      <button
                        type="button"
                        on:click={() => { selectedTemplate = 'admin'; templateExpanded = false; }}
                        class="w-full px-3 py-2 text-left hover:bg-gray-50 {selectedTemplate === 'admin' ? 'bg-blue-50' : ''}"
                      >
                        <span class="text-xs font-semibold text-gray-700">Admin Template</span>
                      </button>
                      
                      <button
                        type="button"
                        on:click={() => { selectedTemplate = 'member'; templateExpanded = false; }}
                        class="w-full px-3 py-2 text-left hover:bg-gray-50 {selectedTemplate === 'member' ? 'bg-blue-50' : ''}"
                      >
                        <span class="text-xs font-semibold text-gray-700">Member Template</span>
                      </button>

                      <!-- Business Templates -->
                      {#if businessTemplates.length > 0}
                        <div class="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide border-t border-b">Business Templates</div>
                        {#each businessTemplates as template (template.id)}
                          <div class="flex items-center justify-between px-3 py-2 hover:bg-gray-50 {selectedTemplate === template.id ? 'bg-blue-50' : ''}">
                            <button
                              type="button"
                              on:click={() => { selectedTemplate = template.id; templateExpanded = false; }}
                              class="flex-1 text-left"
                            >
                              <span class="text-xs font-semibold text-gray-700">{template.name}</span>
                              {#if template.description}
                                <div class="text-xs text-gray-500 mt-1">{template.description}</div>
                              {/if}
                            </button>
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
                                    class="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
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
                                    class="w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 last:rounded-b-lg"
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
                      
                      <!-- Add New Button -->
                      <div class="border-t border-gray-200 p-3">
                        <button 
                          type="button"
                          on:click={openCreateTemplateModal}
                          class="w-full flex items-center justify-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors duration-200"
                          disabled={loading}
                        >
                          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                          </svg>
                          <span class="text-xs font-medium">Add New</span>
                        </button>
                      </div>
                    {/if}
                  </div>
                {/if}
              </div>
            </div>
            
            <!-- Permissions Table -->
            <div class="overflow-x-auto border border-gray-300 rounded-md">
              <table class="w-full border border-gray-300 rounded-md overflow-hidden">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-2 py-3 text-left text-xs font-medium text-gray-700 border-r border-gray-300 text-center">Area</th>
                    <th class="px-2 py-3 text-center text-xs font-medium text-gray-700 border-r border-gray-300 text-center">Create</th>
                    <th class="px-2 py-3 text-center text-xs font-medium text-gray-700 border-r border-gray-300 text-center">View</th>
                    <th class="px-2 py-3 text-center text-xs font-medium text-gray-700 border-r border-gray-300 text-center">Edit</th>
                    <th class="px-2 py-3 text-center text-xs font-medium text-gray-700 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <!-- Goals -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Goals
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.goals.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.goals.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.goals.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.goals.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Decisions -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Decisions
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.decisions.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.decisions.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.decisions.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.decisions.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Projects - All -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300 pl-8">
                      All
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.all.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.all.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.all.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.all.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Projects - Own -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300 pl-8">
                      Own
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.own.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.own.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.own.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.own.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Projects - Others -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300 pl-8">
                      Others
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.others.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.others.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.others.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.projects.others.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Tasks - All -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Tasks
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.all.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.all.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.all.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.all.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Tasks - Own -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300 pl-8">
                      Own
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.own.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.own.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.own.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.own.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Tasks - Others -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300 pl-8">
                      Others
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.others.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.others.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.others.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.tasks.others.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Firm Settings -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Firm settings
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.firmSettings.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.firmSettings.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.firmSettings.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.firmSettings.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Users -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Users
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.users.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.users.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.users.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.users.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Permissions -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Permissions
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.permissions.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.permissions.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.permissions.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.permissions.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                  
                  <!-- Billing -->
                  <tr>
                    <td class="px-4 py-3 text-xs font-medium text-gray-900 border-r border-gray-300">
                      Billing
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.billing.create}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.billing.view}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center border-r border-gray-300">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.billing.edit}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        bind:checked={userAccessPermissions.billing.delete}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded text-xs text-gray-400 focus:text-gray-700"
                        disabled={loading}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </form>
      </div>
      
      <!-- Footer -->
      <div class="px-6 py-4 border-t border-gray-200">
        <div class="flex justify-center space-x-4">
          <button
            type="button"
            on:click={closeModal}
            class="px-8 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            on:click={handleSubmit}
            class="px-8 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || !email || !displayName}
          >
            {#if loading}
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            {/if}
            {loading ? (isEditMode ? 'Updating...' : 'Adding...') : 'Save'}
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