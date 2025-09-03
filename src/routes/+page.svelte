<script lang="ts">
  import { onMount } from 'svelte';
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import { Button, StatusBadge, PriorityBadge, UserAvatar } from '$lib/shared/components';
  import { getRecentTasks, getUpcomingGoals } from '$lib/services';
  import type { Task } from '$lib/shared/models';

  // Use real data services instead of mock data
  let recentTasks: Task[] = [];
  let upcomingGoals: any[] = [];
  let loading = true;
  let error = '';

  onMount(async () => {
    await loadDashboardData();
  });

  async function loadDashboardData() {
    loading = true;
    error = '';
    
    try {
      // Load data in parallel
      const [tasksResult, goalsResult] = await Promise.all([
        getRecentTasks(5),
        getUpcomingGoals(5)
      ]);
      
      recentTasks = tasksResult;
      upcomingGoals = goalsResult;
    } catch (err) {
      error = 'Failed to load dashboard data';
      console.error(err);
    } finally {
      loading = false;
    }
  }
</script>
<!-- 
<DashboardLayout title="Dashboard" activePage="dashboard">
  <div class="space-y-6">
    {#if error}
      <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    {/if}

    {#if loading}
      <div class="text-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p class="mt-2 text-gray-600">Loading dashboard...</p>
      </div>
    {:else}
      <div class="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
        <h1 class="text-2xl font-bold mb-2">Welcome back!</h1>
        <p class="text-blue-100">Here's what's happening with your projects today.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-lg border border-gray-200">
          <div class="flex items-center">
            <div class="p-2 bg-blue-100 rounded-lg">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Total Tasks</p>
              <p class="text-2xl font-semibold text-gray-900">{recentTasks.length}</p>
            </div>
          </div>
        </div>

        <div class="bg-white p-4 rounded-lg border border-gray-200">
          <div class="flex items-center">
            <div class="p-2 bg-green-100 rounded-lg">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Completed</p>
              <p class="text-2xl font-semibold text-gray-900">{recentTasks.filter(t => t.completed).length}</p>
            </div>
          </div>
        </div>

        <div class="bg-white p-4 rounded-lg border border-gray-200">
          <div class="flex items-center">
            <div class="p-2 bg-yellow-100 rounded-lg">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">In Progress</p>
              <p class="text-2xl font-semibold text-gray-900">{recentTasks.filter(t => t.startedDate && !t.completed).length}</p>
            </div>
          </div>
        </div>

        <div class="bg-white p-4 rounded-lg border border-gray-200">
          <div class="flex items-center">
            <div class="p-2 bg-red-100 rounded-lg">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">Overdue</p>
              <p class="text-2xl font-semibold text-gray-900">{recentTasks.filter(t => t.dueDate && new Date() > t.dueDate && !t.completed).length}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-lg border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Recent Tasks</h3>
            <a href="/tasks" class="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">View All</a>
          </div>
          <div class="space-y-3">
            {#if recentTasks.length > 0}
              {#each recentTasks as task}
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <p class="font-medium text-gray-900">{task.title}</p>
                    <div class="flex items-center space-x-2 mt-1">
                      <StatusBadge status={task.completed ? 'completed' : (task.startedDate ? 'in-progress' : 'not-started')} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                </div>
              {/each}
            {:else}
              <p class="text-gray-500 text-center py-4">No recent tasks found</p>
            {/if}
          </div>
        </div>

        <div class="bg-white rounded-lg border border-gray-200 p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Upcoming Goals</h3>
            <a href="/goals" class="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">View All</a>
          </div>
          <div class="space-y-3">
            {#if upcomingGoals.length > 0}
              {#each upcomingGoals as goal}
                <div class="p-3 bg-gray-50 rounded-lg">
                  <p class="font-medium text-gray-900 mb-2">{goal.title}</p>
                  <div class="flex items-center space-x-2">
                    <div class="flex-1 bg-gray-200 rounded-full h-2">
                      <div class="bg-blue-600 h-2 rounded-full transition-all duration-300" style="width: {goal.progress}%"></div>
                    </div>
                    <span class="text-sm text-gray-600">{goal.progress}%</span>
                  </div>
                </div>
              {/each}
            {:else}
              <p class="text-gray-500 text-center py-4">No upcoming goals found</p>
            {/if}
          </div>
        </div>
      </div>

      <div class="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
        <h3 class="text-xl font-bold text-gray-900 mb-4">🚀 Coming Soon</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center mb-3">
              <div class="p-2 bg-purple-100 rounded-lg">
                <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <h4 class="ml-3 font-semibold text-gray-900">Analytics Dashboard</h4>
            </div>
            <p class="text-sm text-gray-600">Advanced analytics and reporting features to track your productivity.</p>
          </div>

          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center mb-3">
              <div class="p-2 bg-green-100 rounded-lg">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
              </div>
              <h4 class="ml-3 font-semibold text-gray-900">Team Collaboration</h4>
            </div>
            <p class="text-sm text-gray-600">Real-time collaboration tools for team projects and shared goals.</p>
          </div>

          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center mb-3">
              <div class="p-2 bg-blue-100 rounded-lg">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                </svg>
              </div>
              <h4 class="ml-3 font-semibold text-gray-900">Time Tracking</h4>
            </div>
            <p class="text-sm text-gray-600">Built-in time tracking and productivity monitoring tools.</p>
          </div>
        </div>
      </div>
    {/if}
  </div>
</DashboardLayout>  -->

<DashboardLayout title="Dashboard" activePage="dashboard">
  <div class="text-center py-12">
    <h2 class="text-3xl font-bold text-gray-900 mb-4">Coming Soon</h2>
    <p class="text-gray-600 text-lg">Dashboard page is under development.</p>
  </div>
</DashboardLayout> 