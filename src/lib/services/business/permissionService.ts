import type { 
  BusinessUser, 
  Team, 
  BusinessTask, 
  TeamPermissions, 
  BusinessPermissions, 
  Visibility,
  PermissionCheck,
  BusinessPermissionCheck
} from '$lib/shared/models/business';
import { BusinessService } from './businessService';

export class PermissionService {
  /**
   * Check if a user can perform an action on a team
   */
  static async checkTeamPermission(
    businessId: string, 
    userId: string, 
    teamId: string, 
    action: keyof TeamPermissions
  ): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      const user = userResult.data;
      const teamPermissions = user.teamPermissions[teamId];
      
      if (!teamPermissions) {
        return false;
      }

      return teamPermissions[action] || false;
    } catch (error) {
      console.error('Error checking team permission:', error);
      return false;
    }
  }

  /**
   * Check if a user can perform a business-level action
   */
  static async checkBusinessPermission(
    businessId: string, 
    userId: string, 
    action: keyof BusinessPermissions
  ): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      const user = userResult.data;
      return user.businessPermissions[action] || false;
    } catch (error) {
      console.error('Error checking business permission:', error);
      return false;
    }
  }

  /**
   * Check if a user can view a task based on visibility rules
   */
  static async canViewTask(
    businessId: string, 
    userId: string, 
    task: BusinessTask
  ): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      const user = userResult.data;

      // Task creator can always view their own tasks
      if (task.createdBy === userId) {
        return true;
      }

      // Assigned users can always view tasks assigned to them
      if (task.assignedTo.includes(userId)) {
        return true;
      }

      // Check visibility rules
      switch (task.visibility) {
        case 'private':
          return false; // Only creator and assigned users can see private tasks
          
        case 'team':
          if (!task.teamId) return false;
          return user.teamIds.includes(task.teamId);
          
        case 'business':
          // Check user's visibility level
          switch (user.visibility) {
            case 'business-read':
            case 'business-full':
              return true;
            case 'multi-team':
              if (task.teamId && user.visibleTeamIds?.includes(task.teamId)) {
                return true;
              }
              return false;
            case 'team':
              if (task.teamId && user.teamIds.includes(task.teamId)) {
                return true;
              }
              return false;
            default:
              return false;
          }
          
        default:
          return false;
      }
    } catch (error) {
      console.error('Error checking task visibility:', error);
      return false;
    }
  }

  /**
   * Get all teams a user can see based on their visibility settings
   */
  static async getVisibleTeams(businessId: string, userId: string): Promise<string[]> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return [];
      }

      const user = userResult.data;

      switch (user.visibility) {
        case 'business-full':
        case 'business-read':
          // Can see all teams in the business
          const teamsResult = await BusinessService.getBusinessTeams(businessId);
          if (teamsResult.success && teamsResult.data) {
            return teamsResult.data.map(team => team.id);
          }
          return [];

        case 'multi-team':
          // Can see specified teams plus their own teams
          const visibleTeams = new Set(user.visibleTeamIds || []);
          user.teamIds.forEach(teamId => visibleTeams.add(teamId));
          return Array.from(visibleTeams);

        case 'team':
          // Can only see their own teams
          return user.teamIds;

        default:
          return [];
      }
    } catch (error) {
      console.error('Error getting visible teams:', error);
      return [];
    }
  }

  /**
   * Get all users a user can see based on their permissions
   */
  static async getVisibleUsers(businessId: string, userId: string): Promise<string[]> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return [];
      }

      const user = userResult.data;

      // If user can manage users, they can see all users
      if (user.businessPermissions.users) {
        const usersResult = await BusinessService.getBusinessUsers(businessId);
        if (usersResult.success && usersResult.data) {
          return usersResult.data.map(u => u.id);
        }
      }

      // Otherwise, can only see users in their teams
      const visibleTeams = await this.getVisibleTeams(businessId, userId);
      const allUsersResult = await BusinessService.getBusinessUsers(businessId);
      
      if (!allUsersResult.success || !allUsersResult.data) {
        return [];
      }

      const visibleUsers = new Set<string>();
      allUsersResult.data.forEach(u => {
        // Check if user shares any teams with the current user
        const hasSharedTeam = u.teamIds.some(teamId => visibleTeams.includes(teamId));
        if (hasSharedTeam) {
          visibleUsers.add(u.id);
        }
      });

      return Array.from(visibleUsers);
    } catch (error) {
      console.error('Error getting visible users:', error);
      return [];
    }
  }

  /**
   * Get comprehensive permission check for a user in a team
   */
  static async getTeamPermissions(
    businessId: string, 
    userId: string, 
    teamId: string
  ): Promise<PermissionCheck> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return {
          canView: false,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canAssign: false,
          canManageUsers: false
        };
      }

      const user = userResult.data;
      const teamPermissions = user.teamPermissions[teamId] || {
        view: false,
        create: false,
        edit: false,
        delete: false,
        assign: false,
        manageUsers: false
      };

      return {
        canView: teamPermissions.view,
        canCreate: teamPermissions.create,
        canEdit: teamPermissions.edit,
        canDelete: teamPermissions.delete,
        canAssign: teamPermissions.assign,
        canManageUsers: teamPermissions.manageUsers
      };
    } catch (error) {
      console.error('Error getting team permissions:', error);
      return {
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false,
        canAssign: false,
        canManageUsers: false
      };
    }
  }

  /**
   * Get comprehensive business permission check for a user
   */
  static async getBusinessPermissions(
    businessId: string, 
    userId: string
  ): Promise<BusinessPermissionCheck> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return {
          canManageUsers: false,
          canManageTeams: false,
          canManageBusiness: false,
          canManagePermissions: false,
          canManageBilling: false
        };
      }

      const user = userResult.data;
      const businessPermissions = user.businessPermissions;

      return {
        canManageUsers: businessPermissions.users,
        canManageTeams: businessPermissions.teams,
        canManageBusiness: businessPermissions.business,
        canManagePermissions: businessPermissions.permissions,
        canManageBilling: businessPermissions.billing
      };
    } catch (error) {
      console.error('Error getting business permissions:', error);
      return {
        canManageUsers: false,
        canManageTeams: false,
        canManageBusiness: false,
        canManagePermissions: false,
        canManageBilling: false
      };
    }
  }

  /**
   * Check if user is primary owner
   */
  static async isPrimaryOwner(businessId: string, userId: string): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      return userResult.data.ownership.isPrimaryOwner;
    } catch (error) {
      console.error('Error checking primary ownership:', error);
      return false;
    }
  }

  /**
   * Check if user can transfer ownership
   */
  static async canTransferOwnership(businessId: string, userId: string): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      return userResult.data.ownership.canTransferOwnership;
    } catch (error) {
      console.error('Error checking ownership transfer permission:', error);
      return false;
    }
  }

  /**
   * Check if user can modify another user's visibility
   */
  static async canModifyUserVisibility(
    businessId: string, 
    currentUserId: string, 
    targetUserId: string
  ): Promise<boolean> {
    try {
      // Users can't modify their own visibility (except through specific admin flows)
      if (currentUserId === targetUserId) {
        return false;
      }

      const currentUserResult = await BusinessService.getBusinessUser(businessId, currentUserId);
      if (!currentUserResult.success || !currentUserResult.data) {
        return false;
      }

      const currentUser = currentUserResult.data;

      // Primary owners can modify anyone's visibility
      if (currentUser.ownership.isPrimaryOwner) {
        return true;
      }

      // Users with business permissions can modify visibility
      if (currentUser.businessPermissions.users && currentUser.businessPermissions.permissions) {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking visibility modification permission:', error);
      return false;
    }
  }

  /**
   * Check if user can see specific teams based on their visibility level
   */
  static async canUserSeeTeam(
    businessId: string,
    userId: string,
    teamId: string
  ): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      const user = userResult.data;

      switch (user.visibility) {
        case 'business-full':
        case 'business-read':
          // Can see all teams
          return true;

        case 'multi-team':
          // Can see specified teams plus their own teams
          const canSeeTeam = user.visibleTeamIds?.includes(teamId) || user.teamIds.includes(teamId);
          return canSeeTeam;

        case 'team':
          // Can only see their own teams
          return user.teamIds.includes(teamId);

        default:
          return false;
      }
    } catch (error) {
      console.error('Error checking team visibility:', error);
      return false;
    }
  }

  /**
   * Check if user can modify team memberships based on their visibility level
   */
  static async canModifyTeamMembership(
    businessId: string,
    userId: string,
    teamId: string
  ): Promise<boolean> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return false;
      }

      const user = userResult.data;

      // Primary owners can modify any team
      if (user.ownership.isPrimaryOwner) {
        return true;
      }

      // Users with business permissions can modify teams
      if (user.businessPermissions.teams) {
        return true;
      }

      // Team members with manageUsers permission can modify their own teams
      const teamPermissions = user.teamPermissions[teamId];
      if (teamPermissions && teamPermissions.manageUsers) {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking team membership modification permission:', error);
      return false;
    }
  }

  /**
   * Get user's effective visibility scope
   */
  static async getUserVisibilityScope(businessId: string, userId: string): Promise<{
    type: Visibility;
    accessibleTeamIds: string[];
    canManageUsers: boolean;
    canManageTeams: boolean;
    canManageBusiness: boolean;
  }> {
    try {
      const userResult = await BusinessService.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return {
          type: 'team',
          accessibleTeamIds: [],
          canManageUsers: false,
          canManageTeams: false,
          canManageBusiness: false
        };
      }

      const user = userResult.data;
      let accessibleTeamIds: string[] = [];

      switch (user.visibility) {
        case 'business-full':
        case 'business-read':
          // Get all teams in the business
          const allTeamsResult = await BusinessService.getBusinessTeams(businessId);
          if (allTeamsResult.success && allTeamsResult.data) {
            accessibleTeamIds = allTeamsResult.data.map(team => team.id);
          }
          break;

        case 'multi-team':
          // Combine visible teams with user's own teams
          const visibleTeams = new Set(user.visibleTeamIds || []);
          user.teamIds.forEach(teamId => visibleTeams.add(teamId));
          accessibleTeamIds = Array.from(visibleTeams);
          break;

        case 'team':
          // Only their own teams
          accessibleTeamIds = user.teamIds;
          break;

        default:
          accessibleTeamIds = [];
      }

      return {
        type: user.visibility,
        accessibleTeamIds,
        canManageUsers: user.businessPermissions.users,
        canManageTeams: user.businessPermissions.teams,
        canManageBusiness: user.businessPermissions.business
      };
    } catch (error) {
      console.error('Error getting user visibility scope:', error);
      return {
        type: 'team',
        accessibleTeamIds: [],
        canManageUsers: false,
        canManageTeams: false,
        canManageBusiness: false
      };
    }
  }
}
