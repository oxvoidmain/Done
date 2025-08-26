<script lang="ts">
  export let priority: 'low' | 'medium' | 'high';
  export let size: 'sm' | 'md' | 'lg' = 'sm';

  const priorityConfig = {
    'low': { 
      label: 'Low', 
      color: 'bg-green-100 text-green-700',
      borderColor: 'border-green-200'
    },
    'medium': { 
      label: 'Medium', 
      color: 'bg-yellow-100 text-yellow-700',
      borderColor: 'border-yellow-200'
    },
    'high': { 
      label: 'High', 
      color: 'bg-red-100 text-red-700',
      borderColor: 'border-red-200'
    }
  };

  const sizeConfig = {
    'sm': 'px-2 py-1 text-xs',
    'md': 'px-3 py-1.5 text-sm',
    'lg': 'px-4 py-2 text-base'
  };

  const config = priorityConfig[priority];
  const sizeClasses = sizeConfig[size];
</script>

<span class="inline-flex items-center rounded-full font-medium border {sizeClasses} {config.color} {config.borderColor}">
  {config.label}
</span> 