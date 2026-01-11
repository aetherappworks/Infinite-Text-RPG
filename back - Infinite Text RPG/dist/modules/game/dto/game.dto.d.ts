export declare class StartGameDto {
    scenario: string;
}
export declare class GameActionDto {
    sessionId: string;
    action: string;
}
export declare class GameResponseDto {
    narration: string;
    newState: Record<string, any>;
    energyRemaining: number;
    nextActions?: string[];
}
