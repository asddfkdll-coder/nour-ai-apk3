import { useState, useCallback, useEffect } from 'react';
import { aiIntegration, AIResponse, ImageGenerationRequest, ImageGenerationResponse } from '../services/aiIntegration';
import { imageCache } from '../services/imageCache';

export interface UseAIState {
  loading: boolean;
  error: string | null;
  data: any;
}

export const useAI = () => {
  const [aiStatus, setAIStatus] = useState<boolean>(false);

  // Check AI services on mount
  useEffect(() => {
    checkAIServices();
  }, []);

  const checkAIServices = useCallback(async () => {
    try {
      const isAvailable = await aiIntegration.checkAIServices();
      setAIStatus(isAvailable);
    } catch (error) {
      console.error('Failed to check AI services:', error);
      setAIStatus(false);
    }
  }, []);

  const generateResponse = useCallback(
    async (
      message: string,
      characterId: string,
      history?: Array<{ role: string; content: string }>
    ): Promise<AIResponse> => {
      try {
        const response = await aiIntegration.generateResponse(message, characterId, history);
        return response;
      } catch (error) {
        console.error('Failed to generate response:', error);
        throw error;
      }
    },
    []
  );

  const generateImage = useCallback(
    async (request: ImageGenerationRequest): Promise<ImageGenerationResponse> => {
      try {
        const response = await aiIntegration.generateImage(request);

        // Try to download and cache image
        if (response.url) {
          try {
            const localPath = await imageCache.getImage(response.url);
            response.localPath = localPath;
          } catch (cacheError) {
            console.warn('Failed to cache image:', cacheError);
            // Continue with remote URL if caching fails
          }
        }

        return response;
      } catch (error) {
        console.error('Failed to generate image:', error);
        throw error;
      }
    },
    []
  );

  const transcribeAudio = useCallback(
    async (audioPath: string, language?: string) => {
      try {
        const response = await aiIntegration.transcribeAudio({
          audioPath,
          language,
        });
        return response;
      } catch (error) {
        console.error('Failed to transcribe audio:', error);
        throw error;
      }
    },
    []
  );

  const textToSpeech = useCallback(
    async (text: string, characterId?: string, emotion?: string) => {
      try {
        const response = await aiIntegration.textToSpeech({
          text,
          characterId,
          emotion,
          speed: 1.0,
        });
        return response;
      } catch (error) {
        console.error('Failed to convert text to speech:', error);
        throw error;
      }
    },
    []
  );

  const analyzeSentiment = useCallback(async (text: string) => {
    try {
      const result = await aiIntegration.analyzeSentiment(text);
      return result;
    } catch (error) {
      console.error('Failed to analyze sentiment:', error);
      throw error;
    }
  }, []);

  const extractEntities = useCallback(async (text: string) => {
    try {
      const entities = await aiIntegration.extractEntities(text);
      return entities;
    } catch (error) {
      console.error('Failed to extract entities:', error);
      throw error;
    }
  }, []);

  return {
    aiStatus,
    checkAIServices,
    generateResponse,
    generateImage,
    transcribeAudio,
    textToSpeech,
    analyzeSentiment,
    extractEntities,
  };
};
