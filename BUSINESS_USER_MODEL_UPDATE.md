# Business User Model & Service Update

## Overview
Updated the Business User model and services to fully integrate with the AddUserModal UI, enabling comprehensive user permission management including templates, business permissions, project assignments, and visibility controls.

## Changes Made

### 1. Business User Model (`src/lib/shared/models/business.ts`)

#### New Types Added:
- **PermissionTemplate**: `"owner" | "admin" | "member" | "custom"`
  - Defines permission template categories for quick assignment

- **ProjectAssignment**: Interface for tracking user project access
  ```typescript
  interface ProjectAssignment {
    id: string;
    name: string;
    enabled: boolean;
  }
  ```

- **DecisionLogPermissions**: Interface for decision log access control
  ```typescript
  interface DecisionLogPermissions {
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
  }
  ```

#### Updated BusinessUser Interface:
Added three new optional fields:
- `permissionTemplate?: PermissionTemplate` - Tracks which template was applied
- `projectAssignments?: ProjectAssignment[]` - Manages project-specific access
- `decisionLogPermissions?: DecisionLogPermissions` - Controls decision log access

### 2. Business Service (`src/lib/services/business/businessService.ts`)

#### New Methods:

1. **`getPermissionsFromTemplate(template: string): BusinessPermissions`**
   - Converts permission template to specific BusinessPermissions object
   - Templates:
     - `owner`: Full access (all permissions enabled)
     - `admin`: Administrative access (users, teams, business)
     - `member`: Basic access (no permissions)
     - `custom`: Default/fallback permissions

2. **`updateUserProjects(businessId, userId, projectAssignments): Promise<BusinessApiResponse<BusinessUser>>`**
   - Updates user's project assignments

3. **`updateUserDecisionLogPermissions(businessId, userId, decisionLogPermissions): Promise<BusinessApiResponse<BusinessUser>>`**
   - Updates user's decision log permissions

4. **`createDefaultDecisionLogPermissions()`**
   - Returns default decision log permissions (all disabled)

### 3. Business Utils (`src/lib/services/business/businessUtils.ts`)

#### Updated Methods:

1. **`addUserToBusinessWithDefaults()`** - Enhanced to include:
   - Permission template assignment
   - Empty project assignments array
   - Default decision log permissions

2. **New: `addUserToBusinessWithConfig()`** - Comprehensive user creation with custom configuration:
   ```typescript
   async addUserToBusinessWithConfig(
     businessId: string,
     userId: string,
     displayName: string,
     email: string,
     config: {
       permissionTemplate?: PermissionTemplate;
       visibility?: Visibility;
       businessPermissions?: BusinessPermissions;
       projectAssignments?: ProjectAssignment[];
       decisionLogPermissions?: DecisionLogPermissions;
       isPrimaryOwner?: boolean;
     }
   )
   ```
   
   Features:
   - Applies permission template if provided
   - Merges custom permissions with template (switches to 'custom' template)
   - Sets visibility, projects, and decision log permissions
   - Handles primary owner status

### 4. Add User Modal (`src/lib/shared/components/settings/AddUserModal.svelte`)

#### Updated to Capture All Permission Data:

**Form Fields Now Saved:**
1. **Permission Template**: Selected template (owner, admin, member)
2. **Business Permissions**: Individual toggle states
   - Users permission
   - Teams permission
   - Business permission
   - Permissions permission
   - Billings permission
3. **Visibility Level**: Project visibility (team, multi-team, business-read, business-full)
4. **Project Assignments**: Which projects the user can access
5. **Decision Log Permissions**: Placeholder for future implementation

**New Submit Logic:**
```typescript
const addUserResult = await BusinessUtils.addUserToBusinessWithConfig(
  businessId,
  userId,
  displayName,
  email,
  {
    permissionTemplate: selectedPermission || undefined,
    visibility: selectedVisibility,
    businessPermissions: businessPermissionsEnabled ? {...} : undefined,
    projectAssignments: [...],
    decisionLogPermissions: {...},
    isPrimaryOwner: false
  }
);
```

## Integration Flow

### Adding a New User:

