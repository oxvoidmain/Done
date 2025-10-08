<script lang="ts">
  import { onMount } from 'svelte';
  import EditUser from './EditUser.svelte';
  import AddTeamModal from './AddTeamModal.svelte';
  import { businessStore, currentBusinessId, initializeBusinessContext } from '$lib/stores/businessStore';
  import { currentUserId } from '$lib/stores/userStore';
  import { BusinessService } from '$lib/services/business';
  import type { Team, Visibility } from '$lib/shared/models/business';

  // Business teams from Firestore
  let teams: Array<{
    id: string;
    name: string;
    expanded: boolean;
    selected: boolean;
    members: Array<{
      id: string;
      name: string;
    }>;
  }> = [];

  // Actual teams data from database
  let actualTeams: Array<{
    id: string;
    name: string;
  }> = [];

  // Dropdown state management
  let openDropdown: string | null = null;
  
  // EditUser modal state
  let showEditUser = false;
  let selectedUser: { id: string; name: string } | null = null;
  let selectedTeamId: string | null = null;
  
  // Team modal state (unified for add and edit)
  let showTeamModal = false;
  let isEditMode = false;
  let selectedTeamForEdit: {
    id: string;
    name: string;
    description: string;
    members: string[];
    permissions: any;
    visibility: string;
  } | null = null;
  
  // Loading and error states
  let loading = true;
  let error = '';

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

  function handleTeamSelect(teamId: string, event: Event) {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    teams = teams.map(team => 
      team.id === teamId 
        ? { ...team, selected: isChecked }
        : team
    );
  }

  function toggleTeamExpansion(teamId: string) {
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

  function handleModifyPermissions(type: 'team' | 'user', id: string) {
    if (type === 'user') {
      // Find the user in teams and store the team context
      for (const team of teams) {
        const user = team.members.find(member => member.id === id);
        if (user) {
          selectedUser = user;
          // Find the actual team ID from the team name
          const actualTeam = actualTeams.find(actualTeam => 
            actualTeam.name === team.name || 
            `${actualTeam.name} Team` === team.name
          );
          selectedTeamId = actualTeam ? actualTeam.id : null;
          showEditUser = true;
          break;
        }
      }
    } else {
      // For team editing, find the team and prepare data for EditTeamModal
      const team = teams.find(t => t.id === id);
      if (team) {
        // Find the actual team ID from the team name
        const actualTeam = actualTeams.find(actualTeam => 
          actualTeam.name === team.name || 
          `${actualTeam.name} Team` === team.name
        );
        
        if (actualTeam) {
          selectedTeamForEdit = {
            id: actualTeam.id,
            name: team.name.replace(' Team', ''), // Remove " Team" suffix for editing
            description: '', // This would need to be loaded from the actual team data
            members: team.members.map(member => member.id),
            permissions: {}, // This would need to be loaded from the actual team data
            visibility: 'team' as Visibility // Default visibility
          };
          isEditMode = true;
          showTeamModal = true;
        }
      }
    }
    closeDropdown();
  }

  async function handleRemoveUser(type: 'team' | 'user', id: string) {
    const businessId = $currentBusinessId;
    if (!businessId) {
      error = 'No business context available';
      return;
    }

    try {
      loading = true;
      error = '';
      
      if (type === 'team') {
        // Since teams are virtual (grouped users), we can't actually delete them
        // Just remove from local state for now
        teams = teams.filter(team => team.id !== id);
      } else {
        // Remove user from all teams
        await businessStore.removeUserFromBusiness(businessId, id);
        // Remove user from all teams in local state
        teams = teams.map(team => ({
          ...team,
          members: team.members.filter(member => member.id !== id)
        }));
      }
      
      closeDropdown();
    } catch (err) {
      error = `Failed to remove ${type}`;
      console.error(`Error removing ${type}:`, err);
    } finally {
      loading = false;
    }
  }
  
  function handleEditUserClose() {
    showEditUser = false;
    selectedUser = null;
    selectedTeamId = null;
  }
  
  function handleEditUserSave(event: CustomEvent) {
    console.log('User permissions saved:', event.detail);
    // Here you would typically update the user's permissions in your data store
    showEditUser = false;
    selectedUser = null;
    selectedTeamId = null;
  }
  
  function handleAddTeam() {
    isEditMode = false;
    selectedTeamForEdit = null;
    showTeamModal = true;
  }
  
  function handleTeamModalClose() {
    showTeamModal = false;
    isEditMode = false;
    selectedTeamForEdit = null;
  }
  
  function handleTeamModalSave(event: CustomEvent) {
    console.log(isEditMode ? 'Team updated:' : 'Team created:', event.detail);
    // Reload teams to show the new/updated team
    if ($currentBusinessId) {
      loadTeams();
    }
    showTeamModal = false;
    isEditMode = false;
    selectedTeamForEdit = null;
  }

  // Initialize business context when user changes
  $: if ($currentUserId) {
    initializeBusinessContext($currentUserId);
  }

  // Load teams when component mounts or business changes
  $: if ($currentBusinessId) {
    loadTeams();
  }

  // Create teams from business users using actual team data
  $: {
    const businessUsers = $businessStore.businessUsers;
    if (businessUsers && businessUsers.length > 0 && actualTeams.length > 0) {
      // Group users by actual teams
      const teamsMap = new Map<string, Array<{ id: string; name: string }>>();
      
      businessUsers.forEach(user => {
        if (user.teamIds.length > 0) {
          // Find the actual team name for each team ID
          user.teamIds.forEach(teamId => {
            const actualTeam = actualTeams.find(team => team.id === teamId);
            const teamName = actualTeam ? actualTeam.name : `Unknown Team (${teamId})`;
            
            if (!teamsMap.has(teamName)) {
              teamsMap.set(teamName, []);
            }
            teamsMap.get(teamName)!.push({
              id: user.id,
              name: user.displayName
            });
          });
        } else {
          // Handle users without teams
          const teamName = 'Unassigned';
          if (!teamsMap.has(teamName)) {
            teamsMap.set(teamName, []);
          }
          teamsMap.get(teamName)!.push({
            id: user.id,
            name: user.displayName
          });
        }
      });
      
      teams = Array.from(teamsMap.entries()).map(([teamName, members]) => ({
        id: teamName.toLowerCase().replace(/\s+/g, '-'),
        name: teamName,
        expanded: false,
        selected: false,
        members
      }));
      loading = false;
    }
  }

  // Sync loading and error states
  $: {
    const storeLoading = $businessStore.loading;
    if (!storeLoading && teams.length === 0 && $currentBusinessId) {
      loading = false;
    }
  }
  $: error = $businessStore.error || error;
  
  async function loadTeams() {
    const businessId = $currentBusinessId;
    if (businessId) {
      try {
        loading = true;
        error = '';
        
        // Load both business users and actual teams
        await Promise.all([
          businessStore.loadBusinessUsers(businessId),
          loadActualTeams(businessId)
        ]);
      } catch (err) {
        error = 'Failed to load teams data';
        console.error('Error loading teams:', err);
      } finally {
        loading = false;
      }
    }
  }

  async function loadActualTeams(businessId: string) {
    try {
      const result = await BusinessService.getBusinessTeams(businessId);
      if (result.success && result.data) {
        actualTeams = result.data.map(team => ({
          id: team.id,
          name: `${team.name} Team`
        }));
      }
    } catch (err) {
      console.error('Error loading actual teams:', err);
      actualTeams = [];
    }
  }

  // Close dropdown when clicking outside and ensure initial load
  onMount(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        closeDropdown();
      }
    }

    document.addEventListener('click', handleClickOutside);
    
    // Ensure we start loading immediately if we have a business ID
    if ($currentBusinessId) {
      loadTeams();
    }
    
    return () => document.removeEventListener('click', handleClickOutside);
  });
</script>

<div>
  <div class="flex items-center justify-start gap-4">
    <h3 class="text-xl font-semibold text-gray-900">Teams</h3>
    <button
      type="button"
      on:click={handleAddTeam}
      class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
      aria-label="Add new team"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12M6 12h12"/>
      </svg>
    </button>
  </div>

  <!-- Error Message -->
  {#if error}
    <div class="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
      {error}
    </div>
  {/if}

  <!-- Loading State -->
  {#if loading}
    <div class="flex justify-center items-center mt-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  {/if}

  <!-- Select All Checkbox -->
  {#if !loading && teams.length > 0}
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
  {/if}

  <!-- No Teams Message -->
  {#if !loading && teams.length === 0}
    <div class="mt-4 p-4 text-center text-gray-500">
      No teams found in this business.
    </div>
  {/if}

  <!-- Teams List -->
  {#if !loading && teams.length > 0}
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
                    <span class="whitespace-nowrap">Edit Team</span>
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
  {/if}
  
  <!-- EditUser Modal -->
  {#if selectedUser}
    <EditUser 
      bind:isOpen={showEditUser}
      userName={selectedUser.name}
      userId={selectedUser.id}
      businessId={$currentBusinessId || null}
      sourceTab="teams"
      teamId={selectedTeamId}
      on:close={handleEditUserClose}
      on:save={handleEditUserSave}
    />
  {/if}
  
  <!-- Team Modal (unified for add and edit) -->
  <AddTeamModal 
    bind:isOpen={showTeamModal}
    businessId={$currentBusinessId || null}
    isEditMode={isEditMode}
    editTeamId={selectedTeamForEdit?.id || null}
    editTeamName={selectedTeamForEdit?.name || ''}
    editTeamDescription={selectedTeamForEdit?.description || ''}
    editTeamMembers={selectedTeamForEdit?.members || []}
    editTeamPermissions={selectedTeamForEdit?.permissions || {}}
    editTeamVisibility={selectedTeamForEdit?.visibility as Visibility || 'team'}
    on:close={handleTeamModalClose}
    on:save={handleTeamModalSave}
  />
</div>