<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { Button, UserAvatar, StatusBadge, PriorityBadge, AttachmentButton } from '$lib/shared/components';
  import { mockGoals } from '$lib/data/mock';

  // Use centralized mock data
  const sampleGoals = mockGoals;

  function handleGoalAction(action: string, goalId: string) {
    console.log(`${action} goal:`, goalId);
  }

  function handleAddGoal() {
    console.log('Add new goal');
  }

  function handleAttachmentClick() {
    console.log('Attachment clicked');
  }
</script>

<DashboardLayout title="Goals" activePage="goals">
  <div class="text-center py-12">
    <h2 class="text-3xl font-bold text-gray-900 mb-4">Coming Soon</h2>
    <p class="text-gray-600 text-lg">Goals page is under development.</p>
  </div>
</DashboardLayout> 