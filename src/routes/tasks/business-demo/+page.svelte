<script lang="ts">
  import BusinessTaskDemo from '$lib/shared/components/tasks/BusinessTaskDemo.svelte';
</script>

<svelte:head>
  <title>Business Task Service Demo</title>
  <meta name="description" content="Demonstration of the BusinessTaskService with comprehensive CRUD operations" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <div class="container mx-auto py-8">
    <BusinessTaskDemo />
  </div>
</div>
