// Business architecture models for Firestore

export interface Business {
  id: string;
  name: string;
  createdBy: string; // userId of creator
  createdAt: Date;
  primaryOwnerId: string; // userId of immutable Primary Owner
}

export interface TeamPermissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  assign: boolean;
  manageUsers: boolean;
}

export interface BusinessPermissions {
  users: boolean;
  teams: boolean;
  business: boolean;
  permissions: boolean;
  billing: boolean;
}

export interface Ownership {
  isPrimaryOwner: boolean;
  canTransferOwnership: boolean;
}

export type Visibility = "team" | "multi-team" | "business-read" | "business-full";

export interface BusinessUser {
  id: string;
  displayName: string;
  email: string;
  joinedAt: Date;
  teamIds: string[]; // array of team IDs the user belongs to
  teamPermissions: Record<string, TeamPermissions>; // teamId → permissions
  businessPermissions: BusinessPermissions;
  visibility: Visibility;
  visibleTeamIds?: string[]; // required if visibility = "multi-team"
  ownership: Ownership;
}

export interface Team {
  id: string;
  name: string;
  permissions: TeamPermissions; // Default permissions for team members
  members: string[]; // array of userIds
  businessId: string;
  createdAt: Date;
  createdBy: string;
}

export interface BusinessTask {
  id: string;
  title: string;
  description?: string;
  createdBy: string; // userId
  assignedTo: string[]; // array of userIds
  teamId?: string; // optional team association
  visibility: "private" | "team" | "business";
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  startedDate?: Date;
  dateCompleted?: Date;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'cancelled' | 'paused';
  businessId: string;
}

// UI-specific interfaces for components
export interface UIBusinessUser extends BusinessUser {
  avatar?: string;
  role?: string;
  department?: string;
}

export interface UITeam extends Team {
  memberCount: number;
  createdByUser: {
    name: string;
    avatar?: string;
  };
}

export interface UIBusinessTask extends BusinessTask {
  createdByUser: {
    name: string;
    avatar?: string;
  };
  assignedUsers: {
    id: string;
    name: string;
    avatar?: string;
  }[];
  team?: {
    id: string;
    name: string;
  };
}

// API Response types
export interface BusinessApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Permission checking utilities
export interface PermissionCheck {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canAssign: boolean;
  canManageUsers: boolean;
}

export interface BusinessPermissionCheck {
  canManageUsers: boolean;
  canManageTeams: boolean;
  canManageBusiness: boolean;
  canManagePermissions: boolean;
  canManageBilling: boolean;
}
