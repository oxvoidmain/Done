<script lang="ts">
  export let variant: 'primary' | 'secondary' | 'outline' | 'ghost' = 'primary';
  export let size: 'sm' | 'md' | 'lg' = 'md';
  export let disabled = false;
  export let type: 'button' | 'submit' | 'reset' = 'button';
  export let className: string = '';
</script>

<button
  {type}
  {disabled}
  class="btn btn-{variant} btn-{size} {className}"
  on:click
  on:submit
>
  <slot />
</button> 