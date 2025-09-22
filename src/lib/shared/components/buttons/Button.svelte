<svelte:options runes={true} />

<script lang="ts">
  let {
    variant = 'primary',
    size = 'md',
    disabled = false,
    type = 'button',
    className = '',
    children
  }: {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    className?: string;
    children: any;
  } = $props();
</script>

<button
  {type}
  {disabled}
  class="inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 cursor-pointer border-none outline-none disabled:opacity-50 disabled:cursor-not-allowed {variant === 'primary' ? 'bg-primary-600 text-white hover:bg-primary-700' : ''} {variant === 'secondary' ? 'bg-secondary-600 text-white hover:bg-secondary-700' : ''} {variant === 'outline' ? 'bg-transparent text-primary-600 border border-primary-600 hover:bg-primary-600 hover:text-white' : ''} {variant === 'ghost' ? 'bg-transparent text-secondary-600 hover:bg-secondary-100' : ''} {size === 'sm' ? 'px-4 py-2 text-sm' : ''} {size === 'md' ? 'px-6 py-3 text-base' : ''} {size === 'lg' ? 'px-8 py-4 text-lg' : ''} {className}"
>
  {@render children()}
</button> 