<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { Button, StatusBadge, PriorityBadge, UserAvatar, TaskCard, TaskList } from '$lib/shared/components';

  // Sample task data for showcase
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
      assignedTo: ['John Doe', 'Jane Smith'],
      createdBy: {
        name: 'Sarah Wilson',
        avatar: undefined
      },
      mentions: ['@john']
    },
    {
      id: '2',
      title: 'Update API documentation',
      description: 'Review and update the REST API documentation to include new endpoints.',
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

  function handleGetStarted() {
    console.log('Get Started clicked');
  }

  function handleLearnMore() {
    console.log('Learn More clicked');
  }
</script>

<DashboardLayout title="Component Library" activePage="dashboard">
  <div class="space-y-8">
    <!-- Component Showcase -->
    <div class="bg-blue-50 p-8 rounded-lg">
      <h2 class="text-2xl font-bold text-blue-900 mb-6 text-center">Component Showcase</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Status Badges -->
        <div class="bg-white p-6 rounded-lg shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Status Badges</h3>
          <div class="space-y-3">
            <StatusBadge status="not-started" />
            <StatusBadge status="in-progress" />
            <StatusBadge status="completed" />
            <StatusBadge status="overdue" />
          </div>
        </div>

        <!-- Priority Badges -->
        <div class="bg-white p-6 rounded-lg shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Priority Badges</h3>
          <div class="space-y-3">
            <PriorityBadge priority="low" />
            <PriorityBadge priority="medium" />
            <PriorityBadge priority="high" />
          </div>
        </div>

        <!-- User Avatars -->
        <div class="bg-white p-6 rounded-lg shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">User Avatars</h3>
          <div class="space-y-3">
            <UserAvatar user={{ name: 'John Doe' }} size="sm" />
            <UserAvatar user={{ name: 'Jane Smith' }} size="md" />
            <UserAvatar user={{ name: 'Mike Johnson' }} size="lg" />
          </div>
        </div>
      </div>
    </div>

    <!-- Task Components Showcase -->
    <div class="bg-green-50 p-8 rounded-lg">
      <h2 class="text-2xl font-bold text-green-900 mb-6 text-center">Task Components Showcase</h2>
      
      <!-- Task Cards -->
      <div class="mb-8">
        <h3 class="text-xl font-semibold text-green-800 mb-4">Task Cards</h3>
        <div class="space-y-4">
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
      </div>

      <!-- Task List -->
      <!-- <div>
        <h3 class="text-xl font-semibold text-green-800 mb-4">Task List</h3>
        <TaskList tasks={sampleTasks} />
      </div> -->
    </div>
  </div>
</DashboardLayout>
