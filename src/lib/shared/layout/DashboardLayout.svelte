<svelte:options runes={true} />

<script lang="ts">
  import { page } from '$app/stores';
  import Sidebar from '../components/sidebar/Sidebar.svelte';
  import TopBar from '../components/header/TopBar.svelte';
  
  let {
    title = 'Page Title',
    activePage = $bindable('dashboard'),
    activeFilter = $bindable('all'),
    filters = [
      { id: 'all', label: 'All Tasks' },
      { id: 'overdue', label: 'Overdue' },
      { id: 'high-priority', label: 'High Priority' },
      { id: 'active', label: 'Active' },
    ],
    onAddClick = undefined,
    children,
    onFilterChange,
    onCreateView,
    onEditView,
    onDeleteView
  }: {
    title?: string;
    activePage?: string;
    activeFilter?: string;
    filters?: Array<{id: string, label: string, count?: number}>;
    onAddClick?: (() => void) | undefined;
    children: any;
    onFilterChange?: (event: CustomEvent) => void;
    onCreateView?: (event: CustomEvent) => void;
    onEditView?: (event: CustomEvent) => void;
    onDeleteView?: (event: CustomEvent) => void;
  } = $props();

  // Automatically determine activePage based on current route
  const currentPath = $derived($page.url.pathname);
  $effect(() => {
    const path = currentPath;
    if (path === '/') {
      activePage = 'dashboard';
    } else if (path.startsWith('/tasks')) {
      activePage = 'tasks';
    } else if (path.startsWith('/goals')) {
      activePage = 'goals';
    } else if (path.startsWith('/projects')) {
      activePage = 'projects';
    } else if (path.startsWith('/decisions')) {
      activePage = 'decisions';
    } else if (path.startsWith('/sop-vault')) {
      activePage = 'sop-vault';
    } else if (path.startsWith('/vendor-loop')) {
      activePage = 'vendor-loop';
    } else if (path.startsWith('/ad-hoc')) {
      activePage = 'ad-hoc';
    } else if (path.startsWith('/constraint-buster')) {
      activePage = 'constraint-buster';
    } else if (path.startsWith('/settings')) {
      activePage = 'settings';
    } else if (path.startsWith('/development/')) {
      activePage = 'development';
    }
  });

  // Check if current route is task-related
  const isTaskRoute = $derived($page.url.pathname.startsWith('/tasks') || $page.url.pathname.startsWith('/components/tasks'));

  function handleFilterChange(event: CustomEvent) {
    activeFilter = event.detail.filterId;
    if (onFilterChange) {
      onFilterChange(event);
    }
  }
  
  function handleCreateView(event: CustomEvent) {
    if (onCreateView) {
      onCreateView(event);
    }
  }
  
  function handleEditView(event: CustomEvent) {
    if (onEditView) {
      onEditView(event);
    }
  }
  
  function handleDeleteView(event: CustomEvent) {
    if (onDeleteView) {
      onDeleteView(event);
    }
  }
</script>

<div class="flex h-screen bg-gray-50">
  <!-- Sidebar -->
  <Sidebar {activePage} />
  
  <!-- Main Content Area -->
  <div class="flex-1 ml-64 flex flex-col min-h-0">
    <!-- Top Bar - Only show on task-related routes -->
    <TopBar 
      {title} 
      {onAddClick} 
      {isTaskRoute} 
      {activeFilter}
      {filters}
      on:filterChange={handleFilterChange}
      on:createView={handleCreateView}
      on:editView={handleEditView}
      on:deleteView={handleDeleteView}
    />

    <!-- Main Content -->
    <main class="flex-1 px-6 py-4 overflow-auto min-h-0 mb-[12%] sm:mb-[15%] 3xl:mb-[18%]">
      {@render children()}
    </main>
  </div>
</div> 