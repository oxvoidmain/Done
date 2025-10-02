import { describe, it, expect, beforeEach } from 'vitest';
import { BusinessUtils } from '../businessUtils';
import { PermissionService } from '../permissionService';
import { BusinessService } from '../businessService';
import type { Visibility, BusinessUser, Team } from '$lib/shared/models/business';

// Mock the BusinessService for testing
jest.mock('../businessService');

describe('User Visibility System', () => {
  const mockBusinessId = 'test-business-id';
  const mockUserId = 'test-user-id';
  const mockTeamId1 = 'team-1';
  const mockTeamId2 = 'team-2';

  const mockUser: BusinessUser = {
    id: mockUserId,
    displayName: 'Test User',
    email: 'test@example.com',
    joinedAt: new Date(),
    teamIds: [mockTeamId1],
    teamPermissions: {
      [mockTeamId1]: {
        view: true,
        create: false,
        edit: false,
        delete: false,
        assign: false,
        manageUsers: false
      }
    },
    businessPermissions: {
      users: false,
      teams: false,
      business: false,
      permissions: false,
      billing: false
    },
    visibility: 'team',
    ownership: {
      isPrimaryOwner: false,
      canTransferOwnership: false
    }
  };

  const mockTeams: Team[] = [
    {
      id: mockTeamId1,
      name: 'Team 1',
      permissions: {
        view: true,
        create: false,
        edit: false,
        delete: false,
        assign: false,
        manageUsers: false
      },
      members: [mockUserId],
      businessId: mockBusinessId,
      createdAt: new Date(),
      createdBy: mockUserId
    },
    {
      id: mockTeamId2,
      name: 'Team 2',
      permissions: {
        view: true,
        create: false,
        edit: false,
        delete: false,
        assign: false,
        manageUsers: false
      },
      members: [],
      businessId: mockBusinessId,
      createdAt: new Date(),
      createdBy: mockUserId
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Visibility Validation', () => {
    it('should validate team visibility correctly', async () => {
      const validation = await BusinessUtils.validateVisibilityChange(
        mockBusinessId,
        mockUserId,
        'team'
      );
      expect(validation.isValid).toBe(true);
    });

    it('should validate multi-team visibility with team selection', async () => {
      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: mockUser
      });
      (BusinessService.getBusinessTeams as jest.Mock).mockResolvedValue({
        success: true,
        data: mockTeams
      });

      const validation = await BusinessUtils.validateVisibilityChange(
        mockBusinessId,
        mockUserId,
        'multi-team',
        [mockTeamId1, mockTeamId2]
      );
      expect(validation.isValid).toBe(true);
    });

    it('should reject multi-team visibility without team selection', async () => {
      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: mockUser
      });

      const validation = await BusinessUtils.validateVisibilityChange(
        mockBusinessId,
        mockUserId,
        'multi-team'
      );
      expect(validation.isValid).toBe(false);
      expect(validation.error).toBe('Multi-team visibility requires at least one team selection');
    });

    it('should reject business-full visibility without proper permissions', async () => {
      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: mockUser
      });

      const validation = await BusinessUtils.validateVisibilityChange(
        mockBusinessId,
        mockUserId,
        'business-full'
      );
      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain('Business-full visibility requires permissions');
    });
  });

  describe('Permission Checks', () => {
    it('should check team visibility correctly', async () => {
      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: mockUser
      });

      // User should be able to see their own team
      const canSeeOwnTeam = await PermissionService.canUserSeeTeam(
        mockBusinessId,
        mockUserId,
        mockTeamId1
      );
      expect(canSeeOwnTeam).toBe(true);

      // User should not be able to see other teams with 'team' visibility
      const canSeeOtherTeam = await PermissionService.canUserSeeTeam(
        mockBusinessId,
        mockUserId,
        mockTeamId2
      );
      expect(canSeeOtherTeam).toBe(false);
    });

    it('should check business-read visibility correctly', async () => {
      const businessReadUser = {
        ...mockUser,
        visibility: 'business-read' as Visibility
      };

      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: businessReadUser
      });

      // User with business-read should be able to see all teams
      const canSeeAnyTeam = await PermissionService.canUserSeeTeam(
        mockBusinessId,
        mockUserId,
        mockTeamId2
      );
      expect(canSeeAnyTeam).toBe(true);
    });

    it('should check multi-team visibility correctly', async () => {
      const multiTeamUser = {
        ...mockUser,
        visibility: 'multi-team' as Visibility,
        visibleTeamIds: [mockTeamId2]
      };

      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: multiTeamUser
      });

      // User should see their own team
      const canSeeOwnTeam = await PermissionService.canUserSeeTeam(
        mockBusinessId,
        mockUserId,
        mockTeamId1
      );
      expect(canSeeOwnTeam).toBe(true);

      // User should see selected team
      const canSeeSelectedTeam = await PermissionService.canUserSeeTeam(
        mockBusinessId,
        mockUserId,
        mockTeamId2
      );
      expect(canSeeSelectedTeam).toBe(true);
    });
  });

  describe('Visibility Scope', () => {
    it('should return correct visibility scope for team user', async () => {
      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: mockUser
      });

      const scope = await PermissionService.getUserVisibilityScope(mockBusinessId, mockUserId);
      expect(scope.type).toBe('team');
      expect(scope.accessibleTeamIds).toEqual([mockTeamId1]);
      expect(scope.canManageUsers).toBe(false);
    });

    it('should return correct visibility scope for business-read user', async () => {
      const businessReadUser = {
        ...mockUser,
        visibility: 'business-read' as Visibility
      };

      (BusinessService.getBusinessUser as jest.Mock).mockResolvedValue({
        success: true,
        data: businessReadUser
      });
      (BusinessService.getBusinessTeams as jest.Mock).mockResolvedValue({
        success: true,
        data: mockTeams
      });

      const scope = await PermissionService.getUserVisibilityScope(mockBusinessId, mockUserId);
      expect(scope.type).toBe('business-read');
      expect(scope.accessibleTeamIds).toEqual([mockTeamId1, mockTeamId2]);
    });
  });
});
