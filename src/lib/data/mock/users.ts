export interface MockUser {
  id: string;
  name: string;
  avatar?: string;
  email?: string;
  role?: string;
  department?: string;
}

export const mockUsers: MockUser[] = [
  { 
    id: 'user-1', 
    name: 'John Doe', 
    avatar: undefined, 
    email: 'john.doe@company.com',
    role: 'Developer',
    department: 'Engineering'
  },
  { 
    id: 'user-2', 
    name: 'Sarah Smith', 
    avatar: undefined, 
    email: 'sarah.smith@company.com',
    role: 'Designer',
    department: 'Design'
  },
  { 
    id: 'user-3', 
    name: 'Mike Johnson', 
    avatar: undefined, 
    email: 'mike.johnson@company.com',
    role: 'Product Manager',
    department: 'Product'
  },
  { 
    id: 'user-4', 
    name: 'Emma Wilson', 
    avatar: undefined, 
    email: 'emma.wilson@company.com',
    role: 'QA Engineer',
    department: 'Engineering'
  },
  { 
    id: 'user-5', 
    name: 'David Lee', 
    avatar: undefined, 
    email: 'david.lee@company.com',
    role: 'Technical Writer',
    department: 'Documentation'
  },
  { 
    id: 'user-6', 
    name: 'Lisa Chen', 
    avatar: undefined, 
    email: 'lisa.chen@company.com',
    role: 'Developer',
    department: 'Engineering'
  },
  { 
    id: 'user-7', 
    name: 'Chris Miller', 
    avatar: undefined, 
    email: 'chris.miller@company.com',
    role: 'DevOps Engineer',
    department: 'Engineering'
  },
  { 
    id: 'user-8', 
    name: 'Alex Rodriguez', 
    avatar: undefined, 
    email: 'alex.rodriguez@company.com',
    role: 'Developer',
    department: 'Engineering'
  },
  { 
    id: 'user-9', 
    name: 'Maria Garcia', 
    avatar: undefined, 
    email: 'maria.garcia@company.com',
    role: 'QA Engineer',
    department: 'Engineering'
  },
  { 
    id: 'user-10', 
    name: 'Angela', 
    avatar: undefined, 
    email: 'angela@company.com',
    role: 'HR Manager',
    department: 'Human Resources'
  },
  { 
    id: 'user-11', 
    name: 'Fred', 
    avatar: undefined, 
    email: 'fred@company.com',
    role: 'Legal Counsel',
    department: 'Legal'
  },
  { 
    id: 'user-12', 
    name: 'Tom Wilson', 
    avatar: undefined, 
    email: 'tom.wilson@company.com',
    role: 'HR Specialist',
    department: 'Human Resources'
  },
  { 
    id: 'user-13', 
    name: 'Jennifer Brown', 
    avatar: undefined, 
    email: 'jennifer.brown@company.com',
    role: 'HR Coordinator',
    department: 'Human Resources'
  },
  { 
    id: 'user-14', 
    name: 'Robert Davis', 
    avatar: undefined, 
    email: 'robert.davis@company.com',
    role: 'HR Assistant',
    department: 'Human Resources'
  }
]; 