<script lang="ts">
  import { onMount } from 'svelte';
  import EditUser from './EditUser.svelte';
  import { settingsTeams, type SettingsTeam, type TeamMember } from '$lib/data/mock';

  // Mock data
  let teams: SettingsTeam[] = [...settingsTeams];

  // Dropdown state management
  let openDropdown: string | null = null;
  
  // EditUser modal state
  let showEditUser = false;
  let selectedUser: TeamMember | null = null;

  // Select all functionality
  $: selectAllChecked = teams.length > 0 && teams.every(team => team.selected);
  $: selectAllIndeterminate = teams.some(team => team.selected) && !selectAllChecked;

  function handleSelectAll(event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    teams = teams.map(team => ({
      ...team,
      selected: isChecked
    }));
  }

  function handleTeamSelect(teamId: number, event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    teams = teams.map(team => 
      team.id === teamId 
        ? { ...team, selected: isChecked }
        : team
    );
  }

  function toggleTeamExpansion(teamId: number) {
    const team = teams.find(t => t.id === teamId);
    if (team) {
      team.expanded = !team.expanded;
      teams = [...teams]; // Trigger reactivity
    }
  }

  function toggleDropdown(dropdownId: string) {
    openDropdown = openDropdown === dropdownId ? null : dropdownId;
  }

  function closeDropdown() {
    openDropdown = null;
  }

  function handleModifyPermissions(type: 'team' | 'user', id: number) {
    if (type === 'user') {
      // Find the user in teams
      for (const team of teams) {
        const user = team.members.find(member => member.id === id);
        if (user) {
          selectedUser = user;
          showEditUser = true;
          break;
        }
      }
    } else {
      // For team permissions, you might want to create a separate EditTeam component
      console.log(`Modify permissions for team ${id}`);
    }
    closeDropdown();
  }

  function handleRemoveUser(type: 'team' | 'user', id: number) {
    console.log(`Remove ${type} ${id}`);
    closeDropdown();
  }
  
  function handleEditUserClose() {
    showEditUser = false;
    selectedUser = null;
  }
  
  function handleEditUserSave(event: CustomEvent) {
    console.log('User permissions saved:', event.detail);
    // Here you would typically update the user's permissions in your data store
    showEditUser = false;
    selectedUser = null;
  }

  // Close dropdown when clicking outside
  onMount(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        closeDropdown();
      }
    }

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  });
</script>

<div>
  <div class="flex items-center justify-start gap-4">
    <h3 class="text-xl font-semibold text-gray-900">Teams</h3>
    <button
      type="button"
      class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
      aria-label="Add new team"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12M6 12h12"/>
      </svg>
    </button>
  </div>

  <!-- Select All Checkbox -->
  <div class="mt-4 flex items-center border-gray-200 border-solid border-b-2 pb-2">
    <input 
      type="checkbox" 
      id="select-all" 
      class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      checked={selectAllChecked}
      indeterminate={selectAllIndeterminate}
      on:change={handleSelectAll}
    >
    <label for="select-all" class="ml-2 text-base font-medium {selectAllChecked ? 'text-gray-700' : 'text-gray-400'}">Select All</label>
  </div>

  <!-- Teams List -->
  <div class="space-y-0.5">
    {#each teams as team}
      <div class="">
        <!-- Team Header -->
        <div class="flex items-center justify-between pr-4 pt-3">
          <div class="flex items-center space-x-3">
            <input 
              type="checkbox" 
              class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={team.selected}
              on:change={(e) => handleTeamSelect(team.id, e)}
            >
            <span class="font-medium {team.selected ? 'text-gray-700' : 'text-gray-500'}">{team.name}</span>
          </div>
          <div class="flex items-center space-x-2">
            <button 
              on:click={() => toggleTeamExpansion(team.id)}
              class="p-1 hover:bg-gray-100 rounded"
              aria-label="Toggle team expansion"
            >
              <svg class="w-5 h-5 text-black transition-transform duration-200 {team.expanded ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
            <div class="relative dropdown-container">
              <button 
                on:click={() => toggleDropdown(`team-${team.id}`)}
                class="p-1 hover:bg-gray-100 rounded" 
                aria-label="Team options"
              >
                <svg class="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                </svg>
              </button>
              
              {#if openDropdown === `team-${team.id}`}
                <div class="absolute right-0 top-8 border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[216px] bg-gray-200">
                  <button 
                    on:click={() => handleModifyPermissions('team', team.id)}
                    class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                    <span class="whitespace-nowrap">Modify Permissions</span>
                  </button>
                  <button 
                    on:click={() => handleRemoveUser('team', team.id)}
                    class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  >
                    <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                    <span class="whitespace-nowrap">Remove Team</span>
                  </button>
                </div>
              {/if}
            </div>
          </div>
        </div>

        <!-- Team Members -->
        {#if team.expanded && team.members.length > 0}
          <div class="pl-16">
            {#each team.members as member}
              <div class="flex items-center justify-between px-4 py-3">
                <span class="text-gray-500 font-medium">{member.name}</span>
                <div class="relative dropdown-container">
                  <button 
                    on:click={() => toggleDropdown(`user-${member.id}`)}
                    class="p-1 hover:bg-gray-100 rounded" 
                    aria-label="User options"
                  >
                    <svg class="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                    </svg>
                  </button>
                  
                  {#if openDropdown === `user-${member.id}`}
                    <div class="absolute right-0 top-8 border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[216px] bg-gray-200">
                      <button 
                        on:click={() => handleModifyPermissions('user', member.id)}
                        class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                      >
                        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                        <span class="whitespace-nowrap">Modify Permissions</span>
                      </button>
                      <button 
                        on:click={() => handleRemoveUser('user', member.id)}
                        class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                      >
                        <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                        <span class="whitespace-nowrap">Remove User</span>
                      </button>
                    </div>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>
  
  <!-- EditUser Modal -->
  {#if selectedUser}
    <EditUser 
      bind:isOpen={showEditUser}
      userName={selectedUser.name}
      userId={selectedUser.id.toString()}
      businessId={null}
      on:close={handleEditUserClose}
      on:save={handleEditUserSave}
    />
  {/if}
</div>