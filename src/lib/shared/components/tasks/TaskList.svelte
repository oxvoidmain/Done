<script lang="ts">
  import TaskCard from './TaskCard.svelte';
  
  export let tasks: Array<{
    id: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
    startDate: string;
    dueDate: string;
    isLinked: boolean;
    attachments: number;
    assignedTo: string[];
    createdBy: {
      name: string;
      avatar?: string;
    };
    mentions?: string[];
  }> = [];

  export let selectedTasks: string[] = [];
  export let onTaskSelect: (taskId: string) => void = () => {};
  export let onTaskEdit: (taskId: string) => void = () => {};
  export let onTaskDelete: (taskId: string) => void = () => {};

  function handleTaskSelect(taskId: string) {
    onTaskSelect(taskId);
  }

  function handleTaskEdit(taskId: string) {
    onTaskEdit(taskId);
  }

  function handleTaskDelete(taskId: string) {
    onTaskDelete(taskId);
  }
</script>

<div class="space-y-4">
  {#if tasks.length === 0}
    <div class="text-center py-12">
      <div class="text-gray-400 mb-4">
        <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
      <p class="text-gray-500">Create your first task to get started</p>
    </div>
  {:else}
    {#each tasks as task (task.id)}
      <TaskCard 
        {task}
        isSelected={selectedTasks.includes(task.id)}
        onSelect={handleTaskSelect}
        onEdit={handleTaskEdit}
        onDelete={handleTaskDelete}
      />
    {/each}
  {/if}
</div> 