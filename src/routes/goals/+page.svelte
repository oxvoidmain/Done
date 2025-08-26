<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { Button, UserAvatar, StatusBadge, PriorityBadge, AttachmentButton } from '$lib/shared/components';

  // Sample goal data
  const sampleGoals = [
    {
      id: '1',
      title: 'Increase user engagement by 25%',
      description: 'Implement new features and improve user experience to boost engagement metrics.',
      priority: 'high' as const,
      status: 'in-progress' as const,
      progress: 65,
      dueDate: '2024-03-15',
      attachments: 5,
      assignedTo: ['Marketing Team'],
      createdBy: {
        name: 'Product Manager',
        avatar: undefined
      }
    },
    {
      id: '2',
      title: 'Launch mobile app beta',
      description: 'Complete development and testing of the mobile application for beta release.',
      priority: 'medium' as const,
      status: 'not-started' as const,
      progress: 0,
      dueDate: '2024-04-30',
      attachments: 2,
      assignedTo: ['Development Team'],
      createdBy: {
        name: 'Tech Lead',
        avatar: undefined
      }
    },
    {
      id: '3',
      title: 'Reduce customer churn by 15%',
      description: 'Implement customer retention strategies and improve support processes.',
      priority: 'high' as const,
      status: 'completed' as const,
      progress: 100,
      dueDate: '2024-02-28',
      attachments: 8,
      assignedTo: ['Customer Success'],
      createdBy: {
        name: 'Head of Operations',
        avatar: undefined
      }
    }
  ];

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
  <div class="space-y-6">
    <!-- Header with components showcase -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <h1 class="text-2xl font-bold text-gray-900">Goals</h1>
        <StatusBadge status="in-progress" size="md" />
        <PriorityBadge priority="high" size="md" />
      </div>
      <div class="flex items-center space-x-3">
        <AttachmentButton count={3} on:click={handleAttachmentClick} />
        <Button variant="primary" size="md" on:click={handleAddGoal}>
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Goal
        </Button>
      </div>
    </div>

    <!-- Team members showcase -->
    <div class="bg-green-50 p-4 rounded-lg">
      <h3 class="text-sm font-medium text-green-800 mb-3">Goal Owners</h3>
      <div class="flex items-center space-x-3">
        <UserAvatar user={{ name: 'Product Manager', email: 'pm@example.com' }} size="lg" showTooltip={true} />
        <UserAvatar user={{ name: 'Tech Lead', email: 'tech@example.com' }} size="md" showTooltip={true} />
        <UserAvatar user={{ name: 'Head of Operations', email: 'ops@example.com' }} size="sm" showTooltip={true} />
      </div>
    </div>

    <!-- Goals showcase -->
    <div class="space-y-4">
      <h3 class="text-lg font-semibold text-gray-900">Current Goals</h3>
      {#each sampleGoals as goal}
        <div class="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <div class="flex items-center space-x-3 mb-2">
                <h4 class="text-lg font-semibold text-gray-900">{goal.title}</h4>
                <StatusBadge status={goal.status} />
                <PriorityBadge priority={goal.priority} />
              </div>
              <p class="text-gray-600 mb-3">{goal.description}</p>
              
              <!-- Progress bar -->
              <div class="mb-3">
                <div class="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: {goal.progress}%"></div>
                </div>
              </div>

              <!-- Metadata -->
              <div class="flex items-center justify-between text-sm text-gray-500">
                <div class="flex items-center space-x-4">
                  <span>Due: {new Date(goal.dueDate).toLocaleDateString()}</span>
                  <span>Assigned to: {goal.assignedTo.join(', ')}</span>
                </div>
                <div class="flex items-center space-x-2">
                  <AttachmentButton count={goal.attachments} on:click={handleAttachmentClick} />
                  <span>{goal.attachments} attachments</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action buttons -->
          <div class="flex items-center justify-end space-x-2 pt-4 border-t border-gray-100">
            <Button variant="outline" size="sm" on:click={() => handleGoalAction('edit', goal.id)}>
              Edit
            </Button>
            <Button variant="secondary" size="sm" on:click={() => handleGoalAction('view', goal.id)}>
              View Details
            </Button>
            <Button variant="primary" size="sm" on:click={() => handleGoalAction('update', goal.id)}>
              Update Progress
            </Button>
          </div>
        </div>
      {/each}
    </div>

    <!-- Component showcase section -->
    <div class="bg-green-50 p-6 rounded-lg">
      <h3 class="text-lg font-semibold text-green-900 mb-4">Reusable Components Showcase</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-green-800">Status Badges</h4>
          <div class="flex flex-col gap-2">
            <StatusBadge status="not-started" />
            <StatusBadge status="in-progress" />
            <StatusBadge status="completed" />
            <StatusBadge status="overdue" />
          </div>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-green-800">Priority Badges</h4>
          <div class="flex flex-col gap-2">
            <PriorityBadge priority="low" />
            <PriorityBadge priority="medium" />
            <PriorityBadge priority="high" />
          </div>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-green-800">Buttons</h4>
          <div class="flex flex-col gap-2">
            <Button variant="primary" size="sm">Primary</Button>
            <Button variant="secondary" size="sm">Secondary</Button>
            <Button variant="outline" size="sm">Outline</Button>
            <Button variant="ghost" size="sm">Ghost</Button>
          </div>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-medium text-green-800">User Avatars</h4>
          <div class="flex flex-col gap-2">
            <UserAvatar user={{ name: 'John Doe' }} size="sm" />
            <UserAvatar user={{ name: 'Jane Smith' }} size="md" />
            <UserAvatar user={{ name: 'Mike Johnson' }} size="lg" />
          </div>
        </div>
      </div>
    </div>
  </div>
</DashboardLayout> 