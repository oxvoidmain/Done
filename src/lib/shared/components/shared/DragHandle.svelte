<script lang="ts">
  export let size: 'sm' | 'md' | 'lg' = 'sm';
  export let onClick: () => void = () => {};

  import { UI_DRAG_HANDLE_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const sizeClasses = UI_DRAG_HANDLE_SIZE_CONFIG[size];
</script>

<button 
  class="text-gray-400 hover:text-gray-600 cursor-move transition-colors {sizeClasses}"
  on:click={onClick}
  aria-label="Drag to reorder"
>
  <svg fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 6a2 2 0 11-4 0 2 2 0 014 0zM8 12a2 2 0 11-4 0 2 2 0 014 0zM8 18a2 2 0 11-4 0 2 2 0 014 0zM20 6a2 2 0 11-4 0 2 2 0 014 0zM20 12a2 2 0 11-4 0 2 2 0 014 0zM20 18a2 2 0 11-4 0 2 2 0 014 0z"/>
  </svg>
</button> 