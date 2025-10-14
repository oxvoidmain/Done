// Business architecture models for Firestore

export interface Business {
  id: string;
  name: string;
  createdBy: string; // userId of creator
  createdAt: Date;
  primaryOwnerId: string; // userId of immutable Primary Owner
}

export interface BusinessPermissions {
  users: boolean;
  teams: boolean;
  business: boolean;
  permissions: boolean;
  billing: boolean;
}

// New permission structure based on the image
export interface PermissionArea {
  area: string;
  create: boolean;
  view: boolean;
  edit: boolean;
  delete: boolean;
}

export interface UserAccessPermissions {
  goals: PermissionArea;
  decisions: PermissionArea;
  projects: {
    all: PermissionArea;
    own: PermissionArea;
    others: PermissionArea;
  };
  tasks: {
    all: PermissionArea;
    own: PermissionArea;
    others: PermissionArea;
  };
  firmSettings: PermissionArea;
  users: PermissionArea;
  permissions: PermissionArea;
  billing: PermissionArea;
}

export interface Ownership {
  isPrimaryOwner: boolean;
  canTransferOwnership: boolean;
}

export type Visibility = "team" | "multi-team" | "business-read" | "business-full";

export type BusinessPermissionTemplate = "owner" | "admin" | "member" | "custom";

export interface ProjectAssignment {
  id: string;
  name: string;
  enabled: boolean;
}

export interface DecisionLogPermissions {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface BusinessUser {
  id: string;
  displayName: string;
  email: string;
  joinedAt: Date;
  businessPermissions: BusinessPermissions;
  userAccessPermissions?: UserAccessPermissions; // New permission structure
  visibility: Visibility;
  ownership: Ownership;
  permissionTemplate?: BusinessPermissionTemplate;
  permissionTemplateId?: string; // Reference to the template ID
  projectAssignments?: ProjectAssignment[];
  decisionLogPermissions?: DecisionLogPermissions;
}

export interface BusinessTask {
  id: string;
  title: string;
  description?: string;
  createdBy: string; // userId
  assignedTo: string[]; // array of userIds
  visibility: "private" | "business";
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
}

// API Response types
export interface BusinessApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Permission checking utilities
export interface BusinessPermissionCheck {
  canManageUsers: boolean;
  canManageBusiness: boolean;
  canManagePermissions: boolean;
  canManageBilling: boolean;
}

// Billing-related interfaces
export type PlanType = 'Free' | 'Pro' | 'Enterprise';

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'paypal';
  last4?: string; // Last 4 digits of card/account
  brand?: string; // Visa, Mastercard, etc.
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  createdAt: Date;
}

export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  invoiceDate: Date;
  dueDate: Date;
  paidAt?: Date;
  description: string;
  lineItems: InvoiceLineItem[];
  customerEmail: string;
  downloadUrl?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface BusinessBilling {
  id: string;
  businessId: string;
  planType: PlanType;
  paymentMethod?: PaymentMethod;
  invoices: Invoice[];
  subscriptionStatus: 'active' | 'inactive' | 'past_due' | 'canceled';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}