import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import type { Business, BusinessUser } from '$lib/shared/models/business';
import { BusinessService } from '$lib/services/business';
import { currentUserId } from './userStore';

// Business store state
interface BusinessState {
  currentBusiness: Business | null;
  businessUsers: BusinessUser[];
  loading: boolean;
  error: string | null;
}

// Create the business store
function createBusinessStore() {
  const { subscribe, set, update } = writable<BusinessState>({
    currentBusiness: null,
    businessUsers: [],
    loading: false,
    error: null
  });

  return {
    subscribe,
    
    // Set the current business
    setCurrentBusiness: (business: Business) => {
      update(state => ({
        ...state,
        currentBusiness: business,
        error: null
      }));
      
      // Persist to localStorage
      if (browser) {
        localStorage.setItem('currentBusinessId', business.id);
      }
    },
    
    // Clear current business
    clearCurrentBusiness: () => {
      update(state => ({
        ...state,
        currentBusiness: null,
        businessUsers: [],
        error: null
      }));
      
      if (browser) {
        localStorage.removeItem('currentBusinessId');
      }
    },
    
    // Load business users
    loadBusinessUsers: async (businessId: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        const result = await BusinessService.getBusinessUsers(businessId);
        
        if (result.success && result.data) {
          update(state => ({
            ...state,
            businessUsers: result.data!,
            loading: false,
            error: null
          }));
        } else {
          update(state => ({
            ...state,
            loading: false,
            error: result.error || 'Failed to load business users'
          }));
        }
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: 'Failed to load business users'
        }));
      }
    },
    
    // Add user to business
    addUserToBusiness: async (businessId: string, userData: Omit<BusinessUser, 'joinedAt'>) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        const result = await BusinessService.addUserToBusiness(businessId, userData);
        
        if (result.success && result.data) {
          update(state => ({
            ...state,
            businessUsers: [...state.businessUsers, result.data!],
            loading: false,
            error: null
          }));
        } else {
          update(state => ({
            ...state,
            loading: false,
            error: result.error || 'Failed to add user to business'
          }));
        }
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: 'Failed to add user to business'
        }));
      }
    },
    
    // Update business user
    updateBusinessUser: async (businessId: string, userId: string, updates: Partial<BusinessUser>) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        const result = await BusinessService.updateBusinessUser(businessId, userId, updates);
        
        if (result.success && result.data) {
          update(state => ({
            ...state,
            businessUsers: state.businessUsers.map(user => 
              user.id === userId ? result.data! : user
            ),
            loading: false,
            error: null
          }));
        } else {
          update(state => ({
            ...state,
            loading: false,
            error: result.error || 'Failed to update business user'
          }));
        }
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: 'Failed to update business user'
        }));
      }
    },
    
    // Remove user from business
    removeUserFromBusiness: async (businessId: string, userId: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        const result = await BusinessService.removeUserFromBusiness(businessId, userId);
        
        if (result.success) {
          update(state => ({
            ...state,
            businessUsers: state.businessUsers.filter(user => user.id !== userId),
            loading: false,
            error: null
          }));
        } else {
          update(state => ({
            ...state,
            loading: false,
            error: result.error || 'Failed to remove user from business'
          }));
        }
      } catch (error) {
        update(state => ({
          ...state,
          loading: false,
          error: 'Failed to remove user from business'
        }));
      }
    },
    
    // Initialize business store
    init: async () => {
      if (!browser) return;
      
      const storedBusinessId = localStorage.getItem('currentBusinessId');
      if (storedBusinessId) {
        try {
          const result = await BusinessService.getBusiness(storedBusinessId);
          if (result.success && result.data) {
            update(state => ({
              ...state,
              currentBusiness: result.data!
            }));
            
            // Load business users
            await businessStore.loadBusinessUsers(storedBusinessId);
          }
        } catch (error) {
          console.error('Failed to load stored business:', error);
          localStorage.removeItem('currentBusinessId');
        }
      }
    },
    
    // Find and set user's business
    findAndSetUserBusiness: async (userId: string) => {
      if (!userId) return;
      
      console.log('Finding business for user:', userId);
      
      try {
        const result = await BusinessService.getBusinessesByUser(userId);
        console.log('Businesses found for user:', result);
        
        if (result.success && result.data && result.data.length > 0) {
          // Use the first business found (in a real app, you might want to show a selector)
          const business = result.data[0];
          console.log('Setting current business:', business);
          businessStore.setCurrentBusiness(business);
          await businessStore.loadBusinessUsers(business.id);
        } else {
          console.log('No businesses found for user');
        }
      } catch (error) {
        console.error('Failed to find user business:', error);
      }
    }
  };
}

export const businessStore = createBusinessStore();

// Derived store for current business ID
export const currentBusinessId = derived(
  businessStore,
  $businessStore => $businessStore.currentBusiness?.id || null
);

// Derived store for business users with UI-friendly format
export const businessUsersForUI = derived(
  businessStore,
  $businessStore => $businessStore.businessUsers.map(user => ({
    id: user.id,
    name: user.displayName,
    email: user.email,
    selected: false, // For UI selection state
    visibility: user.visibility,
    businessPermissions: user.businessPermissions,
    ownership: user.ownership,
    joinedAt: user.joinedAt
  }))
);

// Initialize the store when the module loads
if (browser) {
  businessStore.init();
}

// Helper function to initialize business context for a user
export async function initializeBusinessContext(userId: string | null) {
  if (!userId) {
    businessStore.clearCurrentBusiness();
    return;
  }
  
  // Check if we already have a business set by subscribing to the store
  let hasBusiness = false;
  const unsubscribe = businessStore.subscribe((state) => {
    hasBusiness = !!state.currentBusiness;
  });
  unsubscribe();
  
  if (!hasBusiness) {
    await businessStore.findAndSetUserBusiness(userId);
  }
}
