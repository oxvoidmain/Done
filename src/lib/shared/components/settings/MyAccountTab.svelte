<script lang="ts">
  import { Button } from '$lib/shared/components';
  import { currentUser } from '$lib/data/mock';
</script>

<div class="space-y-3 w-[70%]">
  <!-- Personal Info Section -->
  <div class="bg-gray-50 rounded-lg border-solid border-2 border-gray-300 px-6 py-2 h-full outline-solid outline-gray-300">
    <div class="flex items-center justify-between mb-1">
      <h3 class="text-lg font-semibold text-gray-900">Personal Info</h3>
      <Button variant="ghost" size="sm" className="text-gray-600 border border-gray-300 hover:bg-gray-50 hover:border-gray-400">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
        Edit
      </Button>
    </div>
    <div class="space-y-3">
      <div>
        <span class="text-sm font-medium text-gray-500">Full Name: </span>
        <span class="text-gray-500">{currentUser.fullName}</span>
      </div>
      <div>
        <span class="text-sm font-semibold text-gray-700">Email: </span>
        <span class="text-gray-700 font-semibold">{currentUser.email}</span>
      </div>
    </div>
  </div>

  <!-- Action Buttons -->
  <div class="space-y-3">
    <Button variant="outline" className="w-full border-2 border-solid rounded-lg text-red-600 border-red-300 hover:bg-red-700 hover:border-red-700">
      Logout
    </Button>
    <Button variant="outline" className="w-full bg-red-300 text-white border-2 border-solid rounded-lg border-red-300 hover:bg-red-700 hover:border-red-700">
      Delete Account
    </Button>
  </div>
</div>
