import { writable } from 'svelte/store';

export type AuthModalMode = 'signin' | 'signup' | 'create-business';

interface AuthModalState {
  isOpen: boolean;
  mode: AuthModalMode;
}

function createAuthModalStore() {
  const { subscribe, set, update } = writable<AuthModalState>({
    isOpen: false,
    mode: 'signin'
  });

  return {
    subscribe,
    
    open: (mode: AuthModalMode = 'signin') => {
      update(state => ({
        ...state,
        isOpen: true,
        mode
      }));
    },
    
    close: () => {
      update(state => ({
        ...state,
        isOpen: false
      }));
    },
    
    setMode: (mode: AuthModalMode) => {
      update(state => ({
        ...state,
        mode
      }));
    }
  };
}

export const authModalStore = createAuthModalStore();
