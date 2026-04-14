import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TaskDetailsRouteProp, NavigationProps } from '../types/navigation';
import { TaskService } from '../services/taskService';
import { Task } from '../types';
import { Ionicons } from '@expo/vector-icons';

export default function TaskDetailsScreen() {
  const route = useRoute<TaskDetailsRouteProp>();
  const navigation = useNavigation<NavigationProps>();
  const insets = useSafeAreaInsets();
  const { taskId } = route.params;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchTaskDetails();
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, 10);
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      const data = await TaskService.getTaskById(taskId);
      setTask(data);
    } catch (error) {
      Alert.alert('Error', 'Could not load task details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    try {
      await TaskService.updateTaskStatus(taskId, 'COMPLETED');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Update Failed', 'Could not mark task as completed.');
    }
  };

  // UPDATED: Cross-platform delete confirmation
  const handleDelete = async () => {
    if (Platform.OS === 'web') {
      // WEB BEHAVIOR: Use standard browser confirmation
      const confirmed = window.confirm('Are you sure you want to permanently delete this task?');
      if (confirmed) {
        try {
          await TaskService.deleteTask(taskId);
          navigation.goBack();
        } catch (error) {
          window.alert('Task could not be deleted.');
        }
      }
    } else {
      // MOBILE BEHAVIOR: Use native iOS/Android Alert
      Alert.alert('Delete Task', 'Are you sure you want to permanently delete this task?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await TaskService.deleteTask(taskId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Task could not be deleted.');
            }
          }
        }
      ]);
    }
  };

  if (loading || !task) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        // On web: position absolute fills the container so the browser handles scroll natively.
        // On native: flex:1 is sufficient.
        style={Platform.OS === 'web' ? styles.scrollViewWeb : styles.scrollViewNative}
      >
        <View style={styles.webWrapper}>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#94A3B8" />
            <Text style={styles.backButtonText}>Dashboard</Text>
          </TouchableOpacity>

          <Text style={styles.title}>{task.title}</Text>

          {task.description ? (
            <View style={styles.descBox}>
              <Text style={styles.description}>{task.description}</Text>
            </View>
          ) : null}

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <View style={styles.labelRow}>
                <Ionicons name="calendar-outline" size={18} color="#8B5CF6" />
                <Text style={styles.detailLabel}>DUE DATE</Text>
              </View>
              <Text style={styles.detailValue}>{task.due_date}</Text>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.labelRow}>
                <Ionicons name="hourglass-outline" size={18} color="#14B8A6" />
                <Text style={styles.detailLabel}>ESTIMATED TIME</Text>
              </View>
              <Text style={styles.detailValue}>{task.estimated_minutes} min</Text>
            </View>
            <View style={styles.detailRow}>
              <View style={styles.labelRow}>
                <Ionicons name="battery-half-outline" size={18} color="#F59E0B" />
                <Text style={styles.detailLabel}>ENERGY LEVEL</Text>
              </View>
              <Text style={styles.detailValue}>{task.energy_level_required}</Text>
            </View>
            <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
              <View style={styles.labelRow}>
                <Ionicons name="analytics-outline" size={18} color="#EF4444" />
                <Text style={styles.detailLabel}>PRIORITY SCORE</Text>
              </View>
              <Text style={styles.detailValue}>{task.priority_score}/100</Text>
            </View>
          </View>

          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.completeButton} onPress={handleMarkComplete}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.completeButtonText}>Mark as Completed</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Ionicons name="trash" size={20} color="#EF4444" />
              <Text style={styles.deleteButtonText}>Delete Task</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  // Web: position absolute fills the container exactly — browser handles scroll natively
  scrollViewWeb: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  } as any,
  // Native: flex:1 is all that's needed
  scrollViewNative: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 120,
  },
  webWrapper: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
    alignSelf: 'flex-start',
    padding: 8,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  backButtonText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#F8FAFC',
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  descBox: {
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  description: {
    fontSize: 16,
    color: '#E2E8F0',
    lineHeight: 24,
  },
  detailsCard: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#F8FAFC',
    fontWeight: '900',
  },
  actionContainer: {
    gap: 16,
  },
  completeButton: {
    backgroundColor: '#10B981',
    padding: 18,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  deleteButton: {
    backgroundColor: 'transparent',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EF4444',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
});