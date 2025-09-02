<script lang="ts">
  export let priority: 'low' | 'medium' | 'high';
  export let size: 'sm' | 'md' | 'lg' = 'sm';

  import { PRIORITY_CONFIG } from '$lib/shared/constants/priority';
  import { UI_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const priorityConfig = PRIORITY_CONFIG;
  const sizeConfig = UI_SIZE_CONFIG;

  const config = priorityConfig[priority];
  const sizeClasses = sizeConfig[size];
</script>

<span class="inline-flex items-center rounded-full font-medium border {sizeClasses} {config.color} {config.borderColor}">
  {config.label}
</span> 