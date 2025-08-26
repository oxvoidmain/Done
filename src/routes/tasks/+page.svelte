<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { TaskCard, StatusBadge, PriorityBadge, Button, UserAvatar } from '$lib/shared/components';

  // Sample task data
  const sampleTasks = [
    {
      id: '1',
      title: 'Design new landing page',
      description: 'Create a modern and responsive landing page for the new product launch. @john please review the mockups.',
      priority: 'high' as const,
      status: 'in-progress' as const,
      startDate: '2024-01-15',
      dueDate: '2024-01-25',
      isLinked: true,
      attachments: 3,
      assignedTo: ['John Doe', 'Jane Smith', 'Mike Johnson'],
      createdBy: {
        name: 'Sarah Wilson',
        avatar: undefined
      },
      mentions: ['@john']
    },
    {
      id: '2',
      title: 'Update API documentation',
      description: 'Review and update the REST API documentation to include new endpoints and examples.',
      priority: 'medium' as const,
      status: 'not-started' as const,
      startDate: '2024-01-20',
      dueDate: '2024-01-30',
      isLinked: false,
      attachments: 1,
      assignedTo: ['Alex Brown'],
      createdBy: {
        name: 'David Lee',
        avatar: undefined
      }
    },
    {
      id: '3',
      title: 'Fix authentication bug',
      description: 'Investigate and fix the authentication issue reported by users in production.',
      priority: 'high' as const,
      status: 'completed' as const,
      startDate: '2024-01-10',
      dueDate: '2024-01-18',
      isLinked: true,
      attachments: 2,
      assignedTo: ['Emma Davis', 'Tom Wilson'],
      createdBy: {
        name: 'Chris Miller',
        avatar: undefined
      }
    }
  ];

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
    <!-- Header with components showcase -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <h1 class="text-2xl font-bold text-gray-900">Tasks</h1>
        <StatusBadge status="in-progress" size="md" />
        <PriorityBadge priority="high" size="md" />
      </div>
      <Button variant="primary" size="md" on:click={handleAddTask}>
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
        </svg>
        Add Task
      </Button>
    </div>

    <!-- User avatars showcase -->
    <div class="bg-gray-50 p-4 rounded-lg">
      <h3 class="text-sm font-medium text-gray-700 mb-3">Team Members</h3>
      <div class="flex items-center space-x-3">
        <UserAvatar user={{ name: 'John Doe', email: 'john@example.com' }} size="lg" showTooltip={true} />
        <UserAvatar user={{ name: 'Jane Smith', email: 'jane@example.com' }} size="md" showTooltip={true} />
        <UserAvatar user={{ name: 'Mike Johnson', email: 'mike@example.com' }} size="sm" showTooltip={true} />
        <UserAvatar user={{ name: 'Sarah Wilson', email: 'sarah@example.com' }} size="xs" showTooltip={true} />
      </div>
    </div>

    <!-- Task cards showcase -->
    <div class="space-y-4">
      <h3 class="text-lg font-semibold text-gray-900">Current Tasks</h3>
      {#each sampleTasks as task}
        <TaskCard 
          {task}
          isSelected={selectedTaskId === task.id}
          onSelect={handleTaskSelect}
          onEdit={handleTaskEdit}
          onDelete={handleTaskDelete}
        />
      {/each}
    </div>

    <!-- Component showcase section -->
    <div class="bg-blue-50 p-6 rounded-lg">
      <h3 class="text-lg font-semibold text-blue-900 mb-4">Reusable Components Showcase</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-blue-800">Status Badges</h4>
          <div class="flex flex-wrap gap-2">
            <StatusBadge status="not-started" />
            <StatusBadge status="in-progress" />
            <StatusBadge status="completed" />
            <StatusBadge status="overdue" />
          </div>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-blue-800">Priority Badges</h4>
          <div class="flex flex-wrap gap-2">
            <PriorityBadge priority="low" />
            <PriorityBadge priority="medium" />
            <PriorityBadge priority="high" />
          </div>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-blue-800">Buttons</h4>
          <div class="flex flex-wrap gap-2">
            <Button variant="primary" size="sm">Primary</Button>
            <Button variant="secondary" size="sm">Secondary</Button>
            <Button variant="outline" size="sm">Outline</Button>
          </div>
        </div>
      </div>
    </div>
  </div>
</DashboardLayout> 