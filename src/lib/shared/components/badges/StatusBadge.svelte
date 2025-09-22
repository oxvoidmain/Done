<svelte:options runes={true} />

<script lang="ts">
  let {
    status,
    showDot = true,
    size = 'sm'
  }: {
    status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
    showDot?: boolean;
    size?: 'sm' | 'md' | 'lg';
  } = $props();

  import { STATUS_CONFIG } from '$lib/shared/constants/status';
  import { UI_SIZE_CONFIG, UI_DOT_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const statusConfig = STATUS_CONFIG;
  const sizeConfig = UI_SIZE_CONFIG;
  const dotSizeConfig = UI_DOT_SIZE_CONFIG;

  const config = statusConfig[status];
  const sizeClasses = sizeConfig[size];
  const dotSizeClasses = dotSizeConfig[size];
</script>

<button class="flex items-center rounded-full font-medium transition-colors {sizeClasses} {config.color} hover:opacity-80">
  {#if showDot}
    <div class="rounded-full mr-2 {dotSizeClasses} {config.dotColor}"></div>
  {/if}
  {config.label}
</button> 