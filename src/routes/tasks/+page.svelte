<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar } from '$lib/shared/components';
  import { mockTasks } from '$lib/data/mock';

  // Use centralized mock data
  const sampleTasks = mockTasks;

  let selectedTasks: string[] = [];

  function handleTaskSelect(taskId: string) {
    if (selectedTasks.includes(taskId)) {
      selectedTasks = selectedTasks.filter(id => id !== taskId);
    } else {
      selectedTasks = [...selectedTasks, taskId];
    }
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
          isSelected={selectedTasks.includes(task.id)}
          onSelect={handleTaskSelect}
        />
      {/each}
    </div>
  </div>
</DashboardLayout> 