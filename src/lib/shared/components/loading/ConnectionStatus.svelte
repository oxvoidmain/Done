<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { TaskStreamErrorHandler } from '$lib/services/task/taskStreamErrorHandler';
  
  let connectionStatus = $state('Connected');
  let isVisible = $state(false);
  let statusInterval: ReturnType<typeof setInterval>;

  onMount(() => {
    // Only run in browser environment
    if (typeof window !== 'undefined') {
      // Check connection status every 5 seconds
      statusInterval = setInterval(() => {
        const status = TaskStreamErrorHandler.getConnectionStatus();
        connectionStatus = status;
        
        // Show status if there are issues
        isVisible = status !== 'Connected';
      }, 5000);
    }
  });

  onDestroy(() => {
    if (statusInterval && typeof window !== 'undefined') {
      clearInterval(statusInterval);
    }
  });

  function getStatusColor(): string {
    if (connectionStatus.includes('Offline')) return 'bg-red-100 text-red-800 border-red-200';
    if (connectionStatus.includes('Reconnecting')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  }

  function getStatusIcon(): string {
    if (connectionStatus.includes('Offline')) return 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z';
    if (connectionStatus.includes('Reconnecting')) return 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15';
    return 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z';
  }
</script>

{#if isVisible}
  <div class="fixed top-4 right-4 z-50 max-w-sm">
    <div class="flex items-center p-3 rounded-lg border shadow-lg {getStatusColor()}">
      <svg class="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="{getStatusIcon()}"></path>
      </svg>
      <span class="text-sm font-medium">{connectionStatus}</span>
    </div>
  </div>
{/if}
