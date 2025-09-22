<svelte:options runes={true} />

<script lang="ts">
  import { page } from '$app/stores';
  import Sidebar from '../components/sidebar/Sidebar.svelte';
  import TopBar from '../components/header/TopBar.svelte';
  import FilterTabs from '../components/filters/FilterTabs.svelte';
  
  let {
    title = 'Page Title',
    activePage = 'dashboard',
    showFilters = false,
    activeFilter = $bindable('all'),
    onAddClick = undefined,
    children,
    onFilterChange
  }: {
    title?: string;
    activePage?: string;
    showFilters?: boolean;
    activeFilter?: string;
    onAddClick?: (() => void) | undefined;
    children: any;
    onFilterChange?: (event: CustomEvent) => void;
  } = $props();

  // Check if current route is task-related
  const isTaskRoute = $derived($page.url.pathname.startsWith('/tasks') || $page.url.pathname.startsWith('/components/tasks'));

  function handleFilterChange(event: CustomEvent) {
    activeFilter = event.detail.filterId;
    if (onFilterChange) {
      onFilterChange(event);
    }
  }
</script>

<div class="flex h-screen bg-gray-50">
  <!-- Sidebar -->
  <Sidebar {activePage} />
  
  <!-- Main Content Area -->
  <div class="flex-1 ml-64 flex flex-col min-h-0">
    <!-- Top Bar - Only show on task-related routes -->
      <TopBar {title} {onAddClick} {isTaskRoute} />
    
    <!-- Filter Tabs (optional) -->
    {#if showFilters}
      <FilterTabs {activeFilter} on:filterChange={handleFilterChange} />
    {/if}

    <!-- Main Content -->
    <main class="flex-1 px-6 py-4 overflow-y-auto min-h-0 mb-[12%] sm:mb-[15%] 3xl:mb-[18%]">
      {@render children()}
    </main>
  </div>
</div> 