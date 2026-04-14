import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProps } from '../types/navigation';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen() {
  const navigation = useNavigation<NavigationProps>();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <Image 
          source={require('../../assets/images/image.png')} 
          style={styles.heroImage}
          resizeMode="contain" 
        />
        
        <Text style={styles.title}>Task<Text style={styles.titleAccent}>Streamliner</Text></Text>
        
        <Text style={styles.subtitle}>
          Offload chaos. Organize priorities. Peak efficiency.
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.primaryButtonText}>Sign Up</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton} 
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.secondaryButtonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollContent: { 
    paddingHorizontal: 24, 
    flexGrow: 1, 
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 600, // Web Fix
    alignSelf: 'center' // Web Fix
  },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heroImage: {
    width: 240,
    height: 240,
    marginBottom: 24,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  title: { fontSize: 38, fontWeight: '900', color: '#F8FAFC', textAlign: 'center', marginBottom: 12, letterSpacing: -1 },
  titleAccent: { color: '#8B5CF6' },
  subtitle: { 
    fontSize: 16, 
    color: '#94A3B8', 
    textAlign: 'center', 
    lineHeight: 24, 
    paddingHorizontal: 20,
    marginBottom: 40
  },
  buttonContainer: {},
  primaryButton: { backgroundColor: '#6366F1', padding: 18, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 16, shadowColor: '#6366F1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  primaryButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
  secondaryButton: { backgroundColor: '#1E293B', padding: 18, borderRadius: 16, borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
  secondaryButtonText: { color: '#F8FAFC', fontSize: 18, fontWeight: 'bold' },
});