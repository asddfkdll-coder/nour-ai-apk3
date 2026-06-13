import axios from 'axios';
import { Platform } from 'react-native';

const API_URL = 'http://localhost:3000/api/trpc';

export interface AIResponse {
  text: string;
  confidence?: number;
  timestamp: number;
}

export interface ImageGenerationRequest {
  prompt: string;
  characterId?: string;
  style?: string;
}

export interface ImageGenerationResponse {
  url: string;
  localPath?: string;
  timestamp: number;
}

export interface VoiceTranscriptionRequest {
  audioPath: string;
  language?: string;
}

export interface VoiceTranscriptionResponse {
  text: string;
  language?: string;
  confidence?: number;
}

export interface TextToSpeechRequest {
  text: string;
  characterId?: string;
  speed?: number;
  emotion?: string;
}

export interface TextToSpeechResponse {
  audioPath: string;
  duration: number;
  timestamp: number;
}

class AIIntegrationService {
  private baseURL: string;
  private isOnline: boolean = true;

  constructor() {
    this.baseURL = API_URL;
  }

  /**
   * Generate AI response for a message
   */
  async generateResponse(
    message: string,
    characterId: string,
    conversationHistory?: Array<{ role: string; content: string }>
  ): Promise<AIResponse> {
    try {
      const response = await axios.post(`${this.baseURL}/conversations.generateResponse`, {
        characterId,
        message,
        history: conversationHistory,
      });

      return {
        text: response.data.response,
        confidence: response.data.confidence,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Failed to generate AI response:', error);
      throw new Error('فشل توليد الرد الذكي');
    }
  }

  /**
   * Generate image based on prompt
   */
  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      const response = await axios.post(`${this.baseURL}/conversations.generateImage`, {
        prompt: request.prompt,
        characterId: request.characterId,
        style: request.style,
      });

      return {
        url: response.data.url,
        localPath: response.data.localPath,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Failed to generate image:', error);
      throw new Error('فشل توليد الصورة');
    }
  }

  /**
   * Transcribe audio to text
   */
  async transcribeAudio(request: VoiceTranscriptionRequest): Promise<VoiceTranscriptionResponse> {
    try {
      const formData = new FormData();
      formData.append('audio', {
        uri: request.audioPath,
        type: 'audio/wav',
        name: 'audio.wav',
      } as any);

      if (request.language) {
        formData.append('language', request.language);
      }

      const response = await axios.post(
        `${this.baseURL}/conversations.transcribeAudio`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        text: response.data.text,
        language: response.data.language,
        confidence: response.data.confidence,
      };
    } catch (error) {
      console.error('Failed to transcribe audio:', error);
      throw new Error('فشل تحويل الصوت إلى نص');
    }
  }

  /**
   * Convert text to speech
   */
  async textToSpeech(request: TextToSpeechRequest): Promise<TextToSpeechResponse> {
    try {
      const response = await axios.post(`${this.baseURL}/ai.textToSpeech`, {
        text: request.text,
        characterId: request.characterId,
        speed: request.speed || 1.0,
        emotion: request.emotion,
      });

      return {
        audioPath: response.data.audioPath,
        duration: response.data.duration,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Failed to convert text to speech:', error);
      throw new Error('فشل تحويل النص إلى صوت');
    }
  }

  /**
   * Check if AI services are available
   */
  async checkAIServices(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseURL}/health`, {
        timeout: 5000,
      });
      this.isOnline = response.status === 200;
      return this.isOnline;
    } catch (error) {
      console.warn('AI services not available:', error);
      this.isOnline = false;
      return false;
    }
  }

  /**
   * Get AI services status
   */
  getStatus(): {
    isOnline: boolean;
    lastCheck: number;
  } {
    return {
      isOnline: this.isOnline,
      lastCheck: Date.now(),
    };
  }

  /**
   * Analyze sentiment of text
   */
  async analyzeSentiment(text: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    score: number;
  }> {
    try {
      const response = await axios.post(`${this.baseURL}/ai.analyzeSentiment`, {
        text,
      });

      return {
        sentiment: response.data.sentiment,
        score: response.data.score,
      };
    } catch (error) {
      console.error('Failed to analyze sentiment:', error);
      throw new Error('فشل تحليل المشاعر');
    }
  }

  /**
   * Extract entities from text
   */
  async extractEntities(text: string): Promise<Array<{
    entity: string;
    type: string;
    confidence: number;
  }>> {
    try {
      const response = await axios.post(`${this.baseURL}/ai.extractEntities`, {
        text,
      });

      return response.data.entities;
    } catch (error) {
      console.error('Failed to extract entities:', error);
      throw new Error('فشل استخراج الكيانات');
    }
  }

  /**
   * Get character personality analysis
   */
  async analyzeCharacterPersonality(characterId: string): Promise<{
    traits: string[];
    personality: string;
    compatibility: number;
  }> {
    try {
      const response = await axios.get(`${this.baseURL}/characters.getPersonality`, {
        params: { characterId },
      });

      return {
        traits: response.data.traits,
        personality: response.data.personality,
        compatibility: response.data.compatibility,
      };
    } catch (error) {
      console.error('Failed to analyze character personality:', error);
      throw new Error('فشل تحليل شخصية الشخصية');
    }
  }
}

export const aiIntegration = new AIIntegrationService();
