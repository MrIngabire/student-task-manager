import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { ProfileService } from '../services/profileService';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeBlock, setActiveBlock] = useState('MORNING');

  const TIME_BLOCKS = {
    MORNING: { label: 'Morning Peak', start: 8, end: 12, icon: 'partly-sunny', desc: '8:00 AM - 12:00 PM' },
    AFTERNOON: { label: 'Afternoon Push', start: 13, end: 17, icon: 'sunny', desc: '1:00 PM - 5:00 PM' },
    EVENING: { label: 'Night Owl', start: 18, end: 24, icon: 'moon', desc: '6:00 PM - 10:00 PM' },
  };

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;
    const data = await ProfileService.getPeakHours(user.id);
    if (data) {
      if (data.peak_start === 13) setActiveBlock('AFTERNOON');
      else if (data.peak_start === 18) setActiveBlock('EVENING');
      else setActiveBlock('MORNING');
    }
    setLoading(false);
  };

  const saveSettings = async (blockKey: keyof typeof TIME_BLOCKS) => {
    if (!user) return;
    setSaving(true);
    setActiveBlock(blockKey);
    const block = TIME_BLOCKS[blockKey];
    try {
      await ProfileService.updatePeakHours(user.id, block.start, block.end);
      Alert.alert('Saved', 'Your peak energy hours have been updated.');
    } catch (error) {
      Alert.alert('Error', 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color="#8B5CF6" /></View>;

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        style={Platform.OS === 'web' ? styles.scrollViewWeb : styles.scrollViewNative}
      >
        <View style={styles.webWrapper}>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#94A3B8" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Settings</Text>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="battery-charging" size={24} color="#F59E0B" />
              <Text style={styles.cardTitle}>Energy-Based Scheduling</Text>
            </View>
            <Text style={styles.cardDesc}>
              Select your peak productivity window. The AI will automatically prioritize high-complexity tasks during this time.
            </Text>

            {(Object.keys(TIME_BLOCKS) as Array<keyof typeof TIME_BLOCKS>).map((key) => {
              const block = TIME_BLOCKS[key];
              const isActive = activeBlock === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.blockBtn, isActive && styles.blockBtnActive]}
                  onPress={() => saveSettings(key)}
                  disabled={saving}
                >
                  <View style={styles.blockRow}>
                    <Ionicons name={block.icon as any} size={24} color={isActive ? '#F59E0B' : '#94A3B8'} />
                    <View>
                      <Text style={[styles.blockLabel, isActive && styles.blockLabelActive]}>{block.label}</Text>
                      <Text style={styles.blockTime}>{block.desc}</Text>
                    </View>
                  </View>
                  {isActive && <Ionicons name="checkmark-circle" size={24} color="#F59E0B" />}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity onPress={signOut} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out of TaskStreamliner</Text>
          </TouchableOpacity>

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
  // Web: position absolute fills the container so the browser handles scroll natively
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
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 32,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
  },
  cardDesc: {
    color: '#94A3B8',
    lineHeight: 22,
    marginBottom: 24,
  },
  blockBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 12,
  },
  blockBtnActive: {
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  blockLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E2E8F0',
    marginBottom: 4,
  },
  blockLabelActive: {
    color: '#F59E0B',
  },
  blockTime: {
    color: '#94A3B8',
    fontSize: 14,
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
});