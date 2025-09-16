# Component Library

This directory contains all reusable components for the Done. application. All components are built with Svelte 5 and styled with Tailwind CSS. The component library follows a consistent design system and provides comprehensive functionality for task management, user interaction, and data display.

## Component Categories

### Task Components

#### TaskCard
A comprehensive task display component that shows all task information including title, description, metadata, status, and user information. Features drag-and-drop support and interactive elements.

**Props:**
- `task` (UITask): Task data object with UI-specific properties
- `isSelected` (boolean): Whether the task is selected
- `onSelect` (function): Callback when task is selected
- `onEdit` (function): Callback when task is edited
- `onDelete` (function): Callback when task is deleted
- `draggable` (boolean): Whether the task can be dragged

**Usage:**
```svelte
<TaskCard 
  task={taskData}
  isSelected={false}
  onSelect={(taskId) => console.log('Selected:', taskId)}
  onEdit={(taskId) => console.log('Edit:', taskId)}
  onDelete={(taskId) => console.log('Delete:', taskId)}
  draggable={true}
/>
```

#### TaskList
Container component for displaying multiple TaskCard components with proper spacing, empty state handling, and drag-and-drop support.

**Props:**
- `tasks` (UITask[]): Array of task objects
- `selectedTasks` (string[]): Array of selected task IDs
- `onTaskSelect` (function): Callback when tasks are selected
- `onTaskEdit` (function): Callback when tasks are edited
- `onTaskDelete` (function): Callback when tasks are deleted
- `onTaskReorder` (function): Callback when tasks are reordered via drag-and-drop

**Usage:**
```svelte
<TaskList 
  tasks={tasks}
  selectedTasks={selectedTaskIds}
  onTaskSelect={handleTaskSelect}
  onTaskEdit={handleTaskEdit}
  onTaskDelete={handleTaskDelete}
  onTaskReorder={handleTaskReorder}
/>
```

#### TaskDrawer
A slide-out drawer component for creating and editing tasks with a comprehensive form interface.

**Props:**
- `isOpen` (boolean): Whether the drawer is open
- `task` (UITask | null): Task to edit (null for new task)
- `onClose` (function): Callback when drawer is closed
- `onSave` (function): Callback when task is saved
- `onDelete` (function): Callback when task is deleted

**Usage:**
```svelte
<TaskDrawer 
  isOpen={isDrawerOpen}
  task={editingTask}
  onClose={() => isDrawerOpen = false}
  onSave={handleTaskSave}
  onDelete={handleTaskDelete}
/>
```

### Badge Components

#### StatusBadge
Displays task status with appropriate colors and optional status dot. Supports all task statuses including cancelled and paused.

**Props:**
- `status` (string): 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused'
- `showDot` (boolean): Whether to show the status dot
- `size` (string): 'sm' | 'md' | 'lg'

**Usage:**
```svelte
<StatusBadge status="in-progress" showDot={true} size="md" />
```

#### PriorityBadge
Displays task priority with appropriate colors.

**Props:**
- `priority` (string): 'low' | 'medium' | 'high'
- `size` (string): 'sm' | 'md' | 'lg'

**Usage:**
```svelte
<PriorityBadge priority="medium" size="md" />
```

### Button Components

#### AttachmentButton
Button component for displaying attachment counts with a paperclip icon.

**Props:**
- `count` (number): Number of attachments
- `size` (string): 'sm' | 'md' | 'lg'
- `onClick` (function): Click handler

**Usage:**
```svelte
<AttachmentButton count={3} size="md" onClick={handleAttachmentClick} />
```

### User Components

#### UserAvatar
Displays user profile picture or initials with fallback.

**Props:**
- `user` (object): User object with name and optional avatar
- `size` (string): 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `showTooltip` (boolean): Whether to show tooltip on hover

**Usage:**
```svelte
<UserAvatar 
  user={{ name: 'John Doe', avatar: '/path/to/avatar.jpg' }}
  size="md"
  showTooltip={true}
/>
```

#### UserGroup
Displays multiple user avatars in an overlapping style with overflow handling.

**Props:**
- `users` (array): Array of user objects
- `maxVisible` (number): Maximum number of visible avatars
- `size` (string): 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `showTooltip` (boolean): Whether to show tooltips

**Usage:**
```svelte
<UserGroup 
  users={userArray}
  maxVisible={3}
  size="md"
  showTooltip={true}
/>
```

### Utility Components

#### DateDisplay
Formatted date display component for start and due dates with overdue highlighting.

**Props:**
- `startDate` (string): Start date string
- `dueDate` (string): Due date string
- `showLabels` (boolean): Whether to show "Start" and "Due" labels
- `size` (string): 'sm' | 'md' | 'lg'
- `isOverdue` (boolean): Whether to force overdue styling

**Usage:**
```svelte
<DateDisplay 
  startDate="2025-05-16"
  dueDate="2025-05-26"
  showLabels={true}
  size="md"
/>
```

#### MentionTag
Displays @mentions in text with proper styling and click handling.

**Props:**
- `mention` (string): The mention text (e.g., "@Fred")
- `onClick` (function): Click handler
- `size` (string): 'sm' | 'md' | 'lg'

**Usage:**
```svelte
<MentionTag 
  mention="@Fred"
  onClick={(mention) => console.log('Clicked:', mention)}
  size="md"
/>
```

