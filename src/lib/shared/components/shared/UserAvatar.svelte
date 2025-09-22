<svelte:options runes={true} />

<script lang="ts">
  let {
    user,
    size = 'md',
    showTooltip = false
  }: {
    user: {
      name: string;
      avatar?: string;
      email?: string;
    };
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    showTooltip?: boolean;
  } = $props();

  import { UI_AVATAR_SIZE_CONFIG } from '$lib/shared/constants/ui';
  
  const sizeClasses = UI_AVATAR_SIZE_CONFIG[size];

  function getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
</script>

<div class="relative inline-block">
  {#if user.avatar}
    <img 
      src={user.avatar} 
      alt={user.name}
      class="rounded-full object-cover {sizeClasses}"
      title={showTooltip ? user.name : undefined}
    />
  {:else}
    <div 
      class="rounded-full bg-gray-300 flex items-center justify-center font-medium text-gray-700 {sizeClasses}"
      title={showTooltip ? user.name : undefined}
    >
      {getInitials(user.name)}
    </div>
  {/if}
</div> 