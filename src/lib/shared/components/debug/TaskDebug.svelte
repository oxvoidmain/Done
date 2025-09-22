<script lang="ts">
  import { taskStore } from '$lib/stores/taskStore';
  import { currentUserId } from '$lib/stores/userStore';
  import { TaskService } from '$lib/services';
  
  let userId = $state<string | null>(null);
  let debugInfo = $state<any>({});
  let allTasks = $state<any[]>([]);
  
  $effect(() => {
    const unsubscribe = currentUserId.subscribe((id) => {
      userId = id;
    });
    return unsubscribe;
  });
  
  async function loadAllTasks() {
    try {
      const result = await TaskService.getAllTasks();
      if (result.success && result.data) {
        allTasks = result.data;
        debugInfo = {
          totalTasks: result.data.length,
          tasks: result.data.map(task => ({
            id: task.id,
            title: task.title,
            createdBy: task.createdBy,
            assignedTo: task.assignedTo,
            completed: task.completed
          }))
        };
      } else {
        debugInfo = { error: result.error };
      }
    } catch (error) {
      debugInfo = { error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
  
  async function loadUserTasks() {
    if (!userId) return;
    
    try {
      const result = await TaskService.getTasks(userId);
      if (result.success && result.data) {
        debugInfo = {
          ...debugInfo,
          userTasks: result.data.length,
          userTasksList: result.data.map(task => ({
            id: task.id,
            title: task.title,
            createdBy: task.createdBy,
            assignedTo: task.assignedTo,
            completed: task.completed
          }))
        };
      } else {
        debugInfo = { ...debugInfo, userTasksError: result.error };
      }
    } catch (error) {
      debugInfo = { ...debugInfo, userTasksError: error instanceof Error ? error.message : 'Unknown error' };
    }
  }
  
  function setTestUserId() {
    currentUserId.set('user-2');
  }
</script>

<div class="p-4 bg-gray-100 border rounded-lg">
  <h3 class="text-lg font-bold mb-4">Task Debug Information</h3>
  
  <div class="mb-4">
    <p><strong>Current User ID:</strong> {userId || 'Not set'}</p>
    <button 
      onclick={setTestUserId}
      class="px-3 py-1 bg-blue-500 text-white rounded text-sm"
    >
      Set Test User ID (user-2)
    </button>
  </div>
  
  <div class="mb-4">
    <button 
      onclick={loadAllTasks}
      class="px-3 py-1 bg-green-500 text-white rounded text-sm mr-2"
    >
      Load All Tasks
    </button>
    <button 
      onclick={loadUserTasks}
      class="px-3 py-1 bg-purple-500 text-white rounded text-sm"
    >
      Load User Tasks
    </button>
  </div>
  
  <div class="bg-white p-3 rounded border">
    <pre class="text-xs overflow-auto max-h-96">{JSON.stringify(debugInfo, null, 2)}</pre>
  </div>
</div>
