import { writable } from "svelte/store";
import { browser } from "$app/environment";

// Create a writable store for the current user ID
export const currentUserId = writable<string | null>(null);

// Initialize the store with localStorage value if available
if (browser) {
  const storedUserId = localStorage.getItem("currentUserId");
  if (storedUserId) {
    currentUserId.set(storedUserId);
  }
}

// Subscribe to changes and persist to localStorage
if (browser) {
  currentUserId.subscribe((userId) => {
    if (userId) {
      localStorage.setItem("currentUserId", userId);
    } else {
      localStorage.removeItem("currentUserId");
    }
  });
}

// Helper function to set the user ID
export function setCurrentUserId(userId: string | null) {
  currentUserId.set(userId);
}

// Helper function to clear the user ID
export function clearCurrentUserId() {
  currentUserId.set(null);
}
