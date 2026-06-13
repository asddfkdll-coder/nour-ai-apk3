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

interface Relationship {
  characterId: string;
  characterName: string;
  level: number;
  mood: string;
  compatibility: number;
  lastInteraction: number;
}

const API_URL = 'http://localhost:3000/api/trpc';

const RELATIONSHIP_LEVELS = [
  { level: 0, name: 'غريب', color: '#999' },
  { level: 20, name: 'معارف', color: '#4a90e2' },
  { level: 40, name: 'أصدقاء', color: '#7ed321' },
  { level: 60, name: 'أصدقاء مقربين', color: '#f5a623' },
  { level: 80, name: 'أحبة', color: '#d0021b' },
  { level: 100, name: 'روح التوأم', color: '#9333ea' },
];

const MOODS = [
  { mood: 'سعيد', emoji: '😊', color: '#ffd700' },
  { mood: 'حزين', emoji: '😢', color: '#4a90e2' },
  { mood: 'غاضب', emoji: '😠', color: '#d0021b' },
  { mood: 'هادئ', emoji: '😌', color: '#7ed321' },
  { mood: 'متحمس', emoji: '🤩', color: '#f5a623' },
];

export default function RelationshipsScreen() {
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRelationships();
  }, []);

  const loadRelationships = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/relationships.getAll`);
      setRelationships(response.data);
    } catch (error) {
      console.error('Failed to load relationships:', error);
      Alert.alert('خطأ', 'فشل تحميل العلاقات');
    } finally {
      setLoading(false);
    }
  };

  const getRelationshipLevel = (level: number) => {
    return RELATIONSHIP_LEVELS.reduce((prev, curr) =>
      Math.abs(curr.level - level) < Math.abs(prev.level - level) ? curr : prev
    );
  };

  const getMoodEmoji = (mood: string) => {
    return MOODS.find((m) => m.mood === mood);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9333ea" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {relationships.map((rel) => {
        const relLevel = getRelationshipLevel(rel.level);
        const moodData = getMoodEmoji(rel.mood);

        return (
          <View key={rel.characterId} style={styles.relationshipCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.characterName}>{rel.characterName}</Text>
              <Text style={[styles.levelBadge, { backgroundColor: relLevel.color }]}>
                {relLevel.name}
              </Text>
            </View>

            {/* Relationship Level Progress */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>مستوى العلاقة</Text>
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${rel.level}%`,
                      backgroundColor: relLevel.color,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{rel.level}%</Text>
            </View>

            {/* Mood */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>المزاج الحالي</Text>
              <View style={styles.moodContainer}>
                <Text style={styles.moodEmoji}>{moodData?.emoji}</Text>
                <Text style={styles.moodText}>{rel.mood}</Text>
              </View>
            </View>

            {/* Compatibility */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>التوافق</Text>
              <View style={styles.compatibilityContainer}>
                {[...Array(5)].map((_, i) => (
                  <MaterialIcons
                    key={i}
                    name={i < Math.round(rel.compatibility / 20) ? 'favorite' : 'favorite-outline'}
                    size={24}
                    color={i < Math.round(rel.compatibility / 20) ? '#ff6b6b' : '#999'}
                  />
                ))}
              </View>
              <Text style={styles.compatibilityText}>{rel.compatibility}%</Text>
            </View>

            {/* Last Interaction */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>آخر تفاعل</Text>
              <Text style={styles.lastInteractionText}>
                {new Date(rel.lastInteraction).toLocaleDateString('ar-SA')}
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.actionButton}>
                <MaterialIcons name="chat" size={20} color="#9333ea" />
                <Text style={styles.actionButtonText}>دردشة</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <MaterialIcons name="history" size={20} color="#9333ea" />
                <Text style={styles.actionButtonText}>السجل</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <MaterialIcons name="info" size={20} color="#9333ea" />
                <Text style={styles.actionButtonText}>التفاصيل</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {relationships.length === 0 && (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="people" size={48} color="#9333ea" />
          <Text style={styles.emptyText}>لا توجد علاقات بعد</Text>
          <Text style={styles.emptySubtext}>ابدأ محادثة مع الشخصيات لبناء علاقات</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  relationshipCard: {
    backgroundColor: '#2a2a3e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  characterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  progressContainer: {
    height: 8,
    backgroundColor: '#1a1a2e',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  moodText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  compatibilityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  compatibilityText: {
    fontSize: 12,
    color: '#999',
  },
  lastInteractionText: {
    fontSize: 14,
    color: '#fff',
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  actionButtonText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#9333ea',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
  },
});
