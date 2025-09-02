<script lang="ts">
  export let isLinked: boolean = false;
  export let linkText: string = 'Linked to';
  export let size: 'sm' | 'md' | 'lg' = 'sm';

  import { UI_SIZE_CONFIG, UI_ICON_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const sizeClasses = UI_SIZE_CONFIG[size];
  const iconSizeClasses = UI_ICON_SIZE_CONFIG[size];
</script>

{#if isLinked}
  <div class="flex items-center text-gray-500 {sizeClasses}">
    <svg class="mr-1 {iconSizeClasses}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
    </svg>
    <span>{linkText}</span>
  </div>
{/if} 