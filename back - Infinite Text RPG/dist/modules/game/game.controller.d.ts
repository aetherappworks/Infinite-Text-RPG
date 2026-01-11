import { GameService } from './game.service';
import { StartGameDto, GameActionDto, GameResponseDto } from './dto/game.dto';
export declare class GameController {
    private readonly gameService;
    constructor(gameService: GameService);
    startGame(user: any, startGameDto: StartGameDto, lang?: string): Promise<{
        sessionId: string;
        scenario: string;
        narration: any;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        nextActions: any;
        energyRemaining: number;
        message: string;
    }>;
    performAction(user: any, gameActionDto: GameActionDto, lang?: string): Promise<GameResponseDto>;
    getSession(user: any, sessionId: string, lang?: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        scenario: string;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        narrativeHistory: string[];
        actionCount: number;
    }>;
}
