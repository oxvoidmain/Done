import type { 
  BusinessUser, 
  BusinessTask, 
  UIBusinessUser, 
  UIBusinessTask,
  BusinessPermissions,
  Visibility,
  PermissionTemplate,
  ProjectAssignment,
  DecisionLogPermissions,
  UserAccessPermissions
} from '$lib/shared/models/business';
import { BusinessService } from './businessService';
import { PermissionService } from './permissionService';

export class BusinessUtils {
  /**
   * Convert BusinessUser to UIBusinessUser with additional UI data
   */
  static async toUIBusinessUser(businessUser: BusinessUser): Promise<UIBusinessUser> {
    // In a real implementation, you might fetch additional user data from Firebase Auth
    // For now, we'll use the data we have
    return {
      ...businessUser,
      avatar: undefined, // Would be fetched from user profile
      role: businessUser.ownership.isPrimaryOwner ? 'Primary Owner' : 'Member',
      department: 'General' // Would be determined by team memberships
    };
  }

  /**
   * Convert BusinessTask to UIBusinessTask with additional UI data
   */
  static async toUIBusinessTask(task: BusinessTask): Promise<UIBusinessTask> {
    const createdByUser = await this.getUserDisplayInfo(task.createdBy);
    const assignedUsers = await Promise.all(
      task.assignedTo.map(userId => this.getUserDisplayInfo(userId))
    );

    return {
      ...task,
      createdByUser,
      assignedUsers
    };
  }

  /**
   * Get user display information (name and avatar)
   */
  private static async getUserDisplayInfo(userId: string): Promise<{ id: string; name: string; avatar?: string }> {
    // In a real implementation, you would fetch this from Firebase Auth or user profile
    // For now, return placeholder data
    return {
      id: userId,
      name: `User ${userId}`,
      avatar: undefined
    };
  }

  /**
   * Add user to business with default permissions
   */
  static async addUserToBusinessWithDefaults(
    businessId: string,
    userId: string,
    displayName: string,
    email: string,
    isPrimaryOwner: boolean = false
  ) {
    const businessPermissions: BusinessPermissions = isPrimaryOwner 
      ? {
          users: true,
          teams: false,
          business: true,
          permissions: true,
          billing: true
        }
      : {
          users: false,
          teams: false,
          business: false,
          permissions: false,
          billing: false
        };

    const ownership = {
      isPrimaryOwner,
      canTransferOwnership: isPrimaryOwner
    };

    const visibility: Visibility = isPrimaryOwner ? 'business-full' : 'team';

    return await BusinessService.addUserToBusiness(businessId, {
      id: userId,
      displayName,
      email,
      businessPermissions,
      visibility,
      ownership,
      permissionTemplate: isPrimaryOwner ? 'owner' : 'member',
      projectAssignments: [],
      decisionLogPermissions: BusinessService.createDefaultDecisionLogPermissions()
    });
  }

  /**
   * Add user to business with custom configuration
   */
  static async addUserToBusinessWithConfig(
    businessId: string,
    userId: string,
    displayName: string,
    email: string,
    config: {
      permissionTemplate?: PermissionTemplate;
      visibility?: Visibility;
      businessPermissions?: BusinessPermissions;
      userAccessPermissions?: UserAccessPermissions;
      projectAssignments?: ProjectAssignment[];
      decisionLogPermissions?: DecisionLogPermissions;
      isPrimaryOwner?: boolean;
    }
  ) {
    const isPrimaryOwner = config.isPrimaryOwner || false;
    
    // If template is provided, use it to set permissions
    let businessPermissions: BusinessPermissions;
    let permissionTemplate: PermissionTemplate;
    
    if (config.permissionTemplate) {
      permissionTemplate = config.permissionTemplate;
      businessPermissions = BusinessService.getPermissionsFromTemplate(config.permissionTemplate);
      
      // If custom permissions are also provided, merge them
      if (config.businessPermissions) {
        businessPermissions = {
          ...businessPermissions,
          ...config.businessPermissions
        };
        permissionTemplate = 'custom';
      }
    } else if (config.businessPermissions) {
      businessPermissions = config.businessPermissions;
      permissionTemplate = 'custom';
    } else {
      businessPermissions = BusinessService.createDefaultBusinessPermissions();
      permissionTemplate = 'member';
    }

    const ownership = {
      isPrimaryOwner,
      canTransferOwnership: isPrimaryOwner
    };

    const visibility: Visibility = config.visibility || 'team';
    const projectAssignments = config.projectAssignments || [];
    const decisionLogPermissions = config.decisionLogPermissions || 
      BusinessService.createDefaultDecisionLogPermissions();
    const userAccessPermissions = config.userAccessPermissions;

    return await BusinessService.addUserToBusiness(businessId, {
      id: userId,
      displayName,
      email,
      businessPermissions,
      userAccessPermissions,
      visibility,
      ownership,
      permissionTemplate,
      projectAssignments,
      decisionLogPermissions
    });
  }

  /**
   * Update user's business permissions
   */
  static async updateUserBusinessPermissions(
    businessId: string,
    userId: string,
    permissions: Partial<BusinessPermissions>
  ) {
    const userResult = await BusinessService.getBusinessUser(businessId, userId);
    if (!userResult.success || !userResult.data) {
      return { success: false, error: 'User not found' };
    }

    const user = userResult.data;
    const updatedBusinessPermissions = {
      ...user.businessPermissions,
      ...permissions
    };

    return await BusinessService.updateBusinessUser(businessId, userId, {
      businessPermissions: updatedBusinessPermissions
    });
  }

  /**
   * Get filtered tasks based on user permissions
   */
  static async getFilteredTasks(
    businessId: string,
    userId: string
  ): Promise<BusinessTask[]> {
    const tasksResult = await BusinessService.getBusinessTasks(businessId);
    if (!tasksResult.success || !tasksResult.data) {
      return [];
    }

    const filteredTasks: BusinessTask[] = [];
    for (const task of tasksResult.data) {
      const canView = await PermissionService.canViewTask(businessId, userId, task);
      if (canView) {
        filteredTasks.push(task);
      }
    }

    return filteredTasks;
  }
}
