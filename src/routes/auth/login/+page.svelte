<svelte:options runes={true} />

<script lang="ts">
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/stores/authStore';
  
  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);
  
  $effect(() => {
    const unsubscribe = authStore.subscribe(state => {
      loading = state.loading;
      if (state.error) {
        error = state.error;
      }
    });
    return unsubscribe;
  });
  
  async function handleLogin() {
    error = '';
    if (!email || !password) {
      error = 'Please fill in all fields';
      return;
    }
    
    try {
      await authStore.signIn(email, password);
      goto('/');
    } catch (err: any) {
      error = err.message || 'Login failed';
    }
  }
  
  function handleBack() {
    goto('/auth');
  }
</script>

<div class="min-h-screen flex items-start pt-16 justify-center bg-gray-50">
  <div class="max-w-md w-full space-y-8 relative">
    <!-- Loading Overlay -->
    {#if loading}
      <div class="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-10 rounded-lg">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600 font-medium">Signing in...</p>
        </div>
      </div>
    {/if}
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Sign in to your account
      </h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Enter your email and password to login
      </p>
    </div>
    
    <form class="mt-8 space-y-6" onsubmit={handleLogin}>
      {#if error}
        <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
          {error}
        </div>
      {/if}
      
      <div class="space-y-4">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            bind:value={email}
            class="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
            placeholder="Enter your email"
          />
        </div>
        
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            bind:value={password}
            class="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
            placeholder="Enter your password"
          />
        </div>
      </div>
      
      <div class="space-y-3">
        <button
          type="submit"
          disabled={loading}
          class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        
        <button
          type="button"
          onclick={handleBack}
          class="group relative w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Back
        </button>
      </div>
    </form>
  </div>
</div>