#### LinkIndicator
Shows when items are linked to other items with a chain icon.

**Props:**
- `isLinked` (boolean): Whether the item is linked
- `linkText` (string): Text to display
- `size` (string): 'sm' | 'md' | 'lg'

**Usage:**
```svelte
<LinkIndicator isLinked={true} linkText="Linked to" size="md" />
```

#### DragHandle
Drag handle component for drag and drop functionality.

**Props:**
- `size` (string): 'sm' | 'md' | 'lg'
- `onClick` (function): Click handler

**Usage:**
```svelte
<DragHandle size="md" onClick={handleDragStart} />
```

### Layout Components

#### TopBar
Header component with title, search, and action buttons. Provides consistent navigation across the application.

**Props:**
- `title` (string): Page title
- `showSearch` (boolean): Whether to show search bar
- `showAddButton` (boolean): Whether to show add button
- `onSearch` (function): Callback when search is performed
- `onAdd` (function): Callback when add button is clicked

**Usage:**
```svelte
<TopBar 
  title="Tasks"
  showSearch={true}
  showAddButton={true}
  onSearch={handleSearch}
  onAdd={handleAddTask}
/>
```

#### FilterTabs
Filter tabs component for task filtering with active state management.

**Props:**
- `activeFilter` (string): Currently active filter
- `filters` (array): Array of filter objects with id and label
- `onFilterChange` (function): Callback when filter changes

**Usage:**
```svelte
<FilterTabs 
  bind:activeFilter
  filters={[
    { id: 'all', label: 'All' },
    { id: 'my-tasks', label: 'My Tasks' },
    { id: 'completed', label: 'Completed' }
  ]}
  onFilterChange={handleFilterChange}
/>
```

#### Sidebar
Navigation sidebar component with menu items and user information.

**Props:**
- `activePage` (string): Currently active page
- `onPageChange` (function): Callback when page changes
- `user` (User): Current user information

**Usage:**
```svelte
<Sidebar 
  activePage="tasks"
  onPageChange={handlePageChange}
  user={currentUser}
/>
```

#### Header
Main header component with branding and user controls.

**Props:**
- `title` (string): Application title
- `user` (User): Current user information
- `onLogout` (function): Callback when user logs out

**Usage:**
```svelte
<Header 
  title="Done."
  user={currentUser}
  onLogout={handleLogout}
/>
```

#### Footer
Footer component with links and copyright information.

**Props:**
- `links` (array): Array of footer links
- `copyright` (string): Copyright text

**Usage:**
```svelte
<Footer 
  links={footerLinks}
  copyright="© 2024 Done. All rights reserved."
/>
```

## Data Types

### Core Task Model
```typescript
interface Task {
  id: string;
  orderId: number; // Auto-generated order ID (1 + count of user's tasks)
  title: string;
  description?: string;
  completed: boolean;
  createdBy: string; // User ID
  assignedTo: string[]; // Array of user IDs
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  startedDate?: Date;
  dateCompleted?: Date; // Date when task was completed
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused';
}
```

### UI Task Interface (extends Task)
```typescript
interface UITask extends Task {
  startDate: string; // Planned start date
  isLinked: boolean;
  attachments: number;
  createdByUser: {
    name: string;
    avatar?: string;
  };
  mentions?: string[];
}
```

### User Object
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
  role: string;
  isAdmin: boolean;
  department: string;
}
```

## Styling

All components use Tailwind CSS classes and follow a consistent design system:
- **Primary color**: Blue (`blue-600`)
- **Success**: Green (`green-600`)
- **Warning**: Yellow (`yellow-600`)
- **Error**: Red (`red-600`)
- **Neutral**: Gray (`gray-600`)
- **Status colors**: Custom colors for different task statuses
- **Priority colors**: Distinct colors for low, medium, and high priorities

## Component Architecture

### Design Principles
- **Consistency**: All components follow the same design patterns
- **Reusability**: Components are designed to be used across different contexts
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Responsiveness**: Mobile-first design with responsive breakpoints
- **Type Safety**: Full TypeScript support with proper interfaces

### State Management
- **Local State**: Component-specific state managed with Svelte's reactive statements
- **Props**: Data passed down from parent components
- **Callbacks**: Event handling through callback functions
- **Stores**: Global state managed through Svelte stores when needed

## Accessibility

Components include comprehensive accessibility features:
- **ARIA Labels**: Proper labeling for screen readers
- **Semantic HTML**: Correct HTML elements for content structure
- **Keyboard Navigation**: Full keyboard accessibility
- **Focus Management**: Proper focus states and focus trapping
- **Color Contrast**: WCAG compliant color combinations

## Browser Support

Components are built for modern browsers with:
- **ES6+ Support**: Modern JavaScript features
- **CSS Grid & Flexbox**: Modern layout techniques
- **CSS Custom Properties**: Dynamic theming support
- **Intersection Observer**: For performance optimizations

## Performance

Components are optimized for performance:
- **Lazy Loading**: Components load only when needed
- **Virtual Scrolling**: For large lists of tasks
- **Debounced Inputs**: For search and filtering
- **Memoization**: Expensive calculations are cached
- **Bundle Splitting**: Code splitting for better loading times 