import { useCallback, useState } from 'react';
import { supabase } from '@/lib/supabase-client';

export interface AIDetectionResult {
  title: string;
  description: string;
  category: string;
  brand: string | null;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  estimatedValue: number | null;
  keyFeatures: string[];
  potentialFlaws: string[];
  confidence: number;
}

export function useAIRecognition() {
  const [recognizing, setRecognizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analyze product image with AI
  const analyzeProductImage = useCallback(
    async (imageUri: string): Promise<{ success: boolean; data?: AIDetectionResult; error?: string }> => {
      try {
        setError(null);
        setRecognizing(true);

        // Call Manus backend API for AI analysis
        const response = await fetch('/api/ai/analyze-product', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageUri,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to analyze image');
        }

        const result = await response.json();

        return {
          success: true,
          data: result as AIDetectionResult,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to recognize product';
        setError(message);
        console.error('[AI Recognition] Error:', err);
        return { success: false, error: message };
      } finally {
        setRecognizing(false);
      }
    },
    []
  );

  // Batch analyze multiple images
  const analyzeMultipleImages = useCallback(
    async (imageUris: string[]): Promise<{ success: boolean; results?: AIDetectionResult[]; error?: string }> => {
      try {
        setError(null);
        setRecognizing(true);

        const results: AIDetectionResult[] = [];

        for (const uri of imageUris) {
          const result = await analyzeProductImage(uri);
          if (result.success && result.data) {
            results.push(result.data);
          }
        }

        return { success: true, results };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to analyze images';
        setError(message);
        return { success: false, error: message };
      } finally {
        setRecognizing(false);
      }
    },
    [analyzeProductImage]
  );

  // Generate listing from AI detection
  const generateListing = useCallback(
    async (aiData: AIDetectionResult) => {
      try {
        setError(null);

        // Call backend to generate full listing
        const response = await fetch('/api/ai/generate-listing', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(aiData),
        });

        if (!response.ok) {
          throw new Error('Failed to generate listing');
        }

        const listing = await response.json();

        return { success: true, data: listing };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to generate listing';
        setError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  // Get pricing suggestions
  const getPricingSuggestions = useCallback(
    async (productData: Partial<AIDetectionResult>) => {
      try {
        setError(null);

        const response = await fetch('/api/pricing/suggestions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(productData),
        });

        if (!response.ok) {
          throw new Error('Failed to get pricing suggestions');
        }

        const suggestions = await response.json();

        return { success: true, data: suggestions };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to get pricing suggestions';
        setError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  return {
    recognizing,
    error,
    analyzeProductImage,
    analyzeMultipleImages,
    generateListing,
    getPricingSuggestions,
  };
}
