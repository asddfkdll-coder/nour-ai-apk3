import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import axios from 'axios';

interface Memory {
  id: string;
  text: string;
  importance: number;
  createdAt: number;
  characterId: string;
}

const API_URL = 'http://localhost:3000/api/trpc';

export default function MemoriesScreen() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newMemory, setNewMemory] = useState('');
  const [importance, setImportance] = useState(5);

  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/memories.getAll`);
      setMemories(response.data);
    } catch (error) {
      console.error('Failed to load memories:', error);
      Alert.alert('خطأ', 'فشل تحميل الذكريات');
    } finally {
      setLoading(false);
    }
  };

  const addMemory = async () => {
    if (!newMemory.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال الذاكرة');
      return;
    }

    try {
      await axios.post(`${API_URL}/memories.create`, {
        text: newMemory,
        importance,
      });

      setNewMemory('');
      setImportance(5);
      setModalVisible(false);
      loadMemories();
      Alert.alert('نجاح', 'تم إضافة الذاكرة بنجاح');
    } catch (error) {
      console.error('Failed to add memory:', error);
      Alert.alert('خطأ', 'فشل إضافة الذاكرة');
    }
  };

  const deleteMemory = async (id: string) => {
    Alert.alert('حذف الذاكرة', 'هل أنت متأكد من حذف هذه الذاكرة؟', [
      { text: 'إلغاء', onPress: () => {}, style: 'cancel' },
      {
        text: 'حذف',
        onPress: async () => {
          try {
            await axios.post(`${API_URL}/memories.delete`, { id });
            loadMemories();
            Alert.alert('نجاح', 'تم حذف الذاكرة بنجاح');
          } catch (error) {
            Alert.alert('خطأ', 'فشل حذف الذاكرة');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const renderMemory = ({ item }: { item: Memory }) => (
    <View style={styles.memoryCard}>
      <View style={styles.memoryHeader}>
        <View style={styles.importanceContainer}>
          {[...Array(5)].map((_, i) => (
            <MaterialIcons
              key={i}
              name={i < item.importance ? 'star' : 'star-outline'}
              size={16}
              color={i < item.importance ? '#ffd700' : '#999'}
            />
          ))}
        </View>
        <TouchableOpacity onPress={() => deleteMemory(item.id)}>
          <MaterialIcons name="delete" size={20} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
      <Text style={styles.memoryText}>{item.text}</Text>
      <Text style={styles.memoryDate}>
        {new Date(item.createdAt).toLocaleDateString('ar-SA')}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9333ea" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={memories}
        renderItem={renderMemory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="lightbulb" size={48} color="#9333ea" />
            <Text style={styles.emptyText}>لا توجد ذكريات بعد</Text>
            <Text style={styles.emptySubtext}>أضف ذاكرة جديدة لتتذكرها الشخصية</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>إضافة ذاكرة جديدة</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.memoryInput}
              placeholder="اكتب الذاكرة..."
              placeholderTextColor="#999"
              value={newMemory}
              onChangeText={setNewMemory}
              multiline
              maxLength={500}
            />

            <View style={styles.importanceSection}>
              <Text style={styles.importanceLabel}>مستوى الأهمية</Text>
              <View style={styles.importanceSelector}>
                {[1, 2, 3, 4, 5].map((level) => (
                  <TouchableOpacity
                    key={level}
                    onPress={() => setImportance(level)}
                  >
                    <MaterialIcons
                      name={level <= importance ? 'star' : 'star-outline'}
                      size={32}
                      color={level <= importance ? '#ffd700' : '#999'}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.addButton} onPress={addMemory}>
              <Text style={styles.addButtonText}>إضافة الذاكرة</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
  listContainer: {
    padding: 12,
  },
  memoryCard: {
    backgroundColor: '#2a2a3e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  memoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  importanceContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  memoryText: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
    marginBottom: 8,
  },
  memoryDate: {
    fontSize: 12,
    color: '#999',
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
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#9333ea',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  memoryInput: {
    backgroundColor: '#2a2a3e',
    color: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  importanceSection: {
    marginBottom: 16,
  },
  importanceLabel: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  importanceSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  addButton: {
    backgroundColor: '#9333ea',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
