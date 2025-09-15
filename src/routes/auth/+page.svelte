<script lang="ts">
  import { goto } from '$app/navigation';
</script>

<div class="h-screen flex items-start pt-16 justify-center bg-gray-50">
  <div class="max-w-md w-full space-y-8">
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
        Welcome
      </h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Choose an option to continue
      </p>
    </div>
    
    <div class="mt-8 space-y-4">
      <button
        on:click={() => goto('/auth/login')}
        class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
      >
        Login to Existing Account
      </button>
      
      <button
        on:click={() => goto('/auth/register')}
        class="group relative w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
      >
        Create New Account
      </button>
    </div>
  </div>
</div>