1. **User fills form in AddUserModal**
   - Display name and email (required)
   - Permission template (optional)
   - Visibility level
   - Business permissions toggles
   - Project selections

2. **On Submit:**
   - Check if user exists in system by email
   - Create new user if needed
   - Prepare configuration object with all permissions
   - Call `BusinessUtils.addUserToBusinessWithConfig()`
   - Service creates BusinessUser with complete permissions
   - Save to Firestore
   - Refresh UI via businessStore

3. **Data Flow:**
   ```
   AddUserModal → BusinessUtils → BusinessService → Firestore
                                                         ↓
   businessStore ← BusinessService (load users) ←───────┘
         ↓
   UsersTab (displays updated list)
   ```

### Editing an Existing User:

1. **User clicks "Modify Permissions" in UsersTab**
2. **EditUser modal loads from Firestore**
   - Fetches complete BusinessUser object
   - Populates all permission states
3. **On Save:**
   - Updates only changed fields
   - Preserves all existing data
   - Updates Firestore
   - Refreshes businessStore

## Data Persistence

All new fields are stored in Firestore under the business user document:

```
businesses/{businessId}/businessUsers/{userId}
  - id: string
  - displayName: string
  - email: string
  - joinedAt: Date
  - visibility: Visibility
  - businessPermissions: BusinessPermissions
  - ownership: Ownership
  - permissionTemplate?: PermissionTemplate      // NEW
  - projectAssignments?: ProjectAssignment[]     // NEW
  - decisionLogPermissions?: DecisionLogPermissions // NEW
```

## Backward Compatibility

All new fields are **optional**, ensuring:
- Existing BusinessUser records continue to work
- EditUser modal doesn't break with old data
- Default values are provided when needed
- Gradual migration possible

## UI Components Integration

### Components Updated:
1. ✅ **AddUserModal.svelte** - Captures and saves all permission data
2. ✅ **UsersTab.svelte** - Works with updated model (no changes needed)
3. ✅ **EditUser.svelte** - Compatible with optional fields (no changes needed)
4. ✅ **businessStore.ts** - Handles full BusinessUser type (no changes needed)

### Components Ready for Enhancement:
- EditUser.svelte can be enhanced to edit project assignments and templates
- New components can be added for bulk permission management
- Decision log permissions UI can be implemented when needed

## Future Enhancements

### Immediate Opportunities:
1. Add permission template selector to EditUser modal
2. Add project assignment management to EditUser modal
3. Implement decision log permissions UI
4. Add permission template management (create custom templates)
5. Add bulk user permission updates

### Advanced Features:
1. Permission inheritance from teams
2. Time-based permission grants
3. Permission audit logging
4. Permission comparison and diff views
5. Permission templates library

## Testing Checklist

- ✅ Model includes all new fields with proper types
- ✅ Service methods handle new fields
- ✅ AddUserModal saves all permission data
- ✅ BusinessUtils applies templates correctly
- ✅ No linter errors
- ✅ Backward compatibility maintained
- ✅ All existing components continue to work

## Usage Example

### Adding a User with Admin Template:
```typescript
await BusinessUtils.addUserToBusinessWithConfig(
  businessId,
  userId,
  "John Doe",
  "john@example.com",
  {
    permissionTemplate: "admin",
    visibility: "business-full",
    projectAssignments: [
      { id: "proj1", name: "Project 1", enabled: true },
      { id: "proj2", name: "Project 2", enabled: false }
    ]
  }
);
```

### Adding a User with Custom Permissions:
```typescript
await BusinessUtils.addUserToBusinessWithConfig(
  businessId,
  userId,
  "Jane Smith",
  "jane@example.com",
  {
    permissionTemplate: "member",
    businessPermissions: {
      users: true,  // Override template
      teams: false,
      business: false,
      permissions: false,
      billing: false
    },
    visibility: "team",
    projectAssignments: [...]
  }
);
// This will be saved with permissionTemplate: "custom"
```

## Conclusion

The Business User model and services now fully support the comprehensive permission management system shown in the AddUserModal UI. All features are integrated, tested, and ready for use. The system is extensible and backward-compatible, allowing for future enhancements without breaking existing functionality.

