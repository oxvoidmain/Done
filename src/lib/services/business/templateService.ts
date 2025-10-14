import type { 
  PermissionTemplate, 
  CreateTemplateData, 
  UpdateTemplateData,
  TemplateApiResponse,
  TemplateSearchOptions,
  TemplateUsageStats,
  TemplateValidationResult,
  SystemTemplate
} from '$lib/shared/models/template';
import type { UserAccessPermissions } from '$lib/shared/models/business';
import { DEFAULT_SYSTEM_TEMPLATES } from '$lib/shared/models/template';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, orderBy, addDoc, serverTimestamp, limit, startAfter } from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';

export class TemplateService {
  private static readonly TEMPLATES_COLLECTION = 'permissionTemplates';
  private static readonly TEMPLATE_USAGE_COLLECTION = 'templateUsage';

  /**
   * Create a new permission template
   */
  static async createTemplate(
    businessId: string, 
    createdBy: string, 
    templateData: CreateTemplateData
  ): Promise<TemplateApiResponse<PermissionTemplate>> {
    try {
      // Validate template data
      const validation = this.validateTemplate(templateData);
      if (!validation.isValid) {
        return { 
          success: false, 
          error: `Template validation failed: ${validation.errors.join(', ')}` 
        };
      }

      const templateRef = doc(collection(db, this.TEMPLATES_COLLECTION));
      const template: PermissionTemplate = {
        id: templateRef.id,
        businessId,
        createdBy,
        createdAt: new Date(),
        updatedAt: new Date(),
        isDefault: false,
        isActive: true,
        usageCount: 0,
        ...templateData
      };
      
      await setDoc(templateRef, template);
      
      return { success: true, data: template };
    } catch (error) {
      console.error('Error creating template:', error);
      return { success: false, error: 'Failed to create template' };
    }
  }

  /**
   * Get a template by ID
   */
  static async getTemplate(templateId: string): Promise<TemplateApiResponse<PermissionTemplate>> {
    try {
      const templateRef = doc(db, this.TEMPLATES_COLLECTION, templateId);
      const templateSnap = await getDoc(templateRef);
      
      if (templateSnap.exists()) {
        const data = templateSnap.data();
        const template = { 
          id: templateSnap.id, 
          ...data,
          // Convert Firestore Timestamps to Date objects
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
          lastUsedAt: data.lastUsedAt?.toDate ? data.lastUsedAt.toDate() : data.lastUsedAt
        } as PermissionTemplate;
        return { success: true, data: template };
      } else {
        return { success: false, error: 'Template not found' };
      }
    } catch (error) {
      console.error('Error getting template:', error);
      return { success: false, error: 'Failed to get template' };
    }
  }

  /**
   * Get all templates for a business
   */
  static async getBusinessTemplates(
    businessId: string, 
    options: TemplateSearchOptions = {}
  ): Promise<TemplateApiResponse<PermissionTemplate[]>> {
    try {
      // Start with basic query - only filter by businessId to avoid composite index requirement
      let q = query(
        collection(db, this.TEMPLATES_COLLECTION),
        where('businessId', '==', businessId)
      );

      // Apply limit if specified (before other filters to reduce data transfer)
      if (options.limit) {
        q = query(q, limit(options.limit));
      }

      const templatesSnap = await getDocs(q);
      let templates = templatesSnap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Convert Firestore Timestamps to Date objects
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
          lastUsedAt: data.lastUsedAt?.toDate ? data.lastUsedAt.toDate() : data.lastUsedAt
        };
      }) as PermissionTemplate[];

      // Apply client-side filtering to avoid composite index requirements
      if (options.isActive !== undefined) {
        templates = templates.filter(template => template.isActive === options.isActive);
      }

      if (options.createdBy) {
        templates = templates.filter(template => template.createdBy === options.createdBy);
      }

      if (options.searchTerm) {
        const searchTerm = options.searchTerm.toLowerCase();
        templates = templates.filter(template => 
          template.name.toLowerCase().includes(searchTerm) ||
          (template.description && template.description.toLowerCase().includes(searchTerm))
        );
      }

      // Sort by createdAt descending (client-side to avoid composite index)
      templates.sort((a, b) => {
        const dateA = a.createdAt instanceof Date ? a.createdAt : (a.createdAt as any).toDate();
        const dateB = b.createdAt instanceof Date ? b.createdAt : (b.createdAt as any).toDate();
        return dateB.getTime() - dateA.getTime();
      });

      return { success: true, data: templates };
    } catch (error) {
      console.error('Error getting business templates:', error);
      return { success: false, error: 'Failed to get business templates' };
    }
  }

  /**
   * Update a template
   */
  static async updateTemplate(
    templateId: string, 
    updateData: UpdateTemplateData
  ): Promise<TemplateApiResponse<PermissionTemplate>> {
    try {
      const templateRef = doc(db, this.TEMPLATES_COLLECTION, templateId);
      
      // Check if template exists
      const templateSnap = await getDoc(templateRef);
      if (!templateSnap.exists()) {
        return { success: false, error: 'Template not found' };
      }

      // Validate update data if it includes full template data
      if (updateData.name || updateData.visibility || updateData.businessPermissions) {
        const data = templateSnap.data();
        if (!data) {
          return { success: false, error: 'Template data not found' };
        }
        const currentTemplate = { 
          id: templateSnap.id, 
          ...data,
          // Convert Firestore Timestamps to Date objects
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
          lastUsedAt: data.lastUsedAt?.toDate ? data.lastUsedAt.toDate() : data.lastUsedAt
        } as PermissionTemplate;
        const validation = this.validateTemplateUpdate(currentTemplate, updateData);
        if (!validation.isValid) {
          return { 
            success: false, 
            error: `Template validation failed: ${validation.errors.join(', ')}` 
          };
        }
      }

      const updatePayload = {
        ...updateData,
        updatedAt: new Date()
      };

      await updateDoc(templateRef, updatePayload);
      
      // Get updated template
      const updatedSnap = await getDoc(templateRef);
      const data = updatedSnap.data();
      if (!data) {
        return { success: false, error: 'Failed to retrieve updated template' };
      }
      const updatedTemplate = { 
        id: updatedSnap.id, 
        ...data,
        // Convert Firestore Timestamps to Date objects
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
        lastUsedAt: data.lastUsedAt?.toDate ? data.lastUsedAt.toDate() : data.lastUsedAt
      } as PermissionTemplate;
      
      return { success: true, data: updatedTemplate };
    } catch (error) {
      console.error('Error updating template:', error);
      return { success: false, error: 'Failed to update template' };
    }
  }

  /**
   * Delete a template
   */
  static async deleteTemplate(templateId: string): Promise<TemplateApiResponse<boolean>> {
    try {
      const templateRef = doc(db, this.TEMPLATES_COLLECTION, templateId);
      
      // Check if template exists and is not a default template
      const templateSnap = await getDoc(templateRef);
      if (!templateSnap.exists()) {
        return { success: false, error: 'Template not found' };
      }

      const template = templateSnap.data() as PermissionTemplate;
      if (template.isDefault) {
        return { success: false, error: 'Cannot delete default system templates' };
      }

      await deleteDoc(templateRef);
      
      // Also delete usage records
      const usageQuery = query(
        collection(db, this.TEMPLATE_USAGE_COLLECTION),
        where('templateId', '==', templateId)
      );
      const usageSnap = await getDocs(usageQuery);
      const deletePromises = usageSnap.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      return { success: true, data: true };
    } catch (error) {
      console.error('Error deleting template:', error);
      return { success: false, error: 'Failed to delete template' };
    }
  }

  /**
   * Get system templates (predefined templates)
   */
  static getSystemTemplates(): SystemTemplate[] {
    return DEFAULT_SYSTEM_TEMPLATES;
  }

  /**
   * Create a template from a system template
   */
  static async createFromSystemTemplate(
    businessId: string,
    createdBy: string,
    systemTemplateId: string,
    customName?: string
  ): Promise<TemplateApiResponse<PermissionTemplate>> {
    try {
      const systemTemplate = DEFAULT_SYSTEM_TEMPLATES.find(t => t.id === systemTemplateId);
      if (!systemTemplate) {
        return { success: false, error: 'System template not found' };
      }

      const templateData: CreateTemplateData = {
        name: customName || systemTemplate.name,
        description: systemTemplate.description,
        visibility: systemTemplate.visibility,
        businessPermissions: systemTemplate.businessPermissions,
        decisionLogPermissions: systemTemplate.decisionLogPermissions
      };

      return await this.createTemplate(businessId, createdBy, templateData);
    } catch (error) {
      console.error('Error creating from system template:', error);
      return { success: false, error: 'Failed to create template from system template' };
    }
  }

  /**
   * Record template usage
   */
  static async recordTemplateUsage(
    templateId: string,
    userId: string,
    businessId: string
  ): Promise<TemplateApiResponse<boolean>> {
    try {
      // Update template usage count
      const templateRef = doc(db, this.TEMPLATES_COLLECTION, templateId);
      await updateDoc(templateRef, {
        usageCount: serverTimestamp(), // This will be handled properly in the actual implementation
        lastUsedAt: new Date()
      });

      // Record individual usage
      const usageRef = doc(collection(db, this.TEMPLATE_USAGE_COLLECTION));
      await setDoc(usageRef, {
        id: usageRef.id,
        templateId,
        userId,
        businessId,
        usedAt: new Date()
      });

      return { success: true, data: true };
    } catch (error) {
      console.error('Error recording template usage:', error);
      return { success: false, error: 'Failed to record template usage' };
    }
  }

  /**
   * Get template usage statistics
   */
  static async getTemplateUsageStats(templateId: string): Promise<TemplateApiResponse<TemplateUsageStats>> {
    try {
      // Get template info
      const templateResult = await this.getTemplate(templateId);
      if (!templateResult.success || !templateResult.data) {
        return { success: false, error: 'Template not found' };
      }

      // Get usage records
      const usageQuery = query(
        collection(db, this.TEMPLATE_USAGE_COLLECTION),
        where('templateId', '==', templateId),
        orderBy('usedAt', 'desc')
      );
      const usageSnap = await getDocs(usageQuery);
      const usageRecords = usageSnap.docs.map(doc => doc.data());

      // Calculate statistics
      const uniqueUsers = new Set(usageRecords.map(record => record.userId));
      const userUsageCounts = new Map<string, number>();
      
      usageRecords.forEach(record => {
        const count = userUsageCounts.get(record.userId) || 0;
        userUsageCounts.set(record.userId, count + 1);
      });

      const mostUsedBy = Array.from(userUsageCounts.entries())
        .map(([userId, count]) => ({ userId, usageCount: count, userName: userId })) // userName should be fetched from user service
        .sort((a, b) => b.usageCount - a.usageCount)
        .slice(0, 5);

      const stats: TemplateUsageStats = {
        templateId,
        totalUses: usageRecords.length,
        uniqueUsers: uniqueUsers.size,
        lastUsedAt: usageRecords.length > 0 ? usageRecords[0].usedAt : undefined,
        mostUsedBy
      };

      return { success: true, data: stats };
    } catch (error) {
      console.error('Error getting template usage stats:', error);
      return { success: false, error: 'Failed to get template usage statistics' };
    }
  }

  /**
   * Validate template data
   */
  private static validateTemplate(templateData: CreateTemplateData): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required field validation
    if (!templateData.name || templateData.name.trim().length === 0) {
      errors.push('Template name is required');
    }

    if (templateData.name && templateData.name.length > 100) {
      errors.push('Template name must be 100 characters or less');
    }

    if (templateData.description && templateData.description.length > 500) {
      warnings.push('Template description should be 500 characters or less');
    }

    // Business permissions validation
    if (templateData.businessPermissions) {
      const perms = templateData.businessPermissions;
      if (perms.users && !perms.teams) {
        warnings.push('Users permission is enabled but Teams permission is disabled');
      }
      if (perms.permissions && !perms.users) {
        warnings.push('Permissions management requires Users permission');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate template update data
   */
  private static validateTemplateUpdate(
    currentTemplate: PermissionTemplate,
    updateData: UpdateTemplateData
  ): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Name validation
    if (updateData.name !== undefined) {
      if (!updateData.name || updateData.name.trim().length === 0) {
        errors.push('Template name is required');
      }
      if (updateData.name.length > 100) {
        errors.push('Template name must be 100 characters or less');
      }
    }

    // Description validation
    if (updateData.description && updateData.description.length > 500) {
      warnings.push('Template description should be 500 characters or less');
    }

    // Business permissions validation
    if (updateData.businessPermissions) {
      const perms = updateData.businessPermissions;
      const currentPerms = currentTemplate.businessPermissions;
      
      if (perms.users && !perms.teams && currentPerms.teams) {
        warnings.push('Users permission is enabled but Teams permission is being disabled');
      }
      if (perms.permissions && !perms.users && currentPerms.users) {
        warnings.push('Permissions management requires Users permission');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Duplicate a template
   */
  static async duplicateTemplate(
    templateId: string,
    newName: string,
    createdBy: string
  ): Promise<TemplateApiResponse<PermissionTemplate>> {
    try {
      const templateResult = await this.getTemplate(templateId);
      if (!templateResult.success || !templateResult.data) {
        return { success: false, error: 'Template not found' };
      }

      const originalTemplate = templateResult.data;
      const templateData: CreateTemplateData = {
        name: newName,
        description: originalTemplate.description,
        visibility: originalTemplate.visibility,
        businessPermissions: originalTemplate.businessPermissions,
        decisionLogPermissions: originalTemplate.decisionLogPermissions,
        projectAssignments: originalTemplate.projectAssignments
      };

      return await this.createTemplate(originalTemplate.businessId, createdBy, templateData);
    } catch (error) {
      console.error('Error duplicating template:', error);
      return { success: false, error: 'Failed to duplicate template' };
    }
  }
}
