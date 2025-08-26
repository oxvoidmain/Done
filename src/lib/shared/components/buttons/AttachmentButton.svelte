<script lang="ts">
  export let count: number;
  export let size: 'sm' | 'md' | 'lg' = 'sm';
  export let onClick: () => void = () => {};

  const sizeConfig = {
    'sm': 'px-2 py-1 text-xs',
    'md': 'px-3 py-1.5 text-sm',
    'lg': 'px-4 py-2 text-base'
  };

  const iconSizeConfig = {
    'sm': 'w-3 h-3',
    'md': 'w-4 h-4',
    'lg': 'w-5 h-5'
  };

  const sizeClasses = sizeConfig[size];
  const iconSizeClasses = iconSizeConfig[size];
</script>

<button 
  class="flex items-center bg-blue-100 text-blue-700 rounded-full font-medium hover:bg-blue-200 transition-colors {sizeClasses}"
  on:click={onClick}
>
  <svg class="mr-1 {iconSizeClasses}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
  </svg>
  {count} Attachment{count !== 1 ? 's' : ''}
</button> 