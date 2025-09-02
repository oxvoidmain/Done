# Component Library

This directory contains all reusable components for the Done. application. All components are built with Svelte and styled with Tailwind CSS.

## Component Categories

### Task Components

#### TaskCard
A comprehensive task display component that shows all task information including title, description, metadata, status, and user information.

**Props:**
- `task` (object): Task data object
- `isSelected` (boolean): Whether the task is selected
- `onSelect` (function): Callback when task is selected
- `onEdit` (function): Callback when task is edited

**Usage:**
```svelte
<TaskCard 
  task={taskData}
  isSelected={false}
  onSelect={(taskId) => console.log('Selected:', taskId)}
  onEdit={(taskId) => console.log('Edit:', taskId)}
/>
```

#### TaskList
Container component for displaying multiple TaskCard components with proper spacing and empty state handling.

**Props:**
- `tasks` (array): Array of task objects
- `selectedTasks` (array): Array of selected task IDs
- `onTaskSelect` (function): Callback when tasks are selected
- `onTaskEdit` (function): Callback when tasks are edited
- `onTaskDelete` (function): Callback when tasks are deleted

**Usage:**
```svelte
<TaskList 
  tasks={tasks}
  selectedTasks={selectedTaskIds}
  onTaskSelect={handleTaskSelect}
  onTaskEdit={handleTaskEdit}
/>
```

### Badge Components

#### StatusBadge
Displays task status with appropriate colors and optional status dot.

**Props:**
- `status` (string): 'not-started' | 'in-progress' | 'completed' | 'overdue'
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
Header component with title, search, and action buttons.

**Props:**
- `title` (string): Page title
- `showSearch` (boolean): Whether to show search bar
- `showAddButton` (boolean): Whether to show add button

**Usage:**
```svelte
<TopBar 
  title="Tasks"
  showSearch={true}
  showAddButton={true}
/>
```

#### FilterTabs
Filter tabs component for task filtering.

**Props:**
- `activeFilter` (string): Currently active filter
- `filters` (array): Array of filter objects

**Usage:**
```svelte
<FilterTabs 
  bind:activeFilter
  filters={[
    { id: 'all', label: 'All' },
    { id: 'my-tasks', label: 'My Tasks' }
  ]}
/>
```

## Data Types

### Core Task Model
```typescript
interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdBy: string; // User ID
  assignedTo: string[]; // Array of user IDs
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  startedDate?: Date;
  priority: 'low' | 'medium' | 'high';
}
```

### UI Task Interface (extends Task)
```typescript
interface UITask extends Task {
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue';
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
  name: string;
  avatar?: string;
  email?: string;
}
```

## Styling

All components use Tailwind CSS classes and follow a consistent design system:
- Primary color: Blue (`blue-600`)
- Success: Green (`green-600`)
- Warning: Yellow (`yellow-600`)
- Error: Red (`red-600`)
- Neutral: Gray (`gray-600`)

## Accessibility

Components include proper ARIA labels and semantic HTML where appropriate. Interactive elements are keyboard accessible and include proper focus states.

## Browser Support

Components are built for modern browsers with ES6+ support. They use CSS Grid and Flexbox for layout. 