export type UserRole = 'admin' | 'manager' | 'member';

export interface Profile {
  id: string; // references auth.users
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  role: UserRole;
  phone: string | null;
  address: string | null;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  created_at: string;
  updated_at: string;
}

export interface Board {
  id: string;
  title: string;
  description: string | null;
  owner_id: string | null; // references profiles.id
  created_at: string;
  updated_at: string;
}

export interface BoardColumn {
  id: string;
  board_id: string;
  name: string;
  position: number;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  board_id: string;
  column_id: string;
  title: string;
  description: string | null; // Rich text HTML or JSON
  priority: TaskPriority;
  assigned_to: string[]; // Array of Profile IDs
  due_date: string | null;
  position: number;
  labels: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type ActivityType = 'comment' | 'update' | 'create' | 'move';

export interface TaskActivity {
  id: string;
  task_id: string;
  user_id: string | null;
  type: ActivityType;
  content: string | null;
  created_at: string;
  
  // Joins
  user?: Profile; 
}
