<script lang="ts">
  export let status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
  export let showDot: boolean = true;
  export let size: 'sm' | 'md' | 'lg' = 'sm';

  const statusConfig = {
    'not-started': { 
      label: 'Incomplete', 
      color: 'bg-gray-100 text-gray-700',
      dotColor: 'bg-gray-500'
    },
    'in-progress': { 
      label: 'In Progress', 
      color: 'bg-blue-100 text-blue-700',
      dotColor: 'bg-blue-500'
    },
    'completed': { 
      label: 'Completed', 
      color: 'bg-green-100 text-green-700',
      dotColor: 'bg-green-500'
    },
    'overdue': { 
      label: 'Overdue', 
      color: 'bg-red-100 text-red-700',
      dotColor: 'bg-red-500'
    }
  };

  const sizeConfig = {
    'sm': 'px-2 py-1 text-xs',
    'md': 'px-3 py-1.5 text-sm',
    'lg': 'px-4 py-2 text-base'
  };

  const dotSizeConfig = {
    'sm': 'w-1.5 h-1.5',
    'md': 'w-2 h-2',
    'lg': 'w-2.5 h-2.5'
  };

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