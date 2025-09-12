# Done. - Task Management Application

A modern task management application built with SvelteKit, TypeScript, and Firebase. This application provides a comprehensive solution for managing tasks, goals, and team collaboration with a clean, intuitive interface.

## Features

- **Task Management**: Create, edit, delete, and track tasks with priority levels and due dates
- **User Management**: Multi-user support with role-based access control
- **Goal Tracking**: Set and monitor progress towards goals
- **Real-time Updates**: Firebase integration for live data synchronization
- **Responsive Design**: Modern UI built with Tailwind CSS
- **Component Library**: Reusable Svelte components for consistent design
- **Type Safety**: Full TypeScript support throughout the application

## Project Structure

```
src/
├── lib/
│   ├── core/                 # Core services (Firebase, Stripe)
│   ├── data/                 # Data layer and mock data
│   ├── services/             # Business logic services
│   ├── shared/               # Shared components and utilities
│   │   ├── components/       # Reusable UI components
│   │   ├── constants/        # Application constants
│   │   ├── layout/           # Layout components
│   │   └── models/           # TypeScript interfaces
│   └── stores/               # Svelte stores for state management
├── routes/                   # SvelteKit pages and layouts
│   ├── tasks/               # Task management pages
│   ├── goals/               # Goal tracking pages
│   ├── components/          # Component showcase
│   └── ...                  # Other feature pages
└── assets/                  # Static assets
```

## Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- Yarn package manager
- Firebase project (for backend services)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   yarn install
   ```

3. Set up environment variables:
   ```bash
   cp env.example .env
   ```
   Update `.env` with your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

### Development

```bash
# Start development server
yarn dev

# Build for production
yarn build

# Preview production build
yarn preview

# Type checking
yarn check

# Watch mode for type checking
yarn check:watch
```

## Key Technologies

- **SvelteKit**: Full-stack framework for building web applications
- **TypeScript**: Type-safe JavaScript development
- **Firebase**: Backend-as-a-Service for authentication and data storage
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Vite**: Fast build tool and development server

## Pages and Features

- **Dashboard** (`/`): Overview of recent tasks and upcoming goals
- **Tasks** (`/tasks`): Complete task management with CRUD operations
- **Goals** (`/goals`): Goal setting and progress tracking
- **Components** (`/components`): Showcase of reusable UI components
- **Projects** (`/projects`): Project management (coming soon)
- **Decisions** (`/decisions`): Decision tracking (coming soon)
- **SOP Vault** (`/sop-vault`): Standard Operating Procedures (coming soon)
- **Ad-hoc** (`/ad-hoc`): Ad-hoc task management (coming soon)
- **Constraint Buster** (`/constraint-buster`): Constraint identification (coming soon)
- **Vendor Loop** (`/vendor-loop`): Vendor management (coming soon)

## Component Library

The application includes a comprehensive component library with:

- **Task Components**: TaskCard, TaskList, TaskDrawer
- **Badge Components**: StatusBadge, PriorityBadge
- **Button Components**: Button, AttachmentButton
- **User Components**: UserAvatar, UserGroup
- **Utility Components**: DateDisplay, MentionTag, LinkIndicator, DragHandle
- **Layout Components**: TopBar, FilterTabs, Sidebar, Header, Footer

## Data Models

The application uses well-defined TypeScript interfaces:

- **Task**: Core task model with status, priority, and user assignments
- **User**: User model with roles and department information
- **Goal**: Goal model with progress tracking
- **UITask**: Extended task model for UI components

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode).

## Development Notes

### Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Set up Authentication (optional, for user management)
4. Configure security rules for your collections
5. Add your Firebase configuration to the `.env` file

### Component Development

- All components are located in `src/lib/shared/components/`
- Components follow a consistent naming convention and structure
- Each component includes proper TypeScript interfaces
- Components are designed to be reusable across the application

### State Management

- User state is managed through Svelte stores (`src/lib/stores/`)
- Firebase data is fetched through service classes (`src/lib/services/`)
- Component state is managed locally with Svelte's reactive statements

### Styling

- Tailwind CSS is used for all styling
- Custom CSS classes are defined in `src/app.css`
- Components use consistent color schemes and spacing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
