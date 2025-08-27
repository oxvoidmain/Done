export interface MockUser {
  name: string;
  avatar?: string;
  email?: string;
}

export const mockUsers: MockUser[] = [
  { name: 'John Doe', avatar: undefined },
  { name: 'Sarah Smith', avatar: undefined },
  { name: 'Mike Johnson', avatar: undefined },
  { name: 'Emma Wilson', avatar: undefined }
]; 