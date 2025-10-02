<svelte:options runes={true} />

<script lang="ts">
  import { goto } from '$app/navigation';
  import { authStore } from '$lib/stores/authStore';
  import { BusinessService, BusinessUtils } from '$lib/services/business';
  
  // Props
  interface Props {
    isOpen?: boolean;
    initialMode?: 'signin' | 'signup' | 'create-business';
    onClose?: () => void;
  }
  
  let { isOpen = $bindable(false), initialMode = 'signin', onClose }: Props = $props();
  
  // State
  let currentMode = $state<'signin' | 'signup' | 'create-business' | 'success'>(initialMode);
  let email = $state('');
  let password = $state('');
  let confirmPassword = $state('');
  let firstName = $state('');
  let lastName = $state('');
  let businessName = $state('');
  let personalEmail = $state('');
  let error = $state('');
  let loading = $state(false);
  
  // Watch auth store for loading and error states
  $effect(() => {
    const unsubscribe = authStore.subscribe(state => {
      loading = state.loading;
      if (state.error) {
        error = state.error;
      }
    });
    return unsubscribe;
  });
  
  // Reset form when mode changes
  $effect(() => {
    if (isOpen) {
      currentMode = initialMode;
      resetForm();
    }
  });
  
  function resetForm() {
    email = '';
    password = '';
    confirmPassword = '';
    firstName = '';
    lastName = '';
    businessName = '';
    personalEmail = '';
    error = '';
  }
  
  function switchMode(mode: 'signin' | 'signup' | 'create-business') {
    currentMode = mode;
    resetForm();
  }
  
  function handleClose() {
    isOpen = false;
    resetForm();
    onClose?.();
  }
  
  async function handleSignIn() {
    error = '';
    
    if (!email || !password) {
      error = 'Please fill in all fields';
      return;
    }
    
    try {
      await authStore.signIn(email, password);
      handleClose();
      goto('/');
    } catch (err: any) {
      error = err.message || 'Sign in failed';
    }
  }
  
  async function handleSignUp() {
    error = '';
    
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      error = 'Please fill in all fields';
      return;
    }
    
    if (password !== confirmPassword) {
      error = 'Passwords do not match';
      return;
    }
    
    if (password.length < 6) {
      error = 'Password must be at least 6 characters';
      return;
    }
    
    try {
      await authStore.register(email, password, `${firstName} ${lastName}`, `${firstName} ${lastName}`);
      currentMode = 'success';
    } catch (err: any) {
      error = err.message || 'Registration failed';
    }
  }
  
  async function handleCreateBusiness() {
    error = '';
    
    if (!businessName || !firstName || !lastName || !personalEmail || !password || !confirmPassword) {
      error = 'Please fill in all fields';
      return;
    }
    
    if (password !== confirmPassword) {
      error = 'Passwords do not match';
      return;
    }
    
    if (password.length < 6) {
      error = 'Password must be at least 6 characters';
      return;
    }
    
    try {
      // First, register the user
      const firebaseUser = await authStore.register(
        personalEmail, 
        password, 
        `${firstName} ${lastName}`, 
        `${firstName} ${lastName}`
      );
      
      if (!firebaseUser) {
        throw new Error('Failed to create user account');
      }
      
      // Create the business
      const businessResult = await BusinessService.createBusiness({
        name: businessName,
        createdBy: firebaseUser.uid,
        primaryOwnerId: firebaseUser.uid
      });
      
      if (!businessResult.success || !businessResult.data) {
        throw new Error(businessResult.error || 'Failed to create business');
      }
      
      const business = businessResult.data;
      
      // Add the user to the business as the primary owner
      const addUserResult = await BusinessUtils.addUserToBusinessWithDefaults(
        business.id,
        firebaseUser.uid,
        `${firstName} ${lastName}`,
        personalEmail,
        [], // No teams initially
        true // Is primary owner
      );
      
      if (!addUserResult.success) {
        throw new Error(addUserResult.error || 'Failed to add user to business');
      }
      
      // Create a default "Owners" team and add the primary owner to it
      const createTeamResult = await BusinessUtils.createTeamWithDefaults(
        business.id,
        'Owners',
        firebaseUser.uid,
        [firebaseUser.uid]
      );
      
      if (createTeamResult.success && createTeamResult.data) {
        // Update the user to be part of the Owners team
        await BusinessUtils.addUserToTeam(
          business.id,
          createTeamResult.data.id,
          firebaseUser.uid,
          {
            view: true,
            create: true,
            edit: true,
            delete: true,
            assign: true,
            manageUsers: true
          }
        );
      }
      
      handleClose();
      goto('/settings');
    } catch (err: any) {
      error = err.message || 'Business creation failed';
    }
  }
  
  function handleSuccessAction(action: 'create-business' | 'login') {
    if (action === 'create-business') {
      currentMode = 'create-business';
      resetForm();
    } else {
      handleClose();
      goto('/');
    }
  }
  
  // Handle escape key
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      handleClose();
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

