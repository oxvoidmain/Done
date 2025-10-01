<script lang="ts">
  import { onMount } from 'svelte';
  import { authModalStore } from '$lib/stores/authModalStore';
</script>

<svelte:options runes={true} />

{#if true}
  <div class="h-screen flex items-start py-[2%] pr-[2%] bg-gray-50 justify-end">
    <div class="flex flex-col justify-between max-w-md w-[30%] space-y-8 bg-gray-100 rounded-lg p-8 h-[80%]">
      <div>
        <h2 class="mt-6 text-center text-3xl font-bold text-blue-600">
          Done.
        </h2>
      </div>
      
      <div class="mt-8 space-y-4">

        <button
          onclick={() => authModalStore.open('create-business')}
          class="group relative w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-white bg-[#306aba]"
        >
          Create Business
        </button>
        <button
          onclick={() => authModalStore.open('signin')}
          class="group relative w-full flex justify-center py-3 px-4 border-2 border-[#306aba] text-sm font-medium rounded-md text-[#306aba] bg-gray-100"
        >
          Login to My Account
        </button>
      </div>
    </div>
  </div>
{/if}
