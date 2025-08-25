<script lang="ts">
  import Button from '../buttons/Button.svelte';
  
  export let title: string = 'My App';
  export let showNav: boolean = true;
</script>

<header class="bg-white border-b border-gray-200 py-4">
  <div class="max-w-7xl mx-auto px-4 flex items-center justify-between">
    <div class="logo">
      <h1 class="m-0 text-2xl font-bold text-gray-900">{title}</h1>
    </div>
    
    {#if showNav}
      <nav class="flex gap-8">
        <a href="/" class="text-gray-600 font-medium hover:text-primary-600 transition-colors duration-200 no-underline">Home</a>
        <a href="/tasks" class="text-gray-600 font-medium hover:text-primary-600 transition-colors duration-200 no-underline">Tasks</a>
        <a href="/goals" class="text-gray-600 font-medium hover:text-primary-600 transition-colors duration-200 no-underline">Goals</a>
        <a href="/profile" class="text-gray-600 font-medium hover:text-primary-600 transition-colors duration-200 no-underline">Profile</a>
      </nav>
    {/if}
    
    <div class="flex gap-2">
      <Button variant="outline" size="sm">Login</Button>
    </div>
  </div>
</header> 