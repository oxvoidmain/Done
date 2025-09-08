<script lang="ts">
  import { onMount } from 'svelte';
  import { 
    TaskCard, 
    TaskList, 
    StatusBadge, 
    PriorityBadge, 
    AttachmentButton,
    UserAvatar,
    UserGroup,
    DateDisplay,
    MentionTag,
    LinkIndicator,
    DragHandle,
    FilterTabs,
    TopBar
  } from '$lib/shared/components';
  import { TaskService, UserService } from '$lib/services';
  import type { Task, User, UITask } from '$lib/shared/models';

  // Use real data services instead of mock data
  let sampleTask: UITask | null = null;
  let sampleTasks: UITask[] = [];
  let sampleUsers: User[] = [];
  let loading = true;
  let error = '';

  let selectedTasks: string[] = [];
  let activeFilter = 'all';

  onMount(async () => {
    await loadComponentData();
  });

  async function loadComponentData() {
    loading = true;
    error = '';
    
    try {
      // Load data in parallel
      const [tasksResult, usersResult] = await Promise.all([
        TaskService.getAllTasks(),
        UserService.getAllUsers()
      ]);
      
      if (tasksResult.success && tasksResult.data) {
        // Convert first task to UITask format for display
        if (tasksResult.data.length > 0) {
          const firstTask = tasksResult.data[0];
          sampleTask = {
            ...firstTask,
            status: firstTask.completed ? 'Completed' : (firstTask.startedDate ? 'In Progress' : 'Not Started'),
            startDate: firstTask.startedDate ? firstTask.startedDate.toISOString() : '',
            isLinked: false,
            attachments: 0,
            createdByUser: { name: 'Unknown User', avatar: undefined },
            mentions: [],
            assignedTo: firstTask.assignedTo || [],
            description: firstTask.description || '',
            priority: firstTask.priority || 'medium'
          };
          
          // Convert all tasks to UITask format
          sampleTasks = tasksResult.data.map(task => ({
            ...task,
            status: task.completed ? 'Completed' : (task.startedDate ? 'In Progress' : 'Not Started'),
            startDate: task.startedDate ? task.startedDate.toISOString() : '',
            isLinked: false,
            attachments: 0,
            createdByUser: { name: 'Unknown User', avatar: undefined },
            mentions: [],
            assignedTo: task.assignedTo || [],
            description: task.description || '',
            priority: task.priority || 'medium'
          }));
        }
      }
      
      if (usersResult.success && usersResult.data) {
        sampleUsers = usersResult.data;
      }
    } catch (err) {
      error = 'Failed to load component data';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  function handleTaskSelect(taskId: string) {
    if (selectedTasks.includes(taskId)) {
      selectedTasks = selectedTasks.filter(id => id !== taskId);
    } else {
      selectedTasks = [...selectedTasks, taskId];
    }
  }

  function handleMentionClick(mention: string) {
    console.log('Mention clicked:', mention);
  }
</script>

<svelte:head>
  <title>Component Library - Done.</title>
</svelte:head>

<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <TopBar title="Component Library" />

  <div class="max-w-7xl mx-auto px-6 py-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Component Library</h1>

    <!-- Task Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">Task Components</h2>
      
      {#if error}
        <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      {/if}

      {#if loading}
        <div class="text-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p class="mt-2 text-gray-600">Loading component data...</p>
        </div>
      {:else if sampleTask}
        <!-- Single Task Card -->
        <div class="mb-8">
          <h3 class="text-lg font-medium text-gray-900 mb-4">TaskCard Component</h3>
          <div class="max-w-4xl">
            <TaskCard 
              task={sampleTask}
              isSelected={selectedTasks.includes(sampleTask.id)}
              onSelect={handleTaskSelect}
            />
          </div>
        </div>

        <!-- Task List -->
        <div class="mb-8">
          <h3 class="text-lg font-medium text-gray-900 mb-4">TaskList Component</h3>
          <div class="max-w-4xl">
            <TaskList 
              tasks={sampleTasks}
              selectedTasks={selectedTasks}
              onTaskSelect={handleTaskSelect}
            />
          </div>
        </div>
      {:else}
        <div class="text-center py-8 text-gray-500">
          <p>No task data available to display components.</p>
        </div>
      {/if}
    </section>

    <!-- Badge Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">Badge Components</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- Status Badges -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">StatusBadge Component</h3>
          <div class="space-y-3">
            <div class="flex items-center space-x-4">
              <StatusBadge status="not-started" />
              <StatusBadge status="in-progress" />
              <StatusBadge status="completed" />
              <StatusBadge status="overdue" />
            </div>
            <div class="flex items-center space-x-4">
              <StatusBadge status="in-progress" size="md" />
              <StatusBadge status="completed" size="lg" />
            </div>
          </div>
        </div>

        <!-- Priority Badges -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">PriorityBadge Component</h3>
          <div class="space-y-3">
            <div class="flex items-center space-x-4">
              <PriorityBadge priority="low" />
              <PriorityBadge priority="medium" />
              <PriorityBadge priority="high" />
            </div>
            <div class="flex items-center space-x-4">
              <PriorityBadge priority="medium" size="md" />
              <PriorityBadge priority="high" size="lg" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Button Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">Button Components</h2>
      
      <div class="space-y-6">
        <!-- Attachment Button -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">AttachmentButton Component</h3>
          <div class="flex items-center space-x-4">
            <AttachmentButton count={1} />
            <AttachmentButton count={3} size="md" />
            <AttachmentButton count={5} size="lg" />
          </div>
        </div>
      </div>
    </section>

    <!-- User Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">User Components</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- User Avatar -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">UserAvatar Component</h3>
          <div class="flex items-center space-x-4">
            <UserAvatar user={sampleUsers[0]} size="xs" />
            <UserAvatar user={sampleUsers[1]} size="sm" />
            <UserAvatar user={sampleUsers[2]} size="md" />
            <UserAvatar user={sampleUsers[3]} size="lg" />
          </div>
        </div>

        <!-- User Group -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">UserGroup Component</h3>
          <div class="space-y-4">
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-600">Small:</span>
              <UserGroup users={sampleUsers} size="sm" />
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-600">Medium:</span>
              <UserGroup users={sampleUsers} size="md" />
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-600">Large:</span>
              <UserGroup users={sampleUsers} size="lg" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Utility Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">Utility Components</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- Date Display -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">DateDisplay Component</h3>
          <div class="space-y-3">
            <DateDisplay startDate="2025-05-16" dueDate="2025-05-26" />
            <DateDisplay startDate="2025-05-16" dueDate="2025-05-26" size="md" />
            <DateDisplay dueDate="2025-05-26" isOverdue={true} />
          </div>
        </div>

        <!-- Mention Tag -->
        <div>
          <h3 class="text-lg font-medium text-gray-900 mb-4">MentionTag Component</h3>
          <div class="space-y-3">
            <MentionTag mention="@Fred" onClick={handleMentionClick} />
            <MentionTag mention="@Sarah" size="md" onClick={handleMentionClick} />
            <MentionTag mention="@Team" size="lg" onClick={handleMentionClick} />
          </div>
        </div>
      </div>

      <!-- Link Indicator -->
      <div class="mt-8">
        <h3 class="text-lg font-medium text-gray-900 mb-4">LinkIndicator Component</h3>
        <div class="flex items-center space-x-4">
          <LinkIndicator isLinked={true} />
          <LinkIndicator isLinked={true} size="md" />
          <LinkIndicator isLinked={true} size="lg" />
        </div>
      </div>

      <!-- Drag Handle -->
      <div class="mt-8">
        <h3 class="text-lg font-medium text-gray-900 mb-4">DragHandle Component</h3>
        <div class="flex items-center space-x-4">
          <DragHandle size="sm" />
          <DragHandle size="md" />
          <DragHandle size="lg" />
        </div>
      </div>
    </section>

    <!-- Filter Components Section -->
    <section class="mb-12">
      <h2 class="text-2xl font-semibold text-gray-900 mb-6">Filter Components</h2>
      
      <div>
        <h3 class="text-lg font-medium text-gray-900 mb-4">FilterTabs Component</h3>
        <FilterTabs bind:activeFilter />
      </div>
    </section>
  </div>
</div> 