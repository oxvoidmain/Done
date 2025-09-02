<script lang="ts">
  import UserAvatar from './UserAvatar.svelte';
  
  export let users: Array<{
    name: string;
    avatar?: string;
    email?: string;
  }> = [];
  export let maxVisible: number = 3;
  export let size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  export let showTooltip: boolean = false;

  import { UI_AVATAR_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const visibleUsers = users.slice(0, maxVisible);
  const remainingCount = users.length - maxVisible;
</script>

<div class="flex -space-x-1">
  {#each visibleUsers as user, index}
    <div class="relative" style="z-index: {visibleUsers.length - index};">
      <UserAvatar {user} {size} {showTooltip} />
    </div>
  {/each}
  
  {#if remainingCount > 0}
    <div 
      class="rounded-full bg-gray-200 flex items-center justify-center font-medium text-gray-600 border-2 border-white"
      class:w-6={size === 'xs'}
      class:w-8={size === 'sm'}
      class:w-10={size === 'md'}
      class:w-12={size === 'lg'}
      class:w-16={size === 'xl'}
      class:text-xs={size === 'xs'}
      class:text-sm={size === 'sm'}
      class:text-base={size === 'md'}
      class:text-lg={size === 'lg'}
      class:text-xl={size === 'xl'}
      title={showTooltip ? `${remainingCount} more users` : undefined}
    >
      +{remainingCount}
    </div>
  {/if}
</div> 