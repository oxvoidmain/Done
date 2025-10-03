import type { 
  Business, 
  BusinessUser, 
  Team, 
  BusinessTask, 
  BusinessApiResponse,
  TeamPermissions,
  BusinessPermissions,
  Visibility,
  Ownership
} from '$lib/shared/models/business';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, orderBy, addDoc, serverTimestamp, deleteField } from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';
import { BillingService } from '$lib/services/billing';

export class BusinessService {
  private static readonly BUSINESSES_COLLECTION = 'businesses';
  private static readonly USERS_COLLECTION = 'businessUsers';
  private static readonly TEAMS_COLLECTION = 'teams';
  private static readonly TASKS_COLLECTION = 'businessTasks';

  // Business CRUD operations
  static async createBusiness(businessData: Omit<Business, 'id' | 'createdAt'>): Promise<BusinessApiResponse<Business>> {
    try {
      const businessRef = doc(collection(db, this.BUSINESSES_COLLECTION));
      const business: Business = {
        id: businessRef.id,
        ...businessData,
        createdAt: new Date()
      };
      
      await setDoc(businessRef, business);
      
      // Create billing record for the new business
      const billingResult = await BillingService.createBusinessBilling(business.id);
      if (!billingResult.success) {
        console.warn('Failed to create billing record for business:', business.id, billingResult.error);
        // Don't fail the business creation if billing fails
      }
      
      return { success: true, data: business };
    } catch (error) {
      console.error('Error creating business:', error);
      return { success: false, error: 'Failed to create business' };
    }
  }

  static async getBusiness(businessId: string): Promise<BusinessApiResponse<Business>> {
    try {
      const businessRef = doc(db, this.BUSINESSES_COLLECTION, businessId);
      const businessSnap = await getDoc(businessRef);
      
      if (businessSnap.exists()) {
        const business = { id: businessSnap.id, ...businessSnap.data() } as Business;
        return { success: true, data: business };
      } else {
        return { success: false, error: 'Business not found' };
      }
    } catch (error) {
      console.error('Error getting business:', error);
      return { success: false, error: 'Failed to get business' };
    }
  }

  static async updateBusiness(businessId: string, updates: Partial<Business>): Promise<BusinessApiResponse<Business>> {
    try {
      const businessRef = doc(db, this.BUSINESSES_COLLECTION, businessId);
      await updateDoc(businessRef, updates);
      
      const updatedBusiness = await this.getBusiness(businessId);
      return updatedBusiness;
    } catch (error) {
      console.error('Error updating business:', error);
      return { success: false, error: 'Failed to update business' };
    }
  }

  static async deleteBusiness(businessId: string): Promise<BusinessApiResponse<void>> {
    try {
      const businessRef = doc(db, this.BUSINESSES_COLLECTION, businessId);
      await deleteDoc(businessRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting business:', error);
      return { success: false, error: 'Failed to delete business' };
    }
  }

  // Business User operations
  static async addUserToBusiness(businessId: string, userData: Omit<BusinessUser, 'joinedAt'>): Promise<BusinessApiResponse<BusinessUser>> {
    try {
      const userRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.USERS_COLLECTION, userData.id);
      const businessUser: BusinessUser = {
        ...userData,
        joinedAt: new Date()
      };
      
      await setDoc(userRef, businessUser);
      return { success: true, data: businessUser };
    } catch (error) {
      console.error('Error adding user to business:', error);
      return { success: false, error: 'Failed to add user to business' };
    }
  }

  static async getBusinessUser(businessId: string, userId: string): Promise<BusinessApiResponse<BusinessUser>> {
    try {
      const userRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.USERS_COLLECTION, userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const user = { id: userSnap.id, ...userSnap.data() } as BusinessUser;
        return { success: true, data: user };
      } else {
        return { success: false, error: 'User not found in business' };
      }
    } catch (error) {
      console.error('Error getting business user:', error);
      return { success: false, error: 'Failed to get business user' };
    }
  }

  static async updateBusinessUser(businessId: string, userId: string, updates: Partial<BusinessUser>): Promise<BusinessApiResponse<BusinessUser>> {
    try {
      console.log('Updating business user:', { businessId, userId, updates });
      const userRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.USERS_COLLECTION, userId);
      console.log('User reference:', userRef);
      
      // Handle clearing visibleTeamIds when it's undefined
      const firestoreUpdates: any = { ...updates };
      if (updates.visibleTeamIds === undefined && 'visibleTeamIds' in updates) {
        firestoreUpdates.visibleTeamIds = deleteField();
      }
      
      await updateDoc(userRef, firestoreUpdates);
      console.log('Update successful, fetching updated user...');
      
      const updatedUser = await this.getBusinessUser(businessId, userId);
      console.log('Updated user data:', updatedUser, businessId, userId);
      return updatedUser;
    } catch (error) {
      console.error('Error updating business user:', error);
      return { success: false, error: 'Failed to update business user' };
    }
  }

  static async removeUserFromBusiness(businessId: string, userId: string): Promise<BusinessApiResponse<void>> {
    try {
      const userRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.USERS_COLLECTION, userId);
      await deleteDoc(userRef);
      return { success: true };
    } catch (error) {
      console.error('Error removing user from business:', error);
      return { success: false, error: 'Failed to remove user from business' };
    }
  }

  static async getBusinessUsers(businessId: string): Promise<BusinessApiResponse<BusinessUser[]>> {
    try {
      const usersRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.USERS_COLLECTION);
      const usersSnap = await getDocs(usersRef);
      
      const users: BusinessUser[] = [];
      usersSnap.forEach(doc => {
        users.push({ id: doc.id, ...doc.data() } as BusinessUser);
      });
      
      return { success: true, data: users };
    } catch (error) {
      console.error('Error getting business users:', error);
      return { success: false, error: 'Failed to get business users' };
    }
  }

  static async getBusinessesByUser(userId: string): Promise<BusinessApiResponse<Business[]>> {
    try {  
      // Get all businesses
      const businessesRef = collection(db, this.BUSINESSES_COLLECTION);
      const businessesSnap = await getDocs(businessesRef);      
      const userBusinesses: Business[] = [];
      
      // Check each business to see if the user is a member
      for (const businessDoc of businessesSnap.docs) {
        const business = { id: businessDoc.id, ...businessDoc.data() } as Business;
        
        // Check if user exists in this business
        const userRef = doc(db, this.BUSINESSES_COLLECTION, business.id, this.USERS_COLLECTION, userId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          userBusinesses.push(business);
        } else {
          console.log('User not found in business:', business.id);
        }
      }
      
      return { success: true, data: userBusinesses };
    } catch (error) {
      console.error('Error getting businesses by user:', error);
      return { success: false, error: 'Failed to get user businesses' };
    }
  }

  // Team operations
  static async createTeam(businessId: string, teamData: Omit<Team, 'id' | 'businessId' | 'createdAt'>): Promise<BusinessApiResponse<Team>> {
    try {
      const teamRef = doc(collection(db, this.BUSINESSES_COLLECTION, businessId, this.TEAMS_COLLECTION));
      const team: Team = {
        id: teamRef.id,
        businessId,
        ...teamData,
        createdAt: new Date()
      };
      
      await setDoc(teamRef, team);
      return { success: true, data: team };
    } catch (error) {
      console.error('Error creating team:', error);
      return { success: false, error: 'Failed to create team' };
    }
  }

  static async getTeam(businessId: string, teamId: string): Promise<BusinessApiResponse<Team>> {
    try {
      const teamRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TEAMS_COLLECTION, teamId);
      const teamSnap = await getDoc(teamRef);
      
      if (teamSnap.exists()) {
        const team = { id: teamSnap.id, ...teamSnap.data() } as Team;
        return { success: true, data: team };
      } else {
        return { success: false, error: 'Team not found' };
      }
    } catch (error) {
      console.error('Error getting team:', error);
      return { success: false, error: 'Failed to get team' };
    }
  }

  static async updateTeam(businessId: string, teamId: string, updates: Partial<Team>): Promise<BusinessApiResponse<Team>> {
    try {
      const teamRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TEAMS_COLLECTION, teamId);
      await updateDoc(teamRef, updates);
      
      const updatedTeam = await this.getTeam(businessId, teamId);
      return updatedTeam;
    } catch (error) {
      console.error('Error updating team:', error);
      return { success: false, error: 'Failed to update team' };
    }
  }

  static async deleteTeam(businessId: string, teamId: string): Promise<BusinessApiResponse<void>> {
    try {
      const teamRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TEAMS_COLLECTION, teamId);
      await deleteDoc(teamRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting team:', error);
      return { success: false, error: 'Failed to delete team' };
    }
  }

  static async getBusinessTeams(businessId: string): Promise<BusinessApiResponse<Team[]>> {
    try {
      const teamsRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TEAMS_COLLECTION);
      const teamsSnap = await getDocs(teamsRef);
      
      const teams: Team[] = [];
      teamsSnap.forEach(doc => {
        teams.push({ id: doc.id, ...doc.data() } as Team);
      });
      
      return { success: true, data: teams };
    } catch (error) {
      console.error('Error getting business teams:', error);
      return { success: false, error: 'Failed to get business teams' };
    }
  }

  // Business Task operations
  static async createBusinessTask(businessId: string, taskData: Omit<BusinessTask, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      const taskRef = doc(collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION));
      const task: BusinessTask = {
        id: taskRef.id,
        businessId,
        ...taskData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await setDoc(taskRef, task);
      return { success: true, data: task };
    } catch (error) {
      console.error('Error creating business task:', error);
      return { success: false, error: 'Failed to create business task' };
    }
  }

  static async getBusinessTask(businessId: string, taskId: string): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      const taskSnap = await getDoc(taskRef);
      
      if (taskSnap.exists()) {
        const task = { id: taskSnap.id, ...taskSnap.data() } as BusinessTask;
        return { success: true, data: task };
      } else {
        return { success: false, error: 'Task not found' };
      }
    } catch (error) {
      console.error('Error getting business task:', error);
      return { success: false, error: 'Failed to get business task' };
    }
  }

  static async updateBusinessTask(businessId: string, taskId: string, updates: Partial<BusinessTask>): Promise<BusinessApiResponse<BusinessTask>> {
    try {
      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      await updateDoc(taskRef, { ...updates, updatedAt: new Date() });
      
      const updatedTask = await this.getBusinessTask(businessId, taskId);
      return updatedTask;
    } catch (error) {
      console.error('Error updating business task:', error);
      return { success: false, error: 'Failed to update business task' };
    }
  }

  static async deleteBusinessTask(businessId: string, taskId: string): Promise<BusinessApiResponse<void>> {
    try {
      const taskRef = doc(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION, taskId);
      await deleteDoc(taskRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting business task:', error);
      return { success: false, error: 'Failed to delete business task' };
    }
  }

  static async getBusinessTasks(businessId: string, teamId?: string): Promise<BusinessApiResponse<BusinessTask[]>> {
    try {
      const tasksRef = collection(db, this.BUSINESSES_COLLECTION, businessId, this.TASKS_COLLECTION);
      let q = query(tasksRef, orderBy('createdAt', 'desc'));
      
      if (teamId) {
        q = query(tasksRef, where('teamId', '==', teamId), orderBy('createdAt', 'desc'));
      }
      
      const tasksSnap = await getDocs(q);
      
      const tasks: BusinessTask[] = [];
      tasksSnap.forEach(doc => {
        tasks.push({ id: doc.id, ...doc.data() } as BusinessTask);
      });
      
      return { success: true, data: tasks };
    } catch (error) {
      console.error('Error getting business tasks:', error);
      return { success: false, error: 'Failed to get business tasks' };
    }
  }

  // Permission utilities
  static createDefaultTeamPermissions(): TeamPermissions {
    return {
      view: true,
      create: false,
      edit: false,
      delete: false,
      assign: false,
      manageUsers: false
    };
  }

  static createDefaultBusinessPermissions(): BusinessPermissions {
    return {
      users: false,
      teams: false,
      business: false,
      permissions: false,
      billing: false
    };
  }

  static createDefaultOwnership(): Ownership {
    return {
      isPrimaryOwner: false,
      canTransferOwnership: false
    };
  }

  static createPrimaryOwnerPermissions(): { businessPermissions: BusinessPermissions; ownership: Ownership } {
    return {
      businessPermissions: {
        users: true,
        teams: true,
        business: true,
        permissions: true,
        billing: true
      },
      ownership: {
        isPrimaryOwner: true,
        canTransferOwnership: true
      }
    };
  }

  /**
   * Update user visibility with proper validation and logging
   */
  static async updateUserVisibility(
    businessId: string,
    userId: string,
    visibility: Visibility,
    visibleTeamIds?: string[]
  ): Promise<BusinessApiResponse<BusinessUser>> {
    try {      
      // Get current user to validate the change
      const currentUserResult = await this.getBusinessUser(businessId, userId);
      if (!currentUserResult.success || !currentUserResult.data) {
        console.log('User not found:', { businessId, userId });
        return { success: false, error: 'User not found' };
      }

      const currentUser = currentUserResult.data;
      
      const updates: any = { visibility };

      // Handle multi-team visibility
      if (visibility === 'multi-team') {
        if (!visibleTeamIds || visibleTeamIds.length === 0) {
          return { success: false, error: 'Multi-team visibility requires team selection' };
        }
        updates.visibleTeamIds = visibleTeamIds;
      } else {
        // Clear visibleTeamIds for non-multi-team visibility using deleteField
        updates.visibleTeamIds = deleteField();
        console.log('Clearing visibleTeamIds using deleteField');
      }
      
      // Update the user
      const updateResult = await this.updateBusinessUser(businessId, userId, updates);
      
      if (updateResult.success) {
        // Log visibility change for audit purposes
        console.log(`User ${userId} visibility changed from ${currentUser.visibility} to ${visibility} in business ${businessId}`);
        
        // If changing to business-full, ensure all necessary permissions are granted
        if (visibility === 'business-full') {
          const businessPermissions: BusinessPermissions = {
            users: true,
            teams: true,
            business: true,
            permissions: true,
            billing: true
          };
          
          await this.updateBusinessUser(businessId, userId, { businessPermissions });
        }
      }

      return updateResult;
    } catch (error) {
      console.error('Error updating user visibility:', error);
      return { success: false, error: 'Failed to update user visibility' };
    }
  }

  /**
   * Get users filtered by visibility level
   */
  static async getUsersByVisibility(
    businessId: string,
    visibility: Visibility
  ): Promise<BusinessApiResponse<BusinessUser[]>> {
    try {
      const usersResult = await this.getBusinessUsers(businessId);
      if (!usersResult.success || !usersResult.data) {
        return usersResult;
      }

      const filteredUsers = usersResult.data.filter(user => user.visibility === visibility);
      return { success: true, data: filteredUsers };
    } catch (error) {
      console.error('Error getting users by visibility:', error);
      return { success: false, error: 'Failed to get users by visibility' };
    }
  }

  /**
   * Get teams accessible to a user based on their visibility
   */
  static async getAccessibleTeams(
    businessId: string,
    userId: string
  ): Promise<BusinessApiResponse<Team[]>> {
    try {
      const userResult = await this.getBusinessUser(businessId, userId);
      if (!userResult.success || !userResult.data) {
        return { success: false, error: 'User not found' };
      }

      const user = userResult.data;
      const allTeamsResult = await this.getBusinessTeams(businessId);
      if (!allTeamsResult.success || !allTeamsResult.data) {
        return allTeamsResult;
      }

      let accessibleTeams: Team[] = [];

      switch (user.visibility) {
        case 'business-full':
        case 'business-read':
          // Can access all teams
          accessibleTeams = allTeamsResult.data;
          break;

        case 'multi-team':
          // Can access specified teams plus their own teams
          const visibleTeamIds = new Set(user.visibleTeamIds || []);
          user.teamIds.forEach(teamId => visibleTeamIds.add(teamId));
          accessibleTeams = allTeamsResult.data.filter(team => visibleTeamIds.has(team.id));
          break;

        case 'team':
          // Can only access their own teams
          accessibleTeams = allTeamsResult.data.filter(team => user.teamIds.includes(team.id));
          break;

        default:
          accessibleTeams = [];
      }

      return { success: true, data: accessibleTeams };
    } catch (error) {
      console.error('Error getting accessible teams:', error);
      return { success: false, error: 'Failed to get accessible teams' };
    }
  }
}
