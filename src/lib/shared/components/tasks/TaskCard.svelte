<script lang="ts">
  export let task: {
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
  };

  export let isSelected: boolean = false;
  export let onSelect: (taskId: string) => void = () => {};
  export let onEdit: (taskId: string) => void = () => {};
  export let onDelete: (taskId: string) => void = () => {};

  const statusConfig = {
    'not-started': { label: 'Incomplete', color: 'bg-gray-100 text-gray-700' },
    'in-progress': { label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    'completed': { label: 'Completed', color: 'bg-green-100 text-green-700' },
    'overdue': { label: 'Overdue', color: 'bg-red-100 text-red-700' }
  };

  const priorityConfig = {
    'low': { label: 'Low', color: 'bg-green-100 text-green-700' },
    'medium': { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
    'high': { label: 'High', color: 'bg-red-100 text-red-700' }
  };

  const status = statusConfig[task.status];
  const priority = priorityConfig[task.priority];
</script>

<div class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
  <div class="flex items-start space-x-3">
    <!-- Left side: Checkbox and drag handle -->
    <div class="flex flex-col items-center space-y-2 pt-1">
      <input 
        type="radio" 
        checked={isSelected}
        on:change={() => onSelect(task.id)}
        class="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
      />
      <button 
        class="text-gray-400 hover:text-gray-600 cursor-pointer"
        on:click={() => onEdit(task.id)}
        aria-label="Edit task"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
        </svg>
      </button>
      <button 
        class="text-gray-400 hover:text-red-600 cursor-pointer"
        on:click={() => onDelete(task.id)}
        aria-label="Delete task"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
      </button>
      <button class="text-gray-400 hover:text-gray-600 cursor-move" aria-label="Drag to reorder">
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 6a2 2 0 11-4 0 2 2 0 014 0zM8 12a2 2 0 11-4 0 2 2 0 014 0zM8 18a2 2 0 11-4 0 2 2 0 014 0zM20 6a2 2 0 11-4 0 2 2 0 014 0zM20 12a2 2 0 11-4 0 2 2 0 014 0zM20 18a2 2 0 11-4 0 2 2 0 014 0z"/>
        </svg>
      </button>
    </div>

    <!-- Main content -->
    <div class="flex-1 min-w-0">
      <!-- Title and description -->
      <div class="mb-3">
        <h3 class="text-lg font-semibold text-gray-900 mb-1">{task.title}</h3>
        <p class="text-gray-600 text-sm leading-relaxed">
          {#each task.description.split(' ') as word}
            {#if word.startsWith('@')}
              <span class="text-blue-600 font-medium">{word}</span>
            {:else}
              {word}
            {/if}
            {' '}
          {/each}
          {#if task.description.length > 100}
            <span class="text-blue-600 cursor-pointer">...More</span>
          {/if}
        </p>
      </div>

      <!-- Task metadata -->
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4 text-sm">
          <!-- Priority -->
          <span class="px-2 py-1 rounded-full text-xs font-medium {priority.color}">
            {priority.label}
          </span>

          <!-- Link status -->
          {#if task.isLinked}
            <div class="flex items-center text-gray-500">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
              </svg>
              <span>Linked to</span>
            </div>
          {/if}

          <!-- Overall status -->
          <span class="text-gray-500">Progress</span>
        </div>

        <!-- Right side metadata -->
        <div class="flex items-center space-x-4 text-sm">
          <!-- Dates -->
          <div class="text-gray-500">
            <div>Start {new Date(task.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            <div class="text-red-600">Due {new Date(task.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          </div>

          <!-- Status button -->
          <button class="flex items-center px-3 py-1 rounded-full text-xs font-medium {status.color}">
            {#if task.status === 'in-progress'}
              <div class="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
            {:else if task.status === 'completed'}
              <div class="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
            {:else}
              <div class="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
            {/if}
            {status.label}
          </button>

          <!-- Attachments -->
          {#if task.attachments > 0}
            <button class="flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium hover:bg-blue-200 transition-colors">
              <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
              </svg>
              {task.attachments} Attachments
            </button>
          {/if}

          <!-- Assigned to -->
          <div class="flex items-center text-gray-500">
            <div class="flex -space-x-1 mr-2">
              {#each task.assignedTo.slice(0, 3) as user, index}
                <div class="w-6 h-6 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium">
                  {user.charAt(0).toUpperCase()}
                </div>
              {/each}
              {#if task.assignedTo.length > 3}
                <div class="w-6 h-6 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium">
                  +{task.assignedTo.length - 3}
                </div>
              {/if}
            </div>
            <span>Assigned to</span>
          </div>

          <!-- Created by -->
          <div class="flex items-center text-gray-500">
            {#if task.createdBy.avatar}
              <img src={task.createdBy.avatar} alt={task.createdBy.name} class="w-6 h-6 rounded-full mr-2" />
            {:else}
              <div class="w-6 h-6 bg-gray-300 rounded-full mr-2 flex items-center justify-center text-xs font-medium">
                {task.createdBy.name.charAt(0).toUpperCase()}
              </div>
            {/if}
            <span>Created by {task.createdBy.name}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div> 