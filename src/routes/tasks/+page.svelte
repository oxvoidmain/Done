<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar, TaskDrawer } from '$lib/shared/components';
  import { mockTasks } from '$lib/data/mock';

  // Use centralized mock data
  let sampleTasks = [...mockTasks];

  let selectedTasks: string[] = [];
  let draggedTaskId: string | null = null;
  let draggedOverTaskId: string | null = null;
  let isDrawerOpen = false;

  function handleTaskSelect(taskId: string) {
    if (selectedTasks.includes(taskId)) {
      selectedTasks = selectedTasks.filter(id => id !== taskId);
    } else {
      selectedTasks = [...selectedTasks, taskId];
    }
  }

  function handleDragStart(e: DragEvent, taskId: string) {
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskId);
      draggedTaskId = taskId;
    }
  }

  function handleDragOver(e: DragEvent, taskId: string) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move';
      draggedOverTaskId = taskId;
    }
  }

  function handleDrop(e: DragEvent, targetTaskId: string) {
    e.preventDefault();
    if (draggedTaskId && draggedTaskId !== targetTaskId) {
      const draggedIndex = sampleTasks.findIndex(task => task.id === draggedTaskId);
      const targetIndex = sampleTasks.findIndex(task => task.id === targetTaskId);
      
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const [draggedTask] = sampleTasks.splice(draggedIndex, 1);
        sampleTasks.splice(targetIndex, 0, draggedTask);
        sampleTasks = [...sampleTasks]; // Trigger reactivity
      }
    }
    draggedTaskId = null;
    draggedOverTaskId = null;
  }

  function handleDragEnd() {
    draggedTaskId = null;
    draggedOverTaskId = null;
  }

  function handleTaskEdit(taskId: string) {
    console.log('Edit task:', taskId);
  }

  function handleTaskDelete(taskId: string) {
    console.log('Delete task:', taskId);
  }

  function handleAddTask() {
    isDrawerOpen = true;
  }

  function handleCloseDrawer() {
    isDrawerOpen = false;
  }

  function handleTaskSubmit(event: CustomEvent) {
    const newTask = event.detail;
    console.log('New task submitted:', newTask);
    
    // Here you would typically save the task to your backend
    // For now, we'll just close the drawer
    isDrawerOpen = false;
  }
</script>

<DashboardLayout title="Tasks" activePage="tasks" showFilters={true} activeFilter="all" onAddClick={handleAddTask}>
  <div class="space-y-6">
    <!-- Task cards showcase -->
    <div class="space-y-4">
      <!-- <h3 class="text-lg font-semibold text-gray-900">Current Tasks</h3> -->
      {#each sampleTasks as task}
        <TaskCard 
          {task}
          isSelected={selectedTasks.includes(task.id)}
          onSelect={handleTaskSelect}
          onDragStart={(e) => handleDragStart(e, task.id)}
          onDragOver={(e) => handleDragOver(e, task.id)}
          onDrop={(e) => handleDrop(e, task.id)}
          onDragEnd={handleDragEnd}
          isDragOver={draggedOverTaskId === task.id}
        />
      {/each}
    </div>
  </div>
</DashboardLayout>

<!-- Task Drawer -->
{#if isDrawerOpen}
<TaskDrawer 
  isOpen={isDrawerOpen}
  onClose={handleCloseDrawer}
  on:submit={handleTaskSubmit}
/> 
{/if}