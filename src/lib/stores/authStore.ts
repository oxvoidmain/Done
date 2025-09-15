import { writable } from 'svelte/store';
import { 
  doc, 
  getDoc, 
  setDoc, 
  query, 
  where, 
  getDocs, 
  collection,
  addDoc
} from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';
import type { User, UserCredentials, UserRegistration } from '$lib/shared/models';
import { clearCurrentUserId, setCurrentUserId } from './userStore';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

function createAuthStore() {
  const { subscribe, set, update } = writable<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  return {
    subscribe,
    
    // Initialize auth state - check if user is stored in localStorage
    init: () => {
      update(state => ({ ...state, loading: true }));
      
      try {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          update(state => ({
            ...state,
            user,
            loading: false,
            error: null
          }));
        } else {
          update(state => ({
            ...state,
            user: null,
            loading: false,
            error: null
          }));
        }
      } catch (error) {
        update(state => ({
          ...state,
          user: null,
          loading: false,
          error: 'Failed to load user data'
        }));
      }
    },

    // Sign in with email and password
    signIn: async (email: string, password: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Query Firestore for user with matching email
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', email));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
          throw new Error('User not found');
        }
        
        const userDoc = querySnapshot.docs[0];
        const userData = userDoc.data() as User;
        
        // Check password
        if (userData.password !== password) {
          throw new Error('Invalid password');
        }
        
        // Set user data
        const user = {
          ...userData,
          id: userDoc.id
        };
        
        // Store in localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        setCurrentUserId(user.id);  // Set the user ID in the userStore
        
        update(state => ({
          ...state,
          user,
          loading: false,
          error: null
        }));
        
        return user;
      } catch (error: any) {
        update(state => ({
          ...state,
          loading: false,
          error: error.message
        }));
        throw error;
      }
    },

    // Register with email and password
    register: async (email: string, password: string, name?: string, displayName?: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Check if user already exists
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', email));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          throw new Error('User with this email already exists');
        }
        
        // Create new user
        const newUser: Omit<User, 'id'> = {
          name: name || email.split('@')[0],
          email,
          password, // In a real app, this should be hashed
          displayName: displayName || name || email.split('@')[0],
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'Creator',
          isAdmin: false,
          department: 'Client'
        };
        
        // Add user to Firestore
        const docRef = await addDoc(usersRef, newUser);
        
        const user: User = {
          ...newUser,
          id: docRef.id
        };

        console.log('user', user);
        
        // Store in localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        setCurrentUserId(user.id);  // Set the user ID in the userStore
        update(state => ({
          ...state,
          user,
          loading: false,
          error: null
        }));
        
        return user;
      } catch (error: any) {
        update(state => ({
          ...state,
          loading: false,
          error: error.message
        }));
        throw error;
      }
    },

    // Sign out
    signOut: async () => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Remove from localStorage
        localStorage.removeItem('currentUser');
        clearCurrentUserId();  // Clear the user ID in the userStore
        update(state => ({
          ...state,
          user: null,
          loading: false,
          error: null
        }));
      } catch (error: any) {
        update(state => ({
          ...state,
          loading: false,
          error: error.message
        }));
        throw error;
      }
    },

    // Clear error
    clearError: () => {
      update(state => ({ ...state, error: null }));
    }
  };
}

export const authStore = createAuthStore();