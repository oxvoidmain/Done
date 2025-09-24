<script lang="ts">
  import { Button } from '$lib/shared/components';

  // Mock data
  const currentUser = {
    fullName: 'James Dawson',
    email: 'jamesdawson@gmail.com'
  };
</script>

<div class="space-y-6">
  <!-- Personal Info Section -->
  <div class="bg-gray-50 rounded-lg p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Personal Info</h3>
      <Button variant="outline" size="sm">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
        Edit
      </Button>
    </div>
    <div class="space-y-3">
      <div>
        <span class="text-sm font-medium text-gray-700">Full Name: </span>
        <span class="text-gray-900">{currentUser.fullName}</span>
      </div>
      <div>
        <span class="text-sm font-medium text-gray-700">Email: </span>
        <span class="text-gray-900">{currentUser.email}</span>
      </div>
    </div>
  </div>

  <!-- Action Buttons -->
  <div class="space-y-3">
    <Button variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50">
      Logout
    </Button>
    <Button variant="outline" className="w-full bg-red-600 text-white border-red-600 hover:bg-red-700">
      Delete Account
    </Button>
  </div>
</div>
