// Template models for permission and configuration templates

import type { 
  BusinessPermissions, 
  Visibility, 
  DecisionLogPermissions,
  ProjectAssignment,
  BusinessApiResponse 
} from './business';

export interface PermissionTemplate {
  id: string;
  name: string;
  description?: string;
  businessId: string;
  createdBy: string; // userId of creator
  createdAt: Date;
  updatedAt: Date;
  isDefault: boolean; // Whether this is a default system template
  isActive: boolean; // Whether this template is active and can be used
  
  // Template configuration
  visibility: Visibility;
  businessPermissions: BusinessPermissions;
  decisionLogPermissions: DecisionLogPermissions;
  projectAssignments?: ProjectAssignment[];
  
  // Usage tracking
  usageCount: number; // How many times this template has been used
  lastUsedAt?: Date;
}

// Template creation data (without auto-generated fields)
export interface CreateTemplateData {
  name: string;
  description?: string;
  visibility: Visibility;
  businessPermissions: BusinessPermissions;
  decisionLogPermissions: DecisionLogPermissions;
  projectAssignments?: ProjectAssignment[];
}

// Template update data (partial updates allowed)
export interface UpdateTemplateData {
  name?: string;
  description?: string;
  visibility?: Visibility;
  businessPermissions?: Partial<BusinessPermissions>;
  decisionLogPermissions?: Partial<DecisionLogPermissions>;
  projectAssignments?: ProjectAssignment[];
  isActive?: boolean;
}

// Predefined system templates
export interface SystemTemplate {
  id: string;
  name: string;
  description: string;
  type: 'owner' | 'admin' | 'member' | 'viewer';
  visibility: Visibility;
  businessPermissions: BusinessPermissions;
  decisionLogPermissions: DecisionLogPermissions;
}

// Template usage statistics
export interface TemplateUsageStats {
  templateId: string;
  totalUses: number;
  uniqueUsers: number;
  lastUsedAt?: Date;
  mostUsedBy: {
    userId: string;
    userName: string;
    usageCount: number;
  }[];
}

// Template validation result
export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// API Response types for templates
export interface TemplateApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Template search and filter options
export interface TemplateSearchOptions {
  businessId?: string;
  isActive?: boolean;
  isDefault?: boolean;
  createdBy?: string;
  searchTerm?: string;
  limit?: number;
  offset?: number;
}

// Template comparison result
export interface TemplateComparisonResult {
  template1: PermissionTemplate;
  template2: PermissionTemplate;
  differences: {
    field: string;
    value1: any;
    value2: any;
  }[];
  similarity: number; // 0-1 score
}

// Export default system templates
export const DEFAULT_SYSTEM_TEMPLATES: SystemTemplate[] = [
  {
    id: 'owner',
    name: 'Owner Template',
    description: 'Full access to all business features and settings',
    type: 'owner',
    visibility: 'business-full',
    businessPermissions: {
      users: true,
      teams: true,
      business: true,
      permissions: true,
      billing: true
    },
    decisionLogPermissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: true
    }
  },
  {
    id: 'admin',
    name: 'Admin Template',
    description: 'Administrative access with most business permissions',
    type: 'admin',
    visibility: 'business-full',
    businessPermissions: {
      users: true,
      teams: true,
      business: false, // Cannot modify business settings
      permissions: true,
      billing: false // Cannot manage billing
    },
    decisionLogPermissions: {
      canView: true,
      canCreate: true,
      canEdit: true,
      canDelete: false // Cannot delete decisions
    }
  },
  {
    id: 'member',
    name: 'Member Template',
    description: 'Standard member access with limited permissions',
    type: 'member',
    visibility: 'team',
    businessPermissions: {
      users: false,
      teams: false,
      business: false,
      permissions: false,
      billing: false
    },
    decisionLogPermissions: {
      canView: true,
      canCreate: true,
      canEdit: false,
      canDelete: false
    }
  },
  {
    id: 'viewer',
    name: 'Viewer Template',
    description: 'Read-only access to view content and projects',
    type: 'viewer',
    visibility: 'business-read',
    businessPermissions: {
      users: false,
      teams: false,
      business: false,
      permissions: false,
      billing: false
    },
    decisionLogPermissions: {
      canView: true,
      canCreate: false,
      canEdit: false,
      canDelete: false
    }
  }
];
