<script lang="ts">
  import DashboardLayout from '$lib/shared/layout/DashboardLayout.svelte';
  import MyAccountTab from '../../lib/shared/components/settings/MyAccountTab.svelte';
  import BusinessTab from '../../lib/shared/components/settings/BusinessTab.svelte';
  import TeamsTab from '../../lib/shared/components/settings/TeamsTab.svelte';
  import UsersTab from '../../lib/shared/components/settings/UsersTab.svelte';
  import BillingTab from '../../lib/shared/components/settings/BillingTab.svelte';

  // Tab configuration
  const tabs = [
    { id: 'my-account', label: 'My Account', component: MyAccountTab },
    { id: 'business', label: 'Business', component: BusinessTab },
    { id: 'teams', label: 'Teams', component: TeamsTab },
    { id: 'users', label: 'Users', component: UsersTab },
    { id: 'billing', label: 'Billing', component: BillingTab }
  ];

  // Tab management
  let activeTab = 'my-account';
  
  function setActiveTab(tab: string) {
    activeTab = tab;
  }
</script>

<DashboardLayout title="Settings" activePage="settings">
  <div class="bg-white max-h-screen">
    <!-- Tab Navigation -->
    <div class="px-6 border-b border-gray-200">
      <nav class="flex space-x-8">
        {#each tabs as tab}
          <button
            class="py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 {activeTab === tab.id 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}"
            on:click={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        {/each}
      </nav>
    </div>

    <!-- Tab Content -->
    <div class="px-6 py-6">
      {#each tabs as tab}
        {#if activeTab === tab.id}
          <svelte:component this={tab.component} />
        {/if}
      {/each}
    </div>
  </div>
</DashboardLayout> 