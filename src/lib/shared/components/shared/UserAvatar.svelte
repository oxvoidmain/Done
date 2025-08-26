<script lang="ts">
  export let user: {
    name: string;
    avatar?: string;
    email?: string;
  };
  export let size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  export let showTooltip: boolean = false;

  const sizeConfig = {
    'xs': 'w-6 h-6 text-xs',
    'sm': 'w-8 h-8 text-sm',
    'md': 'w-10 h-10 text-base',
    'lg': 'w-12 h-12 text-lg',
    'xl': 'w-16 h-16 text-xl'
  };

  const sizeClasses = sizeConfig[size];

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