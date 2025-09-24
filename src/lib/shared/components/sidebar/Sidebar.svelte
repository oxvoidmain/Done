<script lang="ts">
  import Icon from "@iconify/svelte";
  import { navigationIcons } from "../icons/index.js";

  export let activePage: string = "tasks";

  let showDevelopmentDropdown = false;

  function toggleDevelopmentDropdown() {
    showDevelopmentDropdown = !showDevelopmentDropdown;
  }
</script>

<aside
  class="w-64 bg-white border-r border-gray-200 min-h-screen fixed left-0 top-0 z-30 flex flex-col h-full"
>
  <!-- Brand -->
  <div class="mb-8 px-6 pt-6">
    <h1 class="text-2xl font-bold text-blue-600">Done.</h1>
  </div>

  <!-- Navigation Menu -->
  <div class="space-y-2 flex-1 overflow-y-auto max-h-[calc(100vh-16.5rem)] px-6">
    <a
      href="/"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'dashboard'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.dashboard} class="w-5 h-5 mr-3" />
      Dashboard
    </a>

    <a
      href="/tasks"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'tasks'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.tasks} class="w-5 h-5 mr-3" />
      Tasks
    </a>

    <a
      href="/goals"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'goals'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.goals} class="w-5 h-5 mr-3" />
      Goals
    </a>

    <a
      href="/projects"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'projects'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.projects} class="w-5 h-5 mr-3" />
      Projects
    </a>

    <a
      href="/decisions"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'decisions'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.decisions} class="w-5 h-5 mr-3" />
      Decisions
    </a>

    <a
      href="/sop-vault"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'sop-vault'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.sopVault} class="w-5 h-5 mr-3" />
      SOP Vault
    </a>

    <a
      href="/vendor-loop"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'vendor-loop'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.vendorLoop} class="w-5 h-5 mr-3" />
      Vendor Loop
    </a>

    <a
      href="/ad-hoc"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'ad-hoc'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.adHoc} class="w-5 h-5 mr-3" />
      Ad Hoc
    </a>

    <a
      href="/constraint-buster"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'constraint-buster'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.constraintBuster} class="w-5 h-5 mr-3" />
      Constraint Buster
    </a>

    <!-- Development Dropdown -->
    <div class="relative">
      <button
        class="flex items-center justify-between w-full px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
        on:click={toggleDevelopmentDropdown}
      >
        <div class="flex items-center">
          <Icon icon={navigationIcons.development} class="w-5 h-5 mr-3" />
          Development
        </div>
        <Icon
          icon={showDevelopmentDropdown
            ? navigationIcons.chevronUp
            : navigationIcons.chevronDown}
          class="w-4 h-4 transition-transform"
        />
      </button>

      <!-- Development Dropdown Menu -->
      {#if showDevelopmentDropdown}
        <div class="mt-1 ml-6 space-y-1">
          <a
            href="/development/prospects"
            class="flex items-center px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon icon={navigationIcons.prospects} class="w-4 h-4 mr-3" />
            Prospects
          </a>
          <a
            href="/development/new-clients"
            class="flex items-center px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon icon={navigationIcons.newClients} class="w-4 h-4 mr-3" />
            New Clients
          </a>
          <a
            href="/development/client-satisfaction"
            class="flex items-center px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon
              icon={navigationIcons.clientSatisfaction}
              class="w-4 h-4 mr-3"
            />
            Client Satisfaction
          </a>
          <a
            href="/development/marketing-campaigns"
            class="flex items-center px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Icon
              icon={navigationIcons.marketingCampaigns}
              class="w-4 h-4 mr-3"
            />
            Marketing Campaigns
          </a>
        </div>
      {/if}
    </div>

    <!-- Settings -->
    <a
      href="/settings"
      class="flex items-center px-3 py-2 text-gray-700 rounded-lg transition-colors {activePage ===
      'settings'
        ? 'bg-blue-600 text-white'
        : 'hover:bg-gray-100'}"
    >
      <Icon icon={navigationIcons.settings} class="w-5 h-5 mr-3" />
      Settings
    </a>
  </div>
</aside>
