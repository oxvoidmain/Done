<script lang="ts">
  // Mock data
  let teams = [
    {
      id: 1,
      name: 'Owners Team',
      expanded: false,
      members: []
    },
    {
      id: 2,
      name: 'Sales Team',
      expanded: false,
      members: []
    },
    {
      id: 3,
      name: 'Marketing Team',
      expanded: true,
      members: [
        { id: 1, name: 'Jenny Armstrong' },
        { id: 2, name: 'Mark Dudder' },
        { id: 3, name: 'Derek Johnson' }
      ]
    }
  ];

  function toggleTeamExpansion(teamId: number) {
    const team = teams.find(t => t.id === teamId);
    if (team) {
      team.expanded = !team.expanded;
      teams = [...teams]; // Trigger reactivity
    }
  }
</script>

<div class="space-y-6">
  <div class="flex items-center justify-between">
    <h3 class="text-lg font-semibold text-gray-900">Teams</h3>
    <button class="bg-blue-500 text-white rounded-full p-2 hover:bg-blue-600 transition-colors" aria-label="Add new team">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
      </svg>
    </button>
  </div>

  <!-- Select All Checkbox -->
  <div class="flex items-center">
    <input type="checkbox" id="select-all" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500">
    <label for="select-all" class="ml-2 text-base font-medium text-gray-700">Select All</label>
  </div>

  <!-- Teams List -->
  <div class="space-y-2">
    {#each teams as team}
      <div class="p-1">
        <!-- Team Header -->
        <div class="flex items-center justify-between p-4">
          <div class="flex items-center space-x-3">
            <input type="checkbox" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500">
            <span class="font-medium text-gray-900">{team.name}</span>
          </div>
          <div class="flex items-center space-x-2">
            <button 
              on:click={() => toggleTeamExpansion(team.id)}
              class="p-1 hover:bg-gray-100 rounded"
              aria-label="Toggle team expansion"
            >
              <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <button class="p-1 hover:bg-gray-100 rounded" aria-label="Team options">
              <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Team Members -->
        {#if team.expanded && team.members.length > 0}
          <div class="pl-16">
            {#each team.members as member}
              <div class="flex items-center justify-between px-4 py-3">
                <span class="text-gray-700">{member.name}</span>
                <button class="p-1 hover:bg-gray-100 rounded" aria-label="User options">
                  <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                  </svg>
                </button>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>