{#if isOpen}
  <!-- Backdrop -->
  <div 
    class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-end pr-[2%]"
    onclick={handleClose}
    onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && handleClose()}
    role="button"
    tabindex="0"
    aria-label="Close modal"
  >
    <!-- Modal -->
    <div 
      class="bg-white rounded-lg shadow-xl w-full max-w-md relative h-[90%]"
      onclick={(e) => e.stopPropagation()}
      onkeydown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      tabindex="-1"
    >
      <!-- Header with back button -->
      {#if currentMode !== 'success'}
        <div class="flex items-center p-6 pb-4">
          <button
            onclick={handleClose}
            class="mr-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      {/if}
      
      <!-- Content -->
      <div class="px-6 pb-6 h-[calc(100%-4rem)] relative">
        <!-- Loading Overlay -->
        {#if loading}
          <div class="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-10 rounded-lg">
            <div class="text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p class="text-gray-600 font-medium">
                {#if currentMode === 'signin'}
                  Signing in...
                {:else if currentMode === 'signup'}
                  Creating account...
                {:else if currentMode === 'create-business'}
                  Creating business...
                {/if}
              </p>
            </div>
          </div>
        {/if}
        
        {#if currentMode === 'signin'}
          <!-- Sign In Form -->
          <div class="h-full flex flex-col justify-between">
            <div>              
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Sign In</h2>
              <p class="text-gray-600 mb-6">
                or <button onclick={() => switchMode('signup')} class="text-blue-600 underline hover:text-blue-700">create an account</button>
              </p>
            </div>
            
            <form onsubmit={(e) => { e.preventDefault(); handleSignIn(); }} class="h-full flex flex-col justify-between">
              <div class="space-y-4">
                {#if error}
                  <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                    {error}
                  </div>
                {/if}
                
                <div>
                  <input
                    type="email"
                    bind:value={email}
                    placeholder="Email"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <input
                    type="password"
                    bind:value={password}
                    placeholder="Password"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div class="text-left">
                  <button
                    type="button"
                    class="text-blue-600 text-sm underline hover:text-blue-700"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Signing in...' : 'Login'}
              </button>
             </form>
          </div>
          
        {:else if currentMode === 'signup'}
          <!-- Sign Up Form -->
          <div class="h-full flex flex-col justify-between">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Create Account</h2>
            <p class="text-gray-600 mb-6">
              or <button onclick={() => switchMode('signin')} class="text-blue-600 underline hover:text-blue-700">login to my account</button>
            </p>
            
            <form onsubmit={(e) => { e.preventDefault(); handleSignUp(); }} class="space-y-4">
              {#if error}
                <div class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              {/if}
              
              <div>
                <input
                  type="text"
                  bind:value={firstName}
                  placeholder="First Name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="text"
                  bind:value={lastName}
                  placeholder="Last Name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="email"
                  bind:value={email}
                  placeholder="Email"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="password"
                  bind:value={password}
                  placeholder="Password"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="password"
                  bind:value={confirmPassword}
                  placeholder="Confirm Password"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          </div>
          
        {:else if currentMode === 'create-business'}
          <!-- Create Business Form -->
          <div class="h-full flex flex-col justify-between">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Create Business</h2>
            
            <form onsubmit={(e) => { e.preventDefault(); handleCreateBusiness(); }} class="space-y-4">
              {#if error}
                <div class="text-red-600 text-sm">
                  {error}
                </div>
              {/if}
              
              <div>
                <input
                  type="text"
                  bind:value={businessName}
                  placeholder="Business Name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="text"
                  bind:value={firstName}
                  placeholder="Your First Name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="text"
                  bind:value={lastName}
                  placeholder="Your Last Name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="email"
                  bind:value={personalEmail}
                  placeholder="Personal Email"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="password"
                  bind:value={password}
                  placeholder="Password"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <div>
                <input
                  type="password"
                  bind:value={confirmPassword}
                  placeholder="Confirm Password"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creating business...' : 'Create Business'}
              </button>
            </form>
          </div>
          
        {:else if currentMode === 'success'}
          <!-- Success Screen -->
          <div class="text-center py-8">
            <div class="mb-6">
              <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Done.</h2>
            </div>
            
            <div class="space-y-3">
              <button
                onclick={() => handleSuccessAction('create-business')}
                class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Create Business
              </button>
              
              <button
                onclick={() => handleSuccessAction('login')}
                class="w-full bg-white text-blue-600 py-3 px-4 rounded-lg font-medium border border-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Login to my Account
              </button>
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
