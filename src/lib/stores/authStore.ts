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
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile
} from 'firebase/auth';
import { db, auth } from '$lib/core/firebase/firebase';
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
    
    // Initialize auth state - listen to Firebase Auth state changes
    init: () => {
      update(state => ({ ...state, loading: true }));
      
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            // Get user data from Firestore
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              const userData = userDoc.data() as Omit<User, 'id'>;
              const user: User = {
                ...userData,
                id: firebaseUser.uid
              };
              
              update(state => ({
                ...state,
                user,
                loading: false,
                error: null
              }));
              
              setCurrentUserId(user.id);
            } else {
              // User exists in Firebase Auth but not in Firestore
              // Create a basic user document
              const newUser: Omit<User, 'id'> = {
                name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                createdAt: new Date(),
                updatedAt: new Date(),
                role: 'Creator',
                isAdmin: false,
                department: 'Client'
              };
              
              await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
              
              const user: User = {
                ...newUser,
                id: firebaseUser.uid
              };
              
              update(state => ({
                ...state,
                user,
                loading: false,
                error: null
              }));
              
              setCurrentUserId(user.id);
            }
          } catch (error) {
            update(state => ({
              ...state,
              user: null,
              loading: false,
              error: 'Failed to load user data'
            }));
          }
        } else {
          // User is signed out
          update(state => ({
            ...state,
            user: null,
            loading: false,
            error: null
          }));
          clearCurrentUserId();
        }
      });
      
      // Return unsubscribe function for cleanup
      return unsubscribe;
    },

    // Sign in with email and password using Firebase Auth
    signIn: async (email: string, password: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Use Firebase Auth to sign in - this handles password hashing/verification
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // The onAuthStateChanged listener will handle updating the store
        // with the user data from Firestore
        
        return userCredential.user;
      } catch (error: any) {
        update(state => ({
          ...state,
          loading: false,
          error: error.message
        }));
        throw error;
      }
    },

    // Register with email and password using Firebase Auth
    register: async (email: string, password: string, name?: string, displayName?: string) => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Use Firebase Auth to create user - this handles password hashing
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        
        // Update the Firebase user's display name if provided
        if (displayName || name) {
          await updateProfile(firebaseUser, {
            displayName: displayName || name
          });
        }
        
        // Create user document in Firestore
        const newUser: Omit<User, 'id'> = {
          name: name || email.split('@')[0],
          email,
          displayName: displayName || name || email.split('@')[0],
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'Creator',
          isAdmin: false,
          department: 'Client'
        };
        
        // Store user data in Firestore using Firebase Auth UID
        await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
        
        // The onAuthStateChanged listener will handle updating the store
        // with the user data from Firestore
        
        return firebaseUser;
      } catch (error: any) {
        update(state => ({
          ...state,
          loading: false,
          error: error.message
        }));
        throw error;
      }
    },

    // Sign out using Firebase Auth
    signOut: async () => {
      update(state => ({ ...state, loading: true, error: null }));
      
      try {
        // Use Firebase Auth to sign out
        await firebaseSignOut(auth);
        
        // The onAuthStateChanged listener will handle clearing the store
        // and clearing the user ID in the userStore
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