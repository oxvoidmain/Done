// Settings mock data
export interface SettingsUser {
  id: number;
  name: string;
  selected: boolean;
}

export interface TeamMember {
  id: number;
  name: string;
}

export interface SettingsTeam {
  id: number;
  name: string;
  expanded: boolean;
  selected: boolean;
  members: TeamMember[];
}

export interface CurrentUser {
  fullName: string;
  email: string;
}

// Mock users for settings
export const settingsUsers: SettingsUser[] = [
  { id: 1, name: 'Jenny Armstrong', selected: false },
  { id: 2, name: 'Mark Dudder', selected: false },
  { id: 3, name: 'Derek Johnson', selected: false }
];

// Mock teams for settings
export const settingsTeams: SettingsTeam[] = [
  {
    id: 1,
    name: 'Owners Team',
    expanded: false,
    selected: false,
    members: []
  },
  {
    id: 2,
    name: 'Sales Team',
    expanded: false,
    selected: false,
    members: []
  },
  {
    id: 3,
    name: 'Marketing Team',
    expanded: true,
    selected: false,
    members: [
      { id: 1, name: 'Jenny Armstrong' },
      { id: 2, name: 'Mark Dudder' },
      { id: 3, name: 'Derek Johnson' }
    ]
  }
];

// Mock current user data
export const currentUser: CurrentUser = {
  fullName: 'James Dawson',
  email: 'jamesdawson@gmail.com'
};

// Utility functions for settings data
export function getSettingsUserById(userId: number): SettingsUser | undefined {
  return settingsUsers.find(user => user.id === userId);
}

export function getSettingsTeamById(teamId: number): SettingsTeam | undefined {
  return settingsTeams.find(team => team.id === teamId);
}

export function getTeamMemberById(teamId: number, memberId: number): TeamMember | undefined {
  const team = getSettingsTeamById(teamId);
  return team?.members.find(member => member.id === memberId);
}
