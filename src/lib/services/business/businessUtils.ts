import type { 
  BusinessUser, 
  Team, 
  BusinessTask, 
  UIBusinessUser, 
  UITeam, 
  UIBusinessTask,
  TeamPermissions,
  BusinessPermissions,
  Visibility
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
   * Convert Team to UITeam with additional UI data
   */
  static async toUITeam(team: Team): Promise<UITeam> {
    const createdByUser = await this.getUserDisplayInfo(team.createdBy);
    
    return {
      ...team,
      memberCount: team.members.length,
      createdByUser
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

    let team = undefined;
    if (task.teamId) {
      const teamResult = await BusinessService.getTeam(task.businessId, task.teamId);
      if (teamResult.success && teamResult.data) {
        team = {
          id: teamResult.data.id,
          name: teamResult.data.name
        };
      }
    }

    return {
      ...task,
      createdByUser,
      assignedUsers,
      team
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
   * Create a new team with default permissions
   */
  static async createTeamWithDefaults(
    businessId: string, 
    name: string, 
    createdBy: string, 
    initialMembers: string[] = []
  ) {
    const defaultPermissions: TeamPermissions = {
      view: true,
      create: false,
      edit: false,
      delete: false,
      assign: false,
      manageUsers: false
    };

    return await BusinessService.createTeam(businessId, {
      name,
      permissions: defaultPermissions,
      members: initialMembers,
      createdBy
    });
  }

  /**
   * Add user to business with default permissions
   */
  static async addUserToBusinessWithDefaults(
    businessId: string,
    userId: string,
    displayName: string,
    email: string,
    teamIds: string[] = [],
    isPrimaryOwner: boolean = false
  ) {
    const defaultTeamPermissions: Record<string, TeamPermissions> = {};
    teamIds.forEach(teamId => {
      defaultTeamPermissions[teamId] = {
        view: true,
        create: false,
        edit: false,
        delete: false,
        assign: false,
        manageUsers: false
      };
    });

    const businessPermissions: BusinessPermissions = isPrimaryOwner 
      ? {
          users: true,
          teams: true,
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
      teamIds,
      teamPermissions: defaultTeamPermissions,
      businessPermissions,
      visibility,
      ownership
    });
  }

  /**
   * Update user's team permissions
   */
  static async updateUserTeamPermissions(
    businessId: string,
    userId: string,
    teamId: string,
    permissions: Partial<TeamPermissions>
  ) {
    const userResult = await BusinessService.getBusinessUser(businessId, userId);
    if (!userResult.success || !userResult.data) {
      return { success: false, error: 'User not found' };
    }

    const user = userResult.data;
    const updatedTeamPermissions = {
      ...user.teamPermissions,
      [teamId]: {
        ...user.teamPermissions[teamId],
        ...permissions
      }
    };

    return await BusinessService.updateBusinessUser(businessId, userId, {
      teamPermissions: updatedTeamPermissions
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
   * Update user's visibility settings
   */
  static async updateUserVisibility(
    businessId: string,
    userId: string,
    visibility: Visibility,
    visibleTeamIds?: string[]
  ) {
    const updates: Partial<BusinessUser> = { visibility };
    
    if (visibility === 'multi-team' && visibleTeamIds) {
      updates.visibleTeamIds = visibleTeamIds;
    } else if (visibility !== 'multi-team') {
      updates.visibleTeamIds = undefined;
    }

    return await BusinessService.updateBusinessUser(businessId, userId, updates);
  }

  /**
   * Add user to team
   */
  static async addUserToTeam(
    businessId: string,
    teamId: string,
    userId: string,
    permissions?: TeamPermissions
  ) {
    // Update team members
    const teamResult = await BusinessService.getTeam(businessId, teamId);
    if (!teamResult.success || !teamResult.data) {
      return { success: false, error: 'Team not found' };
    }

    const team = teamResult.data;
    if (!team.members.includes(userId)) {
      const updatedMembers = [...team.members, userId];
      await BusinessService.updateTeam(businessId, teamId, { members: updatedMembers });
    }

    // Update user's team permissions
    const userResult = await BusinessService.getBusinessUser(businessId, userId);
    if (!userResult.success || !userResult.data) {
      return { success: false, error: 'User not found' };
    }

    const user = userResult.data;
    const defaultPermissions = permissions || {
      view: true,
      create: false,
      edit: false,
      delete: false,
      assign: false,
      manageUsers: false
    };

    const updatedTeamPermissions = {
      ...user.teamPermissions,
      [teamId]: defaultPermissions
    };

    const updatedTeamIds = user.teamIds.includes(teamId) 
      ? user.teamIds 
      : [...user.teamIds, teamId];

    return await BusinessService.updateBusinessUser(businessId, userId, {
      teamIds: updatedTeamIds,
      teamPermissions: updatedTeamPermissions
    });
  }

  /**
   * Remove user from team
   */
  static async removeUserFromTeam(
    businessId: string,
    teamId: string,
    userId: string
  ) {
    // Update team members
    const teamResult = await BusinessService.getTeam(businessId, teamId);
    if (!teamResult.success || !teamResult.data) {
      return { success: false, error: 'Team not found' };
    }

    const team = teamResult.data;
    const updatedMembers = team.members.filter(id => id !== userId);
    await BusinessService.updateTeam(businessId, teamId, { members: updatedMembers });

    // Update user's team data
    const userResult = await BusinessService.getBusinessUser(businessId, userId);
    if (!userResult.success || !userResult.data) {
      return { success: false, error: 'User not found' };
    }

    const user = userResult.data;
    const updatedTeamIds = user.teamIds.filter(id => id !== teamId);
    const updatedTeamPermissions = { ...user.teamPermissions };
    delete updatedTeamPermissions[teamId];

    return await BusinessService.updateBusinessUser(businessId, userId, {
      teamIds: updatedTeamIds,
      teamPermissions: updatedTeamPermissions
    });
  }

  /**
   * Get filtered tasks based on user permissions
   */
  static async getFilteredTasks(
    businessId: string,
    userId: string,
    teamId?: string
  ): Promise<BusinessTask[]> {
    const tasksResult = await BusinessService.getBusinessTasks(businessId, teamId);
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
