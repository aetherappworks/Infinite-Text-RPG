import { ConfigService } from '@nestjs/config';
export declare class ImageService {
    private configService;
    private cacheDir;
    private replicate;
    constructor(configService: ConfigService);
    getOrGenerateImage(sessionId: string, narration: string, scenario: string): Promise<{
        imageUrl: string;
        cached: boolean;
        prompt: string;
        generatedAt: string;
    }>;
    private getCachedImage;
    private cacheImage;
    private generateImageWithReplicate;
    private buildPrompt;
    clearExpiredCache(): Promise<number>;
    getCacheStats(): {
        totalCached: number;
        cacheDir: string;
        size: string;
    };
}
