import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import axios from 'axios';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  level: number;
  soulPoints: number;
  conversationCount: number;
  favoriteCharacter: string;
}

const API_URL = 'http://localhost:3000/api/trpc';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/users.getProfile`);
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to load profile:', error);
      Alert.alert('خطأ', 'فشل تحميل الملف الشخصي');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9333ea" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error" size={48} color="#ff6b6b" />
        <Text style={styles.errorText}>فشل تحميل الملف الشخصي</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadProfile}>
          <Text style={styles.retryButtonText}>إعادة محاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <MaterialIcons name="person" size={64} color="#9333ea" />
        </View>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.email}>{profile.email}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialIcons name="star" size={32} color="#ffd700" />
          <Text style={styles.statValue}>{profile.level}</Text>
          <Text style={styles.statLabel}>المستوى</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="favorite" size={32} color="#ff6b6b" />
          <Text style={styles.statValue}>{profile.soulPoints}</Text>
          <Text style={styles.statLabel}>نقاط الروح</Text>
        </View>

        <View style={styles.statCard}>
          <MaterialIcons name="chat" size={32} color="#9333ea" />
          <Text style={styles.statValue}>{profile.conversationCount}</Text>
          <Text style={styles.statLabel}>محادثات</Text>
        </View>
      </View>

      {/* Favorite Character */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الشخصية المفضلة</Text>
        <View style={styles.favoriteCharacter}>
          <MaterialIcons name="favorite" size={24} color="#9333ea" />
          <Text style={styles.favoriteCharacterName}>{profile.favoriteCharacter}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الإجراءات</Text>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="edit" size={20} color="#9333ea" />
          <Text style={styles.actionButtonText}>تعديل الملف الشخصي</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="history" size={20} color="#9333ea" />
          <Text style={styles.actionButtonText}>سجل المحادثات</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="achievements" size={20} color="#9333ea" />
          <Text style={styles.actionButtonText}>الإنجازات</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="download" size={20} color="#9333ea" />
          <Text style={styles.actionButtonText}>تحميل البيانات</Text>
        </TouchableOpacity>
      </View>

      {/* Danger Zone */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.dangerButton}>
          <MaterialIcons name="delete" size={20} color="#ff6b6b" />
          <Text style={styles.dangerButtonText}>حذف الحساب</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  errorText: {
    marginTop: 16,
    color: '#ff6b6b',
    fontSize: 16,
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#9333ea',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#9333ea',
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#2a2a3e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#9333ea',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#999',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 20,
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#9333ea',
    marginVertical: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
  },
  section: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#2a2a3e',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  favoriteCharacter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  favoriteCharacterName: {
    marginLeft: 12,
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  actionButtonText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff6b6b',
  },
  dangerButtonText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: '500',
  },
});
