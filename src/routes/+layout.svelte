<svelte:options runes={true} />

<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { authStore } from '$lib/stores/authStore';
  import { authModalStore } from '$lib/stores/authModalStore';
  import AuthModal from '$lib/shared/components/auth/AuthModal.svelte';
  import '../app.css';
  
  let authInitialized = $state(false);
  let { children } = $props();
  let authUnsubscribe: (() => void) | null = null;
  
  // Local state for modal
  let isModalOpen = $state(false);
  let modalMode = $state<'signin' | 'signup' | 'create-business'>('signin');
  
  // Sync with auth modal store
  $effect(() => {
    const unsubscribe = authModalStore.subscribe(state => {
      isModalOpen = state.isOpen;
      modalMode = state.mode;
    });
    return unsubscribe;
  });
  
  onMount(() => {
    authUnsubscribe = authStore.init();
    authInitialized = true;
    
    return () => {
      if (authUnsubscribe) {
        authUnsubscribe();
      }
    };
  });
  
  $effect(() => {
    if (authInitialized) {
      const unsubscribe = authStore.subscribe((state) => {
        const isAuthRoute = $page.url.pathname.startsWith('/auth');
        
        if (state.loading) {
          // Still loading auth state
          return;
        }
        
        if (!state.user && !isAuthRoute) {
          // Not authenticated and not on auth page - redirect to auth
          goto('/auth');
        } else if (state.user && isAuthRoute) {
          // Authenticated but on auth page - redirect to dashboard
          goto('/');
        }
      });
      return unsubscribe;
    }
  });
</script>

{#if !authInitialized}
  <div class="h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
{:else}
  <main class="h-screen flex flex-col overflow-hidden" style="transform-origin: top left;">
    {@render children()}
  </main>
  
  <!-- Auth Modal -->
  <AuthModal 
    bind:isOpen={isModalOpen}
    initialMode={modalMode}
    onClose={() => authModalStore.close()}
  />
{/if} 