import { ConfigService } from '@nestjs/config';
export declare class AIService {
    private configService;
    private openai;
    constructor(configService: ConfigService);
    generateNarration(params: {
        scenario: string;
        currentState: Record<string, any>;
        narrativeHistory: string[];
        action: string;
    }): Promise<any>;
    private buildSystemPrompt;
    private buildUserPrompt;
    private parseResponse;
    private getDefaultActions;
    parseStateChanges(aiResponse: any): {
        healthChange: any;
        itemFound: any;
        locationChange: any;
        nextActions: any;
    };
}
