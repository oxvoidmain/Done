# User Visibility System Implementation

## Overview

The user visibility system has been updated to properly handle the four visibility levels: `team`, `multi-team`, `business-read`, and `business-full`. This system controls what teams, tasks, and business information users can access based on their assigned visibility level.

## Visibility Levels

### 1. Team (`team`)
- **Access**: Users can only see their assigned teams
- **Use Case**: Regular team members with limited access
- **Default**: Yes, for new users

### 2. Multi-Team (`multi-team`)
- **Access**: Users can see their assigned teams + specifically selected teams
- **Use Case**: Cross-functional team members who need access to multiple teams
- **Requirements**: Must specify `visibleTeamIds` array

### 3. Business Read (`business-read`)
- **Access**: Users can view everything across the business but cannot edit
- **Use Case**: Stakeholders, executives, or auditors who need visibility
- **Permissions**: Read-only access to all business data

### 4. Business Full (`business-full`)
- **Access**: Users can view and act on everything across the business
- **Use Case**: Business administrators, primary owners
- **Requirements**: Must have all business permissions enabled

## Implementation Details

### Files Modified

1. **`src/lib/shared/components/settings/EditUser.svelte`**
   - Updated to use radio buttons instead of checkboxes for visibility selection
   - Added team selection functionality for multi-team visibility
   - Improved UI/UX for visibility management

2. **`src/lib/services/business/permissionService.ts`**
   - Added `canModifyUserVisibility()` - Check if user can modify another user's visibility
   - Added `canUserSeeTeam()` - Check team visibility based on user's visibility level
   - Added `canModifyTeamMembership()` - Check team modification permissions
   - Added `getUserVisibilityScope()` - Get user's effective visibility scope

3. **`src/lib/services/business/businessUtils.ts`**
   - Enhanced `updateUserVisibility()` with validation
   - Added `validateVisibilityChange()` - Comprehensive validation for visibility changes
   - Added `getAvailableTeamsForVisibility()` - Get teams available for selection

4. **`src/lib/services/business/businessService.ts`**
   - Added `updateUserVisibility()` - Dedicated visibility update method with logging
   - Added `getUsersByVisibility()` - Filter users by visibility level
   - Added `getAccessibleTeams()` - Get teams accessible to a user

### Key Features

#### Validation
- Multi-team visibility requires at least one team selection
- Business-full visibility requires all business permissions
- Primary owners cannot be downgraded to team-only visibility
- Team selections are validated against existing teams

#### Permission Checks
- Users cannot modify their own visibility (except through admin flows)
- Only primary owners and users with business permissions can modify visibility
- Visibility changes are logged for audit purposes

#### UI Improvements
- Radio button interface for mutually exclusive visibility selection
- Team selection panel for multi-team visibility
- Select all/clear functionality for team selection
- Real-time feedback on selected teams count

## Usage Examples

### Setting User Visibility

```typescript
// Set user to multi-team visibility
await BusinessUtils.updateUserVisibility(
  businessId,
  userId,
  'multi-team',
  ['team-1', 'team-2', 'team-3']
);

// Set user to business-read visibility
await BusinessUtils.updateUserVisibility(
  businessId,
  userId,
  'business-read'
);
```

### Checking Permissions

```typescript
// Check if user can see a specific team
const canSeeTeam = await PermissionService.canUserSeeTeam(
  businessId,
  userId,
  teamId
);

// Get user's visibility scope
const scope = await PermissionService.getUserVisibilityScope(
  businessId,
  userId
);
```

### Validation

```typescript
// Validate visibility change before applying
const validation = await BusinessUtils.validateVisibilityChange(
  businessId,
  userId,
  'multi-team',
  ['team-1', 'team-2']
);

if (!validation.isValid) {
  console.error(validation.error);
  return;
}
```

## Testing

A comprehensive test suite has been created in `src/lib/services/business/__tests__/visibility.test.ts` that covers:

- Visibility validation for all levels
- Permission checks for team access
- Visibility scope calculations
- Multi-team functionality
- Business-level permissions

## Security Considerations

1. **Access Control**: Visibility changes are restricted to authorized users only
2. **Validation**: All visibility changes are validated before application
3. **Audit Trail**: Visibility changes are logged for compliance
4. **Permission Consistency**: Business-full visibility automatically grants all permissions
5. **Ownership Protection**: Primary owners cannot be downgraded

## Migration Notes

- Existing users with undefined visibility will default to `team` level
- Multi-team users must have their `visibleTeamIds` properly set
- Business permissions should be reviewed when changing to business-level visibility
- Consider running validation on existing data to ensure consistency

## Future Enhancements

1. **Bulk Visibility Updates**: Allow updating multiple users at once
2. **Visibility Templates**: Predefined visibility configurations
3. **Time-based Visibility**: Temporary visibility changes
4. **Advanced Filtering**: More granular team selection options
5. **Analytics**: Visibility usage and impact reporting
