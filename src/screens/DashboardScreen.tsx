import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProps } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { TaskService } from '../services/taskService';
import { ProfileService } from '../services/profileService';
import { Task } from '../types';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  
  const [tasks, setTasks] = useState<Record<string, Task[]>>({
    DO_FIRST: [], SCHEDULE: [], DELEGATE: [], ELIMINATE: []
  });
  const [loading, setLoading] = useState(true);
  const [smartSuggestion, setSmartSuggestion] = useState<Task | null>(null);
  const [isPeakHour, setIsPeakHour] = useState(false);

  const fetchDashboardData = async () => {
    if (!user) return;
    try {
      // 1. Fetch Tasks
      const categorizedTasks = await TaskService.getTasksByEisenhower(user.id);
      setTasks(categorizedTasks);

      // 2. Fetch User's Peak Hours
      const profile = await ProfileService.getPeakHours(user.id);
      const currentHour = new Date().getHours();
      
      // 3. Energy-Based Scheduling Logic
      const peakActive = profile ? (currentHour >= profile.peak_start && currentHour < profile.peak_end) : false;
      setIsPeakHour(peakActive);

      // Flatten tasks to verify we have at least one task across the board
      const allTasks = [
        ...categorizedTasks.DO_FIRST, 
        ...categorizedTasks.SCHEDULE,
        ...categorizedTasks.DELEGATE 
      ];
      
      if (allTasks.length > 0) {
        if (peakActive) {
          // PEAK TIME: Focus strictly on DO_FIRST and SCHEDULE. Find a HIGH energy task.
          const peakPool = [...categorizedTasks.DO_FIRST, ...categorizedTasks.SCHEDULE];
          const highEnergyTask = peakPool.find(t => t.energy_level_required === 'HIGH');
          
          // Fallback to the first available task if no HIGH energy task exists
          setSmartSuggestion(highEnergyTask || peakPool[0] || allTasks[0]); 
        } else {
          // OFF-PEAK TIME: Put DELEGATE tasks at the FRONT of the line to knock out quick admin work!
          const offPeakPool = [
            ...categorizedTasks.DELEGATE, 
            ...categorizedTasks.SCHEDULE, 
            ...categorizedTasks.DO_FIRST
          ];
          const lowEnergyTask = offPeakPool.find(t => t.energy_level_required !== 'HIGH');
          
          // Fallback to the first available task if no low energy task exists
          setSmartSuggestion(lowEnergyTask || offPeakPool[0]);
        }
      } else {
        setSmartSuggestion(null);
      }

    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchDashboardData(); }, [user]));

  const renderTaskSection = (title: string, taskList: Task[], accentColor: string, icon: any) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={20} color={accentColor} />
        <Text style={[styles.sectionTitle, { color: accentColor }]}>{title} <Text style={styles.taskCount}>({taskList.length})</Text></Text>
      </View>
      {taskList.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyText}>No tasks here!</Text></View>
      ) : (
        taskList.map(task => (
          <TouchableOpacity 
            key={task.id} 
            style={[styles.taskCard, { borderLeftColor: accentColor, borderLeftWidth: 4 }]}
            onPress={() => navigation.navigate('TaskDetails', { taskId: task.id })}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.taskTitle} numberOfLines={1}>{task.title}</Text>
              <Text style={styles.taskMeta}>
                <Ionicons name="battery-half" size={12} color="#94A3B8" /> {task.energy_level_required}  •  {task.estimated_minutes}m
              </Text>
            </View>
            <View style={styles.scoreCircle}>
              <Text style={styles.scoreText}>{task.priority_score}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#8B5CF6" /></View>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Welcome, {user?.full_name?.split(' ')[0] || 'Student'}</Text>
            <Text style={styles.header}>My Dashboard</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={24} color="#94A3B8" />
          </TouchableOpacity>
        </View>
        
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* ENERGY-BASED SCHEDULING BANNER */}
          {smartSuggestion && (
            <TouchableOpacity 
              style={[styles.smartBanner, isPeakHour ? styles.smartBannerPeak : styles.smartBannerOff]}
              onPress={() => navigation.navigate('TaskDetails', { taskId: smartSuggestion.id })}
            >
              <View style={styles.bannerHeader}>
                <Ionicons name={isPeakHour ? "flash" : "leaf"} size={20} color={isPeakHour ? "#F59E0B" : "#10B981"} />
                <Text style={[styles.bannerTitle, { color: isPeakHour ? "#F59E0B" : "#10B981" }]}>
                  {isPeakHour ? "Peak Energy Window Active" : "Light Energy Recommended"}
                </Text>
              </View>
              <Text style={styles.bannerTaskTitle}>{smartSuggestion.title}</Text>
              <Text style={styles.bannerDesc}>
                {isPeakHour 
                  ? "It's your configured peak time! Tackle this high-complexity task now while your focus is sharp." 
                  : "Conserve your energy. Knock out this lighter task before your next peak session."}
              </Text>
            </TouchableOpacity>
          )}

          {renderTaskSection('Do First (Urgent & Important)', tasks.DO_FIRST, '#EF4444', 'flame')}
          {renderTaskSection('Schedule (Important)', tasks.SCHEDULE, '#3B82F6', 'calendar')}
          {renderTaskSection('Delegate (Urgent)', tasks.DELEGATE, '#F59E0B', 'git-network')}
          {renderTaskSection('Eliminate (Neither)', tasks.ELIMINATE, '#64748B', 'trash-bin')}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  innerContainer: { flex: 1, width: '100%', maxWidth: 800, alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 10, paddingBottom: 20 },
  greeting: { color: '#8B5CF6', fontSize: 14, fontWeight: '700', letterSpacing: 1, marginBottom: 4 },
  header: { fontSize: 32, fontWeight: '900', color: '#F8FAFC' },
  settingsBtn: { padding: 8, backgroundColor: '#1E293B', borderRadius: 12, borderWidth: 1, borderColor: '#334155' },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 100 },
  
  smartBanner: { padding: 20, borderRadius: 20, marginBottom: 32, borderWidth: 1 },
  smartBannerPeak: { backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.3)' },
  smartBannerOff: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' },
  bannerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  bannerTitle: { fontSize: 14, fontWeight: 'bold', letterSpacing: 0.5 },
  bannerTaskTitle: { fontSize: 20, fontWeight: '900', color: '#F8FAFC', marginBottom: 8 },
  bannerDesc: { color: '#E2E8F0', fontSize: 14, lineHeight: 20 },

  section: { marginBottom: 32 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold' },
  taskCount: { color: '#64748B', fontWeight: 'normal' },
  emptyCard: { backgroundColor: 'rgba(30, 41, 59, 0.5)', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#1E293B', borderStyle: 'dashed' },
  emptyText: { color: '#94A3B8', fontStyle: 'italic', fontSize: 14 },
  taskCard: { backgroundColor: '#1E293B', padding: 18, borderRadius: 12, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  taskTitle: { fontSize: 16, fontWeight: '700', color: '#F8FAFC', marginBottom: 6 },
  taskMeta: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  scoreCircle: { backgroundColor: '#0F172A', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  scoreText: { color: '#8B5CF6', fontWeight: 'bold', fontSize: 12 }
});