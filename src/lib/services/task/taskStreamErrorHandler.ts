// Define Error type locally since it's not exported from firebase/firestore
interface FirebaseError {
  code: string;
  message: string;
}

export interface StreamErrorHandler {
  onError: (error: any) => void;
  onReconnect: () => void;
  onConnectionLost: () => void;
  onConnectionRestored: () => void;
}

export class TaskStreamErrorHandler {
  private static reconnectAttempts = new Map<string, number>();
  private static maxReconnectAttempts = 5;
  private static reconnectDelay = 1000; // Start with 1 second
  private static maxReconnectDelay = 30000; // Max 30 seconds
  private static isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  static {
    // Only add event listeners in browser environment
    if (typeof window !== 'undefined') {
      // Listen for online/offline events
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.handleConnectionRestored();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.handleConnectionLost();
      });
    }
  }

  /**
   * Handle stream errors with automatic reconnection logic
   */
  static handleStreamError(
    streamId: string,
    error: any,
    errorHandler: StreamErrorHandler
  ): void {
    console.error(`Stream error for ${streamId}:`, error);

    // Check if it's a network error
    if (this.isNetworkError(error)) {
      this.handleNetworkError(streamId, error, errorHandler);
    } else if (this.isPermissionError(error)) {
      this.handlePermissionError(streamId, error, errorHandler);
    } else {
      this.handleGenericError(streamId, error, errorHandler);
    }
  }

  /**
   * Check if the error is network-related
   */
  private static isNetworkError(error: any): boolean {
    const networkErrorCodes = [
      'unavailable',
      'deadline-exceeded',
      'internal',
      'aborted'
    ];
    
    return networkErrorCodes.includes(error.code) || !this.isOnline;
  }

  /**
   * Check if the error is permission-related
   */
  private static isPermissionError(error: any): boolean {
    return error.code === 'permission-denied';
  }

  /**
   * Handle network-related errors with reconnection logic
   */
  private static handleNetworkError(
    streamId: string,
    error: any,
    errorHandler: StreamErrorHandler
  ): void {
    const attempts = this.reconnectAttempts.get(streamId) || 0;
    
    if (attempts < this.maxReconnectAttempts) {
      const delay = Math.min(
        this.reconnectDelay * Math.pow(2, attempts), // Exponential backoff
        this.maxReconnectDelay
      );

      console.log(`Attempting to reconnect stream ${streamId} in ${delay}ms (attempt ${attempts + 1})`);
      
      setTimeout(() => {
        this.reconnectAttempts.set(streamId, attempts + 1);
        errorHandler.onReconnect();
      }, delay);
    } else {
      console.error(`Max reconnection attempts reached for stream ${streamId}`);
      errorHandler.onError(error);
    }
  }

  /**
   * Handle permission-related errors
   */
  private static handlePermissionError(
    streamId: string,
    error: any,
    errorHandler: StreamErrorHandler
  ): void {
    console.error(`Permission denied for stream ${streamId}:`, error);
    errorHandler.onError(error);
  }

  /**
   * Handle generic errors
   */
  private static handleGenericError(
    streamId: string,
    error: any,
    errorHandler: StreamErrorHandler
  ): void {
    console.error(`Generic error for stream ${streamId}:`, error);
    errorHandler.onError(error);
  }

  /**
   * Handle connection lost event
   */
  private static handleConnectionLost(): void {
    console.warn('Connection lost - streams will attempt to reconnect when online');
  }

  /**
   * Handle connection restored event
   */
  private static handleConnectionRestored(): void {
    console.log('Connection restored - streams will reconnect automatically');
    // Reset reconnect attempts for all streams
    this.reconnectAttempts.clear();
  }

  /**
   * Reset reconnect attempts for a specific stream
   */
  static resetReconnectAttempts(streamId: string): void {
    this.reconnectAttempts.delete(streamId);
  }

  /**
   * Get current reconnect attempts for a stream
   */
  static getReconnectAttempts(streamId: string): number {
    return this.reconnectAttempts.get(streamId) || 0;
  }

  /**
   * Check if we're currently online
   */
  static isConnectionOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Get connection status message
   */
  static getConnectionStatus(): string {
    if (!this.isOnline) {
      return 'Offline - Changes will sync when connection is restored';
    }
    
    const totalAttempts = Array.from(this.reconnectAttempts.values()).reduce((sum, attempts) => sum + attempts, 0);
    if (totalAttempts > 0) {
      return 'Reconnecting...';
    }
    
    return 'Connected';
  }
}
