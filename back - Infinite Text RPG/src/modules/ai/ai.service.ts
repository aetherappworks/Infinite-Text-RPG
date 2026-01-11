import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAI } from 'openai';

@Injectable()
export class AIService {
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async generateNarration(params: {
    scenario: string;
    currentState: Record<string, any>;
    narrativeHistory: string[];
    action: string;
  }) {
    const { scenario, currentState, narrativeHistory, action } = params;

    const systemPrompt = this.buildSystemPrompt(scenario);
    const userPrompt = this.buildUserPrompt(
      scenario,
      currentState,
      narrativeHistory,
      action,
    );

    try {
      const response = await this.openai.chat.completions.create({
        model: this.configService.get<string>('AI_MODEL') || 'gpt-4o-mini',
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
        throw new BadRequestException('Failed to generate narration');
      }

      // Parse response (narration + JSON state changes)
      const result = this.parseResponse(content);

      return result;
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new BadRequestException(
        'Failed to generate game narration from AI',
      );
    }
  }

  private buildSystemPrompt(scenario: string): string {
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

  private buildUserPrompt(
    scenario: string,
    currentState: Record<string, any>,
    narrativeHistory: string[],
    action: string,
  ): string {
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

  private parseResponse(content: string): any {
    try {
      // Find JSON part (assumes it's at the end)
      const jsonMatch = content.match(/\{[\s\S]*\}$/);

      if (!jsonMatch) {
        // If no JSON found, create default with fallback actions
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
    } catch (error) {
      console.error('Error parsing AI response:', error);
      // Return safe defaults
      return {
        narration: content,
        healthChange: 0,
        itemFound: null,
        locationChange: null,
        nextActions: this.getDefaultActions(),
      };
    }
  }

  private getDefaultActions(): string[] {
    return [
      'Look around carefully',
      'Move forward cautiously',
      'Check your inventory',
      'Rest and gather strength',
    ];
  }

  parseStateChanges(aiResponse: any) {
    return {
      healthChange: aiResponse.healthChange || 0,
      itemFound: aiResponse.itemFound || null,
      locationChange: aiResponse.locationChange || null,
      nextActions: aiResponse.nextActions || this.getDefaultActions(),
    };
  }
}
