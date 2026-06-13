import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Modal,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import axios from 'axios';
import { useAI } from '../hooks/useAI';
import { imageCache } from '../services/imageCache';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  imageUrl?: string;
  audioUrl?: string;
}

interface Character {
  id: string;
  name: string;
  avatar: string;
}

const API_URL = 'http://localhost:3000/api/trpc';

export default function ChatScreenEnhanced() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const { aiStatus, generateResponse, generateImage } = useAI();

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      const response = await axios.get(`${API_URL}/characters.getAll`);
      setCharacters(response.data);
      if (response.data.length > 0) {
        setSelectedCharacter(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to load characters:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !selectedCharacter) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      // Generate AI response
      const aiResponse = await generateResponse(
        inputText,
        selectedCharacter.id,
        messages.map((m) => ({ role: m.role, content: m.content }))
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse.text,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'عذراً، حدث خطأ في الاتصال. يرجى المحاولة لاحقاً.',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const generateImageForChat = async () => {
    if (!selectedCharacter || !inputText.trim()) return;

    setGeneratingImage(true);
    try {
      const imageResponse = await generateImage({
        prompt: inputText,
        characterId: selectedCharacter.id,
      });

      const imageMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `تم توليد صورة: ${inputText}`,
        timestamp: Date.now(),
        imageUrl: imageResponse.localPath || imageResponse.url,
      };

      setMessages((prev) => [...prev, imageMessage]);
      setInputText('');
      setShowImageModal(false);
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('فشل توليد الصورة');
    } finally {
      setGeneratingImage(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.role === 'user' ? styles.userMessage : styles.assistantMessage,
      ]}
    >
      {item.imageUrl && (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.messageImage}
          onError={(error) => console.error('Image load error:', error)}
        />
      )}
      <Text
        style={[
          styles.messageText,
          item.role === 'user' ? styles.userText : styles.assistantText,
        ]}
      >
        {item.content}
      </Text>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* AI Status Indicator */}
      <View style={styles.statusBar}>
        <View
          style={[
            styles.statusIndicator,
            { backgroundColor: aiStatus ? '#7ed321' : '#ff6b6b' },
          ]}
        />
        <Text style={styles.statusText}>
          {aiStatus ? 'خدمات AI متاحة' : 'خدمات AI غير متاحة'}
        </Text>
      </View>

      {/* Character Selector */}
      <View style={styles.characterSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {characters.map((char) => (
            <TouchableOpacity
              key={char.id}
              style={[
                styles.characterButton,
                selectedCharacter?.id === char.id && styles.characterButtonActive,
              ]}
              onPress={() => setSelectedCharacter(char)}
            >
              <Text style={styles.characterName}>{char.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="chat" size={48} color="#9333ea" />
            <Text style={styles.emptyText}>ابدأ محادثة مع {selectedCharacter?.name}</Text>
          </View>
        }
      />

      {/* Input Container */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="اكتب رسالتك..."
          placeholderTextColor="#999"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.iconButton, !aiStatus && styles.iconButtonDisabled]}
          onPress={() => setShowImageModal(true)}
          disabled={!aiStatus}
        >
          <MaterialIcons name="image" size={24} color="#9333ea" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.sendButton, loading && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={loading || !inputText.trim()}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <MaterialIcons name="send" size={24} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Image Generation Modal */}
      <Modal
        visible={showImageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>توليد صورة</Text>
              <TouchableOpacity onPress={() => setShowImageModal(false)}>
                <MaterialIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>
              وصف الصورة التي تريد توليدها
            </Text>

            <TextInput
              style={styles.imagePromptInput}
              placeholder="مثال: فتاة جميلة بشعر أسود..."
              placeholderTextColor="#999"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={200}
            />

            <TouchableOpacity
              style={[
                styles.generateButton,
                generatingImage && styles.generateButtonDisabled,
              ]}
              onPress={generateImageForChat}
              disabled={generatingImage}
            >
              {generatingImage ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialIcons name="image" size={20} color="#fff" />
                  <Text style={styles.generateButtonText}>توليد الصورة</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#2a2a3e',
    borderBottomWidth: 1,
    borderBottomColor: '#9333ea',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  characterSelector: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#9333ea',
  },
  characterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#2a2a3e',
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  characterButtonActive: {
    backgroundColor: '#9333ea',
  },
  characterName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  messageContainer: {
    marginVertical: 8,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
  },
  messageText: {
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    backgroundColor: '#9333ea',
    color: '#fff',
  },
  assistantText: {
    backgroundColor: '#2a2a3e',
    color: '#fff',
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 16,
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#9333ea',
    backgroundColor: '#1a1a2e',
  },
  input: {
    flex: 1,
    backgroundColor: '#2a2a3e',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    maxHeight: 100,
  },
  iconButton: {
    backgroundColor: '#2a2a3e',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  iconButtonDisabled: {
    opacity: 0.5,
  },
  sendButton: {
    backgroundColor: '#9333ea',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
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
  modalDescription: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 12,
  },
  imagePromptInput: {
    backgroundColor: '#2a2a3e',
    color: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  generateButton: {
    flexDirection: 'row',
    backgroundColor: '#9333ea',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  generateButtonDisabled: {
    opacity: 0.5,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
