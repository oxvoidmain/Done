// Firebase-related constants

export const FIREBASE_COLLECTIONS = {
  TASKS: 'tasks',
  GOALS: 'goals',
  USERS: 'users',
  VIEWS: 'views'
} as const;

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
} as const;

// Debug: Log configuration (remove in production)
if (import.meta.env.DEV) {
  console.log('Firebase Config:', {
    apiKey: FIREBASE_CONFIG.apiKey ? 'Set' : 'Missing',
    authDomain: FIREBASE_CONFIG.authDomain ? 'Set' : 'Missing',
    projectId: FIREBASE_CONFIG.projectId ? 'Set' : 'Missing',
    storageBucket: FIREBASE_CONFIG.storageBucket ? 'Set' : 'Missing',
    messagingSenderId: FIREBASE_CONFIG.messagingSenderId ? 'Set' : 'Missing',
    appId: FIREBASE_CONFIG.appId ? 'Set' : 'Missing',
    measurementId: FIREBASE_CONFIG.measurementId ? 'Set' : 'Missing'
  });
} 