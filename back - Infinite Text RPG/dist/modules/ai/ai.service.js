"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const openai_1 = require("openai");
let AIService = class AIService {
    configService;
    openai;
    constructor(configService) {
        this.configService = configService;
        this.openai = new openai_1.OpenAI({
            apiKey: this.configService.get('OPENAI_API_KEY'),
        });
    }
    async generateNarration(params) {
        const { scenario, currentState, narrativeHistory, action } = params;
        const systemPrompt = this.buildSystemPrompt(scenario);
        const userPrompt = this.buildUserPrompt(scenario, currentState, narrativeHistory, action);
        try {
            const response = await this.openai.chat.completions.create({
                model: this.configService.get('AI_MODEL') || 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt,
                    },
                    {
                        role: 'user',
                        content: userPrompt,
                    },
                ],
                temperature: 0.8,
                max_tokens: 500,
            });
            const content = response.choices[0].message.content;
            if (!content) {
                throw new common_1.BadRequestException('Failed to generate narration');
            }
            const result = this.parseResponse(content);
            return result;
        }
        catch (error) {
            console.error('OpenAI API Error:', error);
            throw new common_1.BadRequestException('Failed to generate game narration from AI');
        }
    }
    buildSystemPrompt(scenario) {
        return `You are an immersive RPG Game Master in the ${scenario} universe. Your role is to:
1. Create engaging, detailed narratives based on the player's action
2. Respond with realistic consequences
3. Maintain narrative consistency with the game state
4. Be creative but always stay true to the scenario theme
5. Always suggest 4 realistic next actions the player can take

IMPORTANT: After your narration, always include a JSON object on a new line:
{
  "healthChange": 0,
  "itemFound": null,
  "locationChange": "optional new location",
  "nextActions": [
    "Action 1 description (concise, 5-10 words)",
    "Action 2 description",
    "Action 3 description",
    "Action 4 description"
  ]
}

Use negative numbers for health loss, positive for health gain. Items can be strings or null.
NextActions should be thematic and varied (combat, exploration, interaction, etc).`;
    }
    buildUserPrompt(scenario, currentState, narrativeHistory, action) {
        const recentHistory = narrativeHistory.slice(-3).join(' | ');
        return `
SCENARIO: ${scenario}

CURRENT STATE:
- Health: ${currentState.health}
- Location: ${currentState.location}
- Inventory: ${JSON.stringify(currentState.inventory)}

RECENT ACTIONS: ${recentHistory || 'None (game start)'}

PLAYER ACTION: "${action}"

Respond with the narration of what happens, then provide the JSON state changes.`;
    }
    parseResponse(content) {
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}$/);
            if (!jsonMatch) {
                return {
                    narration: content.trim(),
                    healthChange: 0,
                    itemFound: null,
                    locationChange: null,
                    nextActions: this.getDefaultActions(),
                };
            }
            const jsonStr = jsonMatch[0];
            const narration = content.substring(0, content.lastIndexOf('{')).trim();
            const stateChanges = JSON.parse(jsonStr);
            return {
                narration,
                healthChange: stateChanges.healthChange || 0,
                itemFound: stateChanges.itemFound || null,
                locationChange: stateChanges.locationChange || null,
                nextActions: Array.isArray(stateChanges.nextActions) && stateChanges.nextActions.length >= 4
                    ? stateChanges.nextActions.slice(0, 4)
                    : this.getDefaultActions(),
            };
        }
        catch (error) {
            console.error('Error parsing AI response:', error);
            return {
                narration: content,
                healthChange: 0,
                itemFound: null,
                locationChange: null,
                nextActions: this.getDefaultActions(),
            };
        }
    }
    getDefaultActions() {
        return [
            'Look around carefully',
            'Move forward cautiously',
            'Check your inventory',
            'Rest and gather strength',
        ];
    }
    parseStateChanges(aiResponse) {
        return {
            healthChange: aiResponse.healthChange || 0,
            itemFound: aiResponse.itemFound || null,
            locationChange: aiResponse.locationChange || null,
            nextActions: aiResponse.nextActions || this.getDefaultActions(),
        };
    }
};
exports.AIService = AIService;
exports.AIService = AIService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AIService);
//# sourceMappingURL=ai.service.js.map