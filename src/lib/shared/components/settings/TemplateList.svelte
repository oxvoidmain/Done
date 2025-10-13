<script lang="ts">
  import { onMount } from 'svelte';
  import { TemplateService } from '$lib/services/business';
  import type { PermissionTemplate } from '$lib/shared/models/template';

  export let businessId: string | null = null;
  export let onTemplateSelect: (template: PermissionTemplate) => void = () => {};

  let templates: PermissionTemplate[] = [];
  let loading = false;
  let error = '';

  async function loadTemplates() {
    if (!businessId) return;

    loading = true;
    error = '';
    
    try {
      const result = await TemplateService.getBusinessTemplates(businessId);
      if (result.success && result.data) {
        templates = result.data;
      } else {
        error = result.error || 'Failed to load templates';
      }
    } catch (err: any) {
      error = err.message || 'Failed to load templates';
      console.error('Error loading templates:', err);
    } finally {
      loading = false;
    }
  }

  function selectTemplate(template: PermissionTemplate) {
    onTemplateSelect(template);
  }

  onMount(() => {
    loadTemplates();
  });

  // Reload templates when businessId changes
  $: if (businessId) {
    loadTemplates();
  }
</script>

<div class="space-y-2">
  {#if loading}
    <div class="flex items-center justify-center py-4">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <span class="ml-2 text-sm text-gray-600">Loading templates...</span>
    </div>
  {:else if error}
    <div class="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
      {error}
    </div>
  {:else if templates.length === 0}
    <div class="p-3 bg-gray-100 border border-gray-300 text-gray-600 rounded text-center">
      No templates found
    </div>
  {:else}
    {#each templates as template (template.id)}
      <div 
        class="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
        on:click={() => selectTemplate(template)}
        role="button"
        tabindex="0"
        on:keydown={(e) => e.key === 'Enter' && selectTemplate(template)}
      >
        <div class="flex-1">
          <div class="font-medium text-gray-900">{template.name}</div>
          {#if template.description}
            <div class="text-sm text-gray-500 mt-1">{template.description}</div>
          {/if}
          <div class="text-xs text-gray-400 mt-1">
            Used {template.usageCount} times
            {#if template.lastUsedAt}
              • Last used {new Date(template.lastUsedAt).toLocaleDateString()}
            {/if}
          </div>
        </div>
        <div class="flex items-center space-x-2">
          {#if template.isDefault}
            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Default
            </span>
          {/if}
          {#if !template.isActive}
            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              Inactive
            </span>
          {/if}
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </div>
      </div>
    {/each}
  {/if}
</div>
