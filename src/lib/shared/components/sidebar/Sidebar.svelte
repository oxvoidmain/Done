<script lang="ts">
  import Icon from '@iconify/svelte';
  import { navigationIcons } from '../icons/index.js';
  
  export let activePage: string = 'tasks';
</script>

<aside class="w-64 bg-white border-r border-gray-200 h-screen fixed left-0 top-0 z-30">
  <div class="p-6">
    <!-- Brand -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-blue-600">Done.</h1>
    </div>

    <!-- Navigation Menu -->
    <nav class="space-y-2">
      <a href="/" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'dashboard' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.dashboard} class="w-5 h-5 mr-3" />
        Dashboard
      </a>

      <a href="/tasks" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'tasks' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.tasks} class="w-5 h-5 mr-3" />
        Tasks
      </a>

      <a href="/goals" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'goals' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.goals} class="w-5 h-5 mr-3" />
        Goals
      </a>

      <a href="/projects" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'projects' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.projects} class="w-5 h-5 mr-3" />
        Projects
      </a>

      <a href="/decisions" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'decisions' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.decisions} class="w-5 h-5 mr-3" />
        Decisions
      </a>

      <a href="/sop-vault" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'sop-vault' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.sopVault} class="w-5 h-5 mr-3" />
        SOP Vault
      </a>

      <a href="/vendor-loop" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'vendor-loop' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.vendorLoop} class="w-5 h-5 mr-3" />
        Vendor Loop
      </a>

      <a href="/ad-hoc" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'ad-hoc' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.adHoc} class="w-5 h-5 mr-3" />
        Ad Hoc
      </a>

      <a href="/constraint-buster" class="flex items-center px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors {activePage === 'constraint-buster' ? 'bg-blue-600 text-white' : ''}">
        <Icon icon={navigationIcons.constraintBuster} class="w-5 h-5 mr-3" />
        Constraint Buster
      </a>

      <div class="relative">
        <button class="flex items-center justify-between w-full px-3 py-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
          <div class="flex items-center">
            <Icon icon={navigationIcons.development} class="w-5 h-5 mr-3" />
            Development
          </div>
          <Icon icon={navigationIcons.chevronDown} class="w-4 h-4" />
        </button>
      </div>
    </nav>
  </div>
</aside> 