import { supabase } from './supabase'; // <-- FIXED IMPORT PATH

export const ProfileService = {
  async getPeakHours(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('peak_start, peak_end')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching peak hours:', error);
      return null;
    }
    return data || { peak_start: 8, peak_end: 12 }; // Default: Morning Block
  },

  async updatePeakHours(userId: string, startHour: number, endHour: number) {
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: userId, peak_start: startHour, peak_end: endHour });

    if (error) throw error;
  }
};