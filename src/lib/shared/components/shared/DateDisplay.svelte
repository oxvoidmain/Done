<script lang="ts">
  export let startDate: string | undefined = undefined;
  export let dueDate: string | undefined = undefined;
  export let showLabels: boolean = true;
  export let size: 'sm' | 'md' | 'lg' = 'sm';
  export let isOverdue: boolean = false;

  import { UI_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const sizeClasses = UI_SIZE_CONFIG[size];

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  }

  function isDateOverdue(dateString: string): boolean {
    return new Date(dateString) < new Date();
  }
</script>

<div class="text-gray-500 {sizeClasses}">
  {#if startDate}
    <div class="mb-1">
      {#if showLabels}Start {/if}{formatDate(startDate)}
    </div>
  {/if}
  
  {#if dueDate}
    <div class="{isOverdue || isDateOverdue(dueDate) ? 'text-red-600' : ''}">
      {#if showLabels}Due {/if}{formatDate(dueDate)}
    </div>
  {/if}
</div> 