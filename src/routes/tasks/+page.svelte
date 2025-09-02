<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar } from '$lib/shared/components';
  import { mockTasks } from '$lib/data/mock';

  // Use centralized mock data
  const sampleTasks = mockTasks;

  let selectedTaskId: string | null = null;

  function handleTaskSelect(taskId: string) {
    selectedTaskId = taskId;
  }

  function handleTaskEdit(taskId: string) {
    console.log('Edit task:', taskId);
  }

  function handleTaskDelete(taskId: string) {
    console.log('Delete task:', taskId);
  }

  function handleAddTask() {
    console.log('Add new task');
  }
</script>

<DashboardLayout title="Tasks" activePage="tasks" showFilters={true} activeFilter="all">
  <div class="space-y-6">
    <!-- Task cards showcase -->
    <div class="space-y-4">
      <!-- <h3 class="text-lg font-semibold text-gray-900">Current Tasks</h3> -->
      {#each sampleTasks as task}
        <TaskCard 
          {task}
          isSelected={selectedTaskId === task.id}
          onSelect={handleTaskSelect}
        />
      {/each}
    </div>
  </div>
</DashboardLayout> 