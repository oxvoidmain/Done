<script lang="ts">
  export let mention: string;
  export let onClick: (mention: string) => void = () => {};
  export let size: 'sm' | 'md' | 'lg' = 'sm';

  const sizeConfig = {
    'sm': 'text-sm',
    'md': 'text-base',
    'lg': 'text-lg'
  };

  const sizeClasses = sizeConfig[size];

  function handleClick() {
    onClick(mention);
  }
</script>

<span 
  class="text-blue-600 font-medium cursor-pointer hover:text-blue-800 transition-colors {sizeClasses}"
  on:click={handleClick}
>
  {mention}
</span> 