import { supabase } from './supabase';
import { Task, AITaskAnalysis } from '../types';

export class TaskService {
  static async createTask(userId: string, taskData: AITaskAnalysis): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert([
        {
          user_id: userId,
          title: taskData.title,
          description: taskData.description,
          due_date: taskData.due_date,
          estimated_minutes: taskData.estimated_minutes,
          priority_score: taskData.priority_score,
          eisenhower_category: taskData.eisenhower_category,
          energy_level_required: taskData.energy_level_required,
          status: 'PENDING'
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async getUserTasks(userId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('priority_score', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async getTaskById(taskId: string): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (error) throw error;
    return data;
  }

  static async updateTaskStatus(taskId: string, status: Task['status']): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', taskId);

    if (error) throw error;
  }

  static async deleteTask(taskId: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) throw error;
  }

  static async getTasksByEisenhower(userId: string): Promise<Record<string, Task[]>> {
    const tasks = await this.getUserTasks(userId);
    
    return {
      DO_FIRST: tasks.filter(t => t.eisenhower_category === 'DO_FIRST' && t.status === 'PENDING'),
      SCHEDULE: tasks.filter(t => t.eisenhower_category === 'SCHEDULE' && t.status === 'PENDING'),
      DELEGATE: tasks.filter(t => t.eisenhower_category === 'DELEGATE' && t.status === 'PENDING'),
      ELIMINATE: tasks.filter(t => t.eisenhower_category === 'ELIMINATE' && t.status === 'PENDING')
    };
  }
}