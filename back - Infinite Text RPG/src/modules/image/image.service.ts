import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface CacheEntry {
  imageUrl: string;
  prompt: string;
  generatedAt: string;
  expiresAt: string;
}

@Injectable()
export class ImageService {
  private cacheDir = path.join(process.cwd(), 'cache/images');
  private replicate: any;

  constructor(private configService: ConfigService) {
    // Create cache directory if it doesn't exist
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  /**
   * Generate or retrieve cached image for a scene/narrative
   * Lazy load: only generates when requested, then caches
   */
  async getOrGenerateImage(
    sessionId: string,
    narration: string,
    scenario: string,
  ): Promise<{
    imageUrl: string;
    cached: boolean;
    prompt: string;
    generatedAt: string;
  }> {
    // 1. Check cache first (LAZY LOAD)
    const cached = this.getCachedImage(sessionId);
    if (cached) {
      return {
        imageUrl: cached.imageUrl,
        cached: true,
        prompt: cached.prompt,
        generatedAt: cached.generatedAt,
      };
    }

    // 2. If not cached, generate new image
    const prompt = this.buildPrompt(narration, scenario);
    const imageUrl = await this.generateImageWithReplicate(prompt);

    // 3. Save to cache
    this.cacheImage(sessionId, imageUrl, prompt);

    return {
      imageUrl,
      cached: false,
      prompt,
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Get cached image if exists and not expired
   */
  private getCachedImage(sessionId: string): CacheEntry | null {
    const cacheFile = path.join(this.cacheDir, `${sessionId}.json`);

    try {
      if (fs.existsSync(cacheFile)) {
        const data = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));

        // Check if expired (24h)
        const expiresAt = new Date(data.expiresAt);
        if (expiresAt > new Date()) {
          return data;
        }

        // Delete expired cache
        fs.unlinkSync(cacheFile);
      }
    } catch (error) {
      console.error('Error reading cache:', error);
    }

    return null;
  }

  /**
   * Save image to cache
   */
  private cacheImage(sessionId: string, imageUrl: string, prompt: string): void {
    const cacheFile = path.join(this.cacheDir, `${sessionId}.json`);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24h expiry

    const cacheEntry: CacheEntry = {
      imageUrl,
      prompt,
      generatedAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    try {
      fs.writeFileSync(cacheFile, JSON.stringify(cacheEntry, null, 2));
    } catch (error) {
      console.error('Error writing cache:', error);
    }
  }

  /**
   * Generate image using Replicate API (Stable Diffusion)
   * Cost: ~$0.025 per image (lazy load = só paga quando solicita)
   */
  private async generateImageWithReplicate(prompt: string): Promise<string> {
    const apiKey = this.configService.get<string>('REPLICATE_API_KEY');

    if (!apiKey) {
      // Fallback: return placeholder URL if no API key
      console.warn(
        'REPLICATE_API_KEY not configured. Using placeholder image.',
      );
      return `https://via.placeholder.com/512x512?text=${encodeURIComponent(prompt.substring(0, 50))}`;
    }

    try {
      // Use Replicate API to generate image with Stable Diffusion
      const response = await axios.post(
        'https://api.replicate.com/v1/predictions',
        {
          version:
            'db21e45d3f7023abc9e46f0be655ce83d07aab4d82c94265dcc95ffb2de02081', // Stable Diffusion 3
          input: {
            prompt,
            num_inference_steps: 25,
            guidance_scale: 7.5,
            scheduler: 'DPMSolverMultistep',
          },
        },
        {
          headers: {
            Authorization: `Token ${apiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      // Poll for completion
      let prediction = response.data;
      const maxAttempts = 60;
      let attempts = 0;

      while (
        prediction.status !== 'succeeded' &&
        prediction.status !== 'failed' &&
        attempts < maxAttempts
      ) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1s
        attempts++;

        const pollResponse = await axios.get(
          `https://api.replicate.com/v1/predictions/${prediction.id}`,
          {
            headers: { Authorization: `Token ${apiKey}` },
          },
        );

        prediction = pollResponse.data;
      }

      if (prediction.status === 'succeeded' && prediction.output) {
        return prediction.output[0]; // Returns image URL
      }

      throw new BadRequestException(
        `Image generation failed: ${prediction.error || 'Unknown error'}`,
      );
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('Replicate API Error:', {
        status: axiosError.response?.status,
        data: axiosError.response?.data,
        message: axiosError.message,
      });

      throw new BadRequestException(
        'Failed to generate image. Please try again later.',
      );
    }
  }

  /**
   * Build optimized prompt for image generation
   * Extracts visual elements from narration
   */
  private buildPrompt(narration: string, scenario: string): string {
    const styleMap: Record<string, string> = {
      fantasy:
        'fantasy art, medieval, magic, detailed, high quality, painted',
      scifi:
        'sci-fi, futuristic, neon, cyberpunk, digital art, high detail',
      cyberpunk: 'cyberpunk, neon lights, dystopian, detailed, 2077',
      mystery: 'noir, detective, mystery, moody lighting, detailed',
    };

    const style = styleMap[scenario] || 'digital art, detailed';

    // Extract key visual elements from narration (first 100 chars)
    const narrativeSnippet = narration.substring(0, 100);

    // Combine: scenario style + narrative + quality modifiers
    return `${narrativeSnippet}. ${style}. Professional quality, trending on artstation, 8k, highly detailed`;
  }

  /**
   * Clear expired cache (run periodically)
   */
  async clearExpiredCache(): Promise<number> {
    let clearedCount = 0;

    try {
      const files = fs.readdirSync(this.cacheDir);

      for (const file of files) {
        const filePath = path.join(this.cacheDir, file);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

        if (new Date(data.expiresAt) < new Date()) {
          fs.unlinkSync(filePath);
          clearedCount++;
        }
      }
    } catch (error) {
      console.error('Error clearing expired cache:', error);
    }

    return clearedCount;
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { totalCached: number; cacheDir: string; size: string } {
    try {
      const files = fs.readdirSync(this.cacheDir);
      const totalSize = files.reduce((sum, file) => {
        const filePath = path.join(this.cacheDir, file);
        const stat = fs.statSync(filePath);
        return sum + stat.size;
      }, 0);

      const sizeInMB = (totalSize / 1024 / 1024).toFixed(2);

      return {
        totalCached: files.length,
        cacheDir: this.cacheDir,
        size: `${sizeInMB} MB`,
      };
    } catch (error) {
      console.error('Error getting cache stats:', error);
      return {
        totalCached: 0,
        cacheDir: this.cacheDir,
        size: '0 MB',
      };
    }
  }
}
