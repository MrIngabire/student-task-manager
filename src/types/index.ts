export interface User {
  id: string;
  email: string;
  full_name: string;
  preferred_working_hours_start?: string;
  preferred_working_hours_end?: string;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  due_date: string;
  estimated_minutes: number;
  priority_score: number;
  eisenhower_category: 'DO_FIRST' | 'SCHEDULE' | 'DELEGATE' | 'ELIMINATE';
  energy_level_required: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
}

export interface Schedule {
  id: string;
  user_id: string;
  task_id: string;
  scheduled_date: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  is_completed: boolean;
  created_at: string;
}

export interface BrainDumpInput {
  raw_text: string;
  user_id: string;
}

export interface AITaskAnalysis {
  title: string;
  description?: string;
  due_date: string;
  estimated_minutes: number;
  priority_score: number;
  eisenhower_category: Task['eisenhower_category'];
  energy_level_required: Task['energy_level_required'];
  suggested_schedule?: string;
}