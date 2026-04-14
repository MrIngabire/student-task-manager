import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ActivityIndicator, Alert, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProps } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { GeminiService } from '../services/geminiService';
import { TaskService } from '../services/taskService';
import { AITaskAnalysis } from '../types';
import { Ionicons } from '@expo/vector-icons';

export default function BrainDumpScreen() {
  const navigation = useNavigation<NavigationProps>();
  const { user } = useAuth();
  
  const [rawText, setRawText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedTask, setAnalyzedTask] = useState<AITaskAnalysis | null>(null);

  const handleAnalyze = async () => {
    if (!rawText.trim() || !user) return;
    
    setIsAnalyzing(true);
    try {
      const result = await GeminiService.analyzeTask({ raw_text: rawText, user_id: user.id });
      setAnalyzedTask(result);
    } catch (error) {
      Alert.alert('Analysis Failed', 'Could not process your thought. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveTask = async () => {
    if (!analyzedTask || !user) return;

    try {
      await TaskService.createTask(user.id, analyzedTask);
      setRawText('');
      setAnalyzedTask(null);
      navigation.navigate('Dashboard');
    } catch (error) {
      Alert.alert('Database Error', 'Failed to save the task.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: 10, paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerContainer}>
            <View style={styles.badge}>
              <Ionicons name="sparkles" size={16} color="#8B5CF6" />
              <Text style={styles.badgeText}>AI ASSISTANT</Text>
            </View>
            <Text style={styles.header}>Brain Dump</Text>
            <Text style={styles.subtitle}>Type whatever is on your mind, and AI will organize it into an actionable task.</Text>
          </View>

          {!analyzedTask ? (
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                multiline
                placeholder="e.g., I need to write a 5-page history paper on the French Revolution by next Friday..."
                placeholderTextColor="#475569"
                value={rawText}
                onChangeText={setRawText}
                editable={!isAnalyzing}
              />
              
              <TouchableOpacity 
                style={[styles.button, isAnalyzing && styles.buttonDisabled]} 
                onPress={handleAnalyze} 
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <View style={styles.processingRow}>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.buttonText}>Organizing...</Text>
                  </View>
                ) : (
                  <View style={styles.processingRow}>
                    <Ionicons name="flash" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Organize with AI</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.reviewCard}>
              <View style={styles.reviewHeaderRow}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.reviewHeader}>Task Organized</Text>
              </View>
              
              <View style={styles.dataBlock}>
                <Text style={styles.label}>TASK DETAILS</Text>
                <Text style={styles.dataRow}>TITLE: <Text style={styles.value}>{analyzedTask.title}</Text></Text>
                <Text style={styles.dataRow}>DUE DATE: <Text style={styles.value}>{analyzedTask.due_date}</Text></Text>
                <Text style={styles.dataRow}>CATEGORY: <Text style={styles.valueAccent}>{analyzedTask.eisenhower_category}</Text></Text>
                <Text style={styles.dataRow}>ENERGY REQUIRED: <Text style={styles.value}>{analyzedTask.energy_level_required}</Text></Text>
                <Text style={styles.dataRow}>EST. TIME: <Text style={styles.value}>{analyzedTask.estimated_minutes} min</Text></Text>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity style={[styles.actionBtn, styles.discardBtn]} onPress={() => setAnalyzedTask(null)}>
                  <Ionicons name="close" size={20} color="#EF4444" />
                  <Text style={styles.discardBtnText}>Discard</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.commitBtn]} onPress={handleSaveTask}>
                  <Ionicons name="save" size={20} color="#fff" />
                  <Text style={styles.commitBtnText}>Save Task</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollContent: { 
    paddingHorizontal: 24,
    width: '100%',
    maxWidth: 800, // Web Fix
    alignSelf: 'center' // Web Fix
  },
  headerContainer: { marginBottom: 32 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(139, 92, 246, 0.15)', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, alignSelf: 'flex-start', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(139, 92, 246, 0.3)' },
  badgeText: { color: '#8B5CF6', fontSize: 10, fontWeight: 'bold', marginLeft: 6, letterSpacing: 1 },
  header: { fontSize: 36, fontWeight: '900', color: '#F8FAFC', marginBottom: 8, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#94A3B8', lineHeight: 24 },
  inputWrapper: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  input: { backgroundColor: '#1E293B', borderRadius: 16, padding: 20, height: 180, textAlignVertical: 'top', borderWidth: 1, borderColor: '#334155', color: '#F8FAFC', fontSize: 16, marginBottom: 20 },
  button: { backgroundColor: '#8B5CF6', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#8B5CF6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  buttonDisabled: { backgroundColor: '#334155', shadowOpacity: 0 },
  processingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },
  reviewCard: { backgroundColor: '#1E293B', padding: 24, borderRadius: 20, borderWidth: 1, borderColor: '#334155', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20 },
  reviewHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  reviewHeader: { fontSize: 20, fontWeight: '900', color: '#F8FAFC' },
  dataBlock: { backgroundColor: '#0F172A', padding: 16, borderRadius: 12, marginBottom: 24 },
  label: { fontSize: 11, color: '#64748B', fontWeight: 'bold', letterSpacing: 1.5, marginBottom: 12 },
  dataRow: { fontSize: 14, color: '#94A3B8', marginBottom: 8 },
  value: { color: '#F8FAFC', fontWeight: 'bold' },
  valueAccent: { color: '#38BDF8', fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  discardBtn: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#EF4444' },
  discardBtnText: { color: '#EF4444', fontWeight: 'bold' },
  commitBtn: { backgroundColor: '#10B981', shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  commitBtnText: { color: '#fff', fontWeight: 'bold' }
});