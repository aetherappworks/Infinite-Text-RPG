import { ImageService } from './image.service';
import { GameService } from '../game/game.service';
export declare class ImageController {
    private imageService;
    private gameService;
    constructor(imageService: ImageService, gameService: GameService);
    getSessionImage(user: any, sessionId: string, regenerate?: string): Promise<{
        message: string;
        sessionId: string;
        imageUrl: string;
        cached: boolean;
        prompt: string;
        generatedAt: string;
    }>;
    getCacheStats(): {
        totalCached: number;
        cacheDir: string;
        size: string;
    };
}
