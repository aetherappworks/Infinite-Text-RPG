import { I18nService } from 'nestjs-i18n';
import { PrismaService } from 'src/database/prisma.service';
import { StartGameDto, GameActionDto } from './dto/game.dto';
import { AIService } from '../ai/ai.service';
import { EnergyService } from '../energy/energy.service';
export declare class GameService {
    private prisma;
    private aiService;
    private energyService;
    private i18n;
    constructor(prisma: PrismaService, aiService: AIService, energyService: EnergyService, i18n: I18nService);
    startGame(userId: string, startGameDto: StartGameDto, lang?: string): Promise<{
        sessionId: string;
        scenario: string;
        narration: any;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        nextActions: any;
        energyRemaining: number;
        message: string;
    }>;
    processAction(userId: string, gameActionDto: GameActionDto, lang?: string): Promise<{
        narration: any;
        newState: any;
        nextActions: any;
        energyRemaining: number;
        message: string;
    }>;
    getSessionState(userId: string, sessionId: string, lang?: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        scenario: string;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        narrativeHistory: string[];
        actionCount: number;
    }>;
    private generateStartingInventory;
}
