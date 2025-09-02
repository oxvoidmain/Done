<script lang="ts">
  import Sidebar from '../components/sidebar/Sidebar.svelte';
  import TopBar from '../components/header/TopBar.svelte';
  import FilterTabs from '../components/filters/FilterTabs.svelte';
  
  export let title: string = 'Page Title';
  export let activePage: string = 'dashboard';
  export let showFilters: boolean = false;
  export let activeFilter: string = 'all';
  export let onAddClick: (() => void) | undefined = undefined;
</script>

<div class="flex min-h-screen bg-gray-50">
  <!-- Sidebar -->
  <Sidebar {activePage} />
  
  <!-- Main Content Area -->
  <div class="flex-1 ml-64 flex flex-col">
    <!-- Top Bar -->
    <TopBar {title} {onAddClick} />
    
    <!-- Filter Tabs (optional) -->
    {#if showFilters}
      <FilterTabs {activeFilter} />
    {/if}
    
    <!-- Main Content -->
    <main class="flex-1 px-6 py-4">
      <slot />
    </main>
  </div>
</div> 