import { writable, derived, type Readable } from 'svelte/store';
import { TaskStreamService, type TaskStreamCallbacks } from '$lib/services/task/taskStreamService';
import type { Task, UITask } from '$lib/shared/models';
import { getUserById, getUsersByIds } from '$lib/services';

// Base task store
export const tasks = writable<Task[]>([]);
export const loading = writable<boolean>(false);
export const error = writable<string | null>(null);
export const activeStreamId = writable<string | null>(null);

// Enhanced tasks with user data
export const enhancedTasks = writable<UITask[]>([]);
export const loadingUsers = writable<boolean>(false);

// Flag to track when we're performing user-initiated actions (create/update)
let isUserActionInProgress = false;

// Filtered tasks based on current filter
export const filteredTasks = writable<UITask[]>([]);
export const activeFilter = writable<string>('all');

// Current user ID for filtering
export const currentUserId = writable<string | null>(null);

// Derived store for task statistics
export const taskStats = derived(
  [tasks, currentUserId],
  ([$tasks, $currentUserId]) => {
    if (!$currentUserId) return { total: 0, completed: 0, pending: 0, overdue: 0, highPriority: 0 };
    
    const userTasks = $tasks.filter(task => 
      task.assignedTo?.includes($currentUserId) || task.createdBy === $currentUserId
    );
    
    const now = new Date();
    return {
      total: userTasks.length,
      completed: userTasks.filter(task => task.completed).length,
      pending: userTasks.filter(task => !task.completed).length,
      overdue: userTasks.filter(task => 
        !task.completed && task.dueDate && task.dueDate < now
      ).length,
      highPriority: userTasks.filter(task => 
        !task.completed && task.priority === 'high'
      ).length
    };
  }
);

// Task store class for managing real-time updates
export class TaskStore {
  private static instance: TaskStore;
  private currentUserId: string | null = null;
  private streamId: string | null = null;

  // Expose stores as public properties
  public tasks = tasks;
  public loading = loading;
  public error = error;
  public enhancedTasks = enhancedTasks;
  public filteredTasks = filteredTasks;
  public activeFilter = activeFilter;
  public currentUserIdStore = currentUserId;
  public loadingUsers = loadingUsers;
  public taskStats = taskStats;

  private constructor() {
    // Subscribe to currentUserId changes
    currentUserId.subscribe((userId) => {
      this.currentUserId = userId;
      if (userId) {
        this.startTaskStream(userId);
      } else {
        this.stopTaskStream();
      }
    });

    // Subscribe to enhancedTasks changes to update filteredTasks
    enhancedTasks.subscribe((tasks) => {
      this.updateFilteredTasks(tasks);
    });

    // Subscribe to activeFilter changes to update filteredTasks
    activeFilter.subscribe(() => {
      this.updateFilteredTasks(this.getEnhancedTasks());
    });

    // Initialize filtered tasks with current enhanced tasks
    this.updateFilteredTasks(this.getEnhancedTasks());
  }

  public static getInstance(): TaskStore {
    if (!TaskStore.instance) {
      TaskStore.instance = new TaskStore();
    }
    return TaskStore.instance;
  }

  private startTaskStream(userId: string): void {
    // Stop existing stream if any
    this.stopTaskStream();

    const callbacks: TaskStreamCallbacks = {
      onTasksUpdate: (newTasks: Task[]) => {
        tasks.set(newTasks);
        this.enhanceTasksWithUserData(newTasks);
        error.set(null);
      },
      onError: (err: Error) => {
        console.error('Task stream error:', err);
        error.set(err.message);
        loading.set(false);
      },
      onLoadingChange: (isLoading: boolean) => {
        // Only update loading state if we're not in the middle of a user action
        if (!isUserActionInProgress) {
          loading.set(isLoading);
        }
      }
    };

    this.streamId = TaskStreamService.subscribeToUserTasksIncludingCreated(userId, callbacks);
    activeStreamId.set(this.streamId);
  }

  private stopTaskStream(): void {
    if (this.streamId) {
      TaskStreamService.unsubscribe(this.streamId);
      this.streamId = null;
      activeStreamId.set(null);
    }
  }

  private userCache = new Map<string, any>();
  private lastEnhancementHash = '';
  private enhancementTimeout: NodeJS.Timeout | null = null;

  private async enhanceTasksWithUserData(tasks: Task[]): Promise<void> {
    if (tasks.length === 0) {
      enhancedTasks.set([]);
      return;
    }

    // Create a hash of the tasks to check if we need to re-enhance
    const tasksHash = this.createTasksHash(tasks);
    if (tasksHash === this.lastEnhancementHash) {
      return; // No need to re-enhance if tasks haven't changed
    }

    // Clear any pending enhancement
    if (this.enhancementTimeout) {
      clearTimeout(this.enhancementTimeout);
    }

    // Debounce enhancement to prevent rapid successive calls
    this.enhancementTimeout = setTimeout(() => {
      this.performEnhancement(tasks, tasksHash);
    }, 100);
  }

  private async performEnhancement(tasks: Task[], tasksHash: string): Promise<void> {
    // Only show loading indicator if we're not in the middle of a user action
    if (!isUserActionInProgress) {
      loadingUsers.set(true);
    }
    
    try {
      const enhancedTasksList: UITask[] = [];
      
      // Get unique user IDs from all tasks
      const userIds = new Set<string>();
      tasks.forEach(task => {
        if (task.createdBy) userIds.add(task.createdBy);
        if (task.assignedTo) {
          task.assignedTo.forEach(id => userIds.add(id));
        }
      });

      // Check cache first and only fetch missing users
      const missingUserIds: string[] = [];
      const userMap = new Map();
      
      for (const userId of userIds) {
        if (this.userCache.has(userId)) {
          userMap.set(userId, this.userCache.get(userId));
        } else {
          missingUserIds.push(userId);
        }
      }

      // Fetch only missing users
      if (missingUserIds.length > 0) {
        const users = await getUsersByIds(missingUserIds);
        users.forEach(user => {
          this.userCache.set(user.id, user);
          userMap.set(user.id, user);
        });
      }

      // Enhance each task with user data
      for (const task of tasks) {
        const createdByUser = task.createdBy ? userMap.get(task.createdBy) : null;
        const assignedUsers = task.assignedTo?.map(id => userMap.get(id)).filter(Boolean) || [];

        const enhancedTask: UITask = {
          ...task,
          startDate: task.startedDate ? task.startedDate.toISOString() : '',
          isLinked: false,
          attachments: 0,
          createdByUser: createdByUser ? {
            name: createdByUser.name,
            avatar: createdByUser.avatar
          } : { name: 'Unknown User', avatar: undefined },
          mentions: [],
          assignedTo: task.assignedTo || [],
          description: task.description || '',
          priority: task.priority || 'medium'
        };

        enhancedTasksList.push(enhancedTask);
      }

      enhancedTasks.set(enhancedTasksList);
      this.lastEnhancementHash = tasksHash;
    } catch (err) {
      console.error('Error enhancing tasks with user data:', err);
      // Fallback to basic conversion
      const fallbackTasks: UITask[] = tasks.map(task => ({
        ...task,
        startDate: task.startedDate ? task.startedDate.toISOString() : '',
        isLinked: false,
        attachments: 0,
        createdByUser: { name: 'Unknown User', avatar: undefined },
        mentions: [],
        assignedTo: task.assignedTo || [],
        description: task.description || '',
        priority: task.priority || 'medium'
      }));
      enhancedTasks.set(fallbackTasks);
    } finally {
      // Only clear loading if we're not in the middle of a user action
      if (!isUserActionInProgress) {
        loadingUsers.set(false);
      }
    }
  }

  private createTasksHash(tasks: Task[]): string {
    return tasks.map(task => `${task.id}-${task.updatedAt?.getTime()}`).join('|');
  }

  private getEnhancedTasks(): UITask[] {
    let currentTasks: UITask[] = [];
    enhancedTasks.subscribe(tasks => currentTasks = tasks)();
    return currentTasks;
  }

  private updateFilteredTasks(tasks: UITask[]): void {
    const $activeFilter = this.getActiveFilter();
    const $currentUserId = this.currentUserId;

    let filtered: UITask[];

    // Handle both regular filter IDs and prefixed ones (like 'default-all')
    const normalizedFilter = $activeFilter.replace(/^(default-|view-)/, '');

    switch (normalizedFilter) {
      case 'all':
        filtered = $currentUserId ? tasks.filter(task => 
          task.assignedTo?.includes($currentUserId) || task.createdBy === $currentUserId
        ) : tasks;
        break;
      
      case 'overdue':
        filtered = tasks.filter(task => {
          if (task.completed) return false;
          if (!$currentUserId || (!task.assignedTo?.includes($currentUserId) && task.createdBy !== $currentUserId)) {
            return false;
          }
          if (!task.dueDate) return false;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          
          return dueDate < today;
        });
        break;
      
      case 'high-priority':
        filtered = tasks.filter(task => 
          task.priority === 'high' && task.completed === false &&
          ($currentUserId ? (task.assignedTo?.includes($currentUserId) || task.createdBy === $currentUserId) : true)
        );
        break;
      
      case 'active':
        filtered = tasks.filter(task => 
          task.completed === false && 
          ($currentUserId ? (task.assignedTo?.includes($currentUserId) || task.createdBy === $currentUserId) : true)
        );
        break;
      
      default:
        // For custom views or unknown filters, show all tasks for the current user
        filtered = $currentUserId ? tasks.filter(task => 
          task.assignedTo?.includes($currentUserId) || task.createdBy === $currentUserId
        ) : tasks;
    }

    filteredTasks.set(filtered);
  }

  private getActiveFilter(): string {
    let filter = 'all';
    activeFilter.subscribe(f => filter = f)();
    return filter;
  }

  public setFilter(filter: string): void {
    activeFilter.set(filter);
  }

  public setCurrentUserId(userId: string | null): void {
    currentUserId.set(userId);
  }

  public getCurrentUserId(): string | null {
    return this.currentUserId;
  }

  public setUserActionInProgress(inProgress: boolean): void {
    isUserActionInProgress = inProgress;
  }

  public clearUserCache(): void {
    this.userCache.clear();
    this.lastEnhancementHash = '';
    if (this.enhancementTimeout) {
      clearTimeout(this.enhancementTimeout);
      this.enhancementTimeout = null;
    }
  }

  public triggerEnhancement(): void {
    // Get current tasks and trigger enhancement
    let currentTasks: Task[] = [];
    tasks.subscribe(tasks => currentTasks = tasks)();
    this.enhanceTasksWithUserData(currentTasks);
  }

  /**
   * Optimistically toggle task completion status
   * Updates UI immediately and handles rollback on failure
   */
  public async optimisticToggleTaskCompletion(taskId: string): Promise<boolean> {
    let currentTasks: Task[] = [];
    tasks.subscribe(tasks => currentTasks = tasks)();
    
    const taskIndex = currentTasks.findIndex(task => task.id === taskId);
    if (taskIndex === -1) {
      console.error('Task not found for optimistic update:', taskId);
      return false;
    }

    const originalTask = currentTasks[taskIndex];
    const newCompletedStatus = !originalTask.completed;
    
    // Create optimistic update
    const optimisticTask: Task = {
      ...originalTask,
      completed: newCompletedStatus,
      dateCompleted: newCompletedStatus ? new Date() : undefined
    };

    // Apply optimistic update immediately
    const updatedTasks = [...currentTasks];
    updatedTasks[taskIndex] = optimisticTask;
    tasks.set(updatedTasks);
    
    // Trigger enhancement for UI updates
    this.enhanceTasksWithUserData(updatedTasks);

    try {
      // Import TaskService dynamically to avoid circular dependencies
      const { TaskService } = await import('$lib/services/task/taskService');
      
      // Make the actual API call
      const result = await TaskService.toggleTaskCompletion(taskId);
      
      if (result.success) {
        // API call succeeded, optimistic update was correct
        return true;
      } else {
        // API call failed, rollback the optimistic update
        const rollbackTasks = [...currentTasks];
        rollbackTasks[taskIndex] = originalTask;
        tasks.set(rollbackTasks);
        this.enhanceTasksWithUserData(rollbackTasks);
        
        console.error('Failed to toggle task completion:', result.error);
        return false;
      }
    } catch (error) {
      // API call failed, rollback the optimistic update
      const rollbackTasks = [...currentTasks];
      rollbackTasks[taskIndex] = originalTask;
      tasks.set(rollbackTasks);
      this.enhanceTasksWithUserData(rollbackTasks);
      
      console.error('Error in optimistic task completion:', error);
      return false;
    }
  }

  public destroy(): void {
    this.stopTaskStream();
    TaskStreamService.unsubscribeAll();
    this.clearUserCache();
  }
}

// Export singleton instance
export const taskStore = TaskStore.getInstance();
