import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { PrismaService } from 'src/database/prisma.service';
import { StartGameDto, GameActionDto } from './dto/game.dto';
import { AIService } from '../ai/ai.service';
import { EnergyService } from '../energy/energy.service';

@Injectable()
export class GameService {
  constructor(
    private prisma: PrismaService,
    private aiService: AIService,
    private energyService: EnergyService,
    private i18n: I18nService,
  ) {}

  async startGame(userId: string, startGameDto: StartGameDto, lang: string = 'en') {
    // Validate user exists and has energy
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(
        await this.i18n.t('game.session.not_found', { lang }),
      );
    }

    if (user.energy < 1) {
      throw new BadRequestException(
        await this.i18n.t('game.action.error_no_energy', { lang }),
      );
    }

    // Generate starting inventory based on scenario
    const startingInventory = this.generateStartingInventory(startGameDto.scenario);

    // Create new game session
    const session = await this.prisma.gameSession.create({
      data: {
        userId,
        scenario: startGameDto.scenario,
        currentState: {
          health: 100,
          location: 'Starting Point',
          inventory: startingInventory,
          narrativeContext: `You enter the ${startGameDto.scenario} world...`,
        },
      },
    });

    // Generate initial narration with choices
    const aiResponse = await this.aiService.generateNarration({
      scenario: startGameDto.scenario,
      currentState: session.currentState as Record<string, any>,
      narrativeHistory: [],
      action: 'entered the world',
    });

    // Consume energy for starting the game
    const updatedUser = await this.energyService.consumeEnergy(userId, 1);

    return {
      sessionId: session.id,
      scenario: startGameDto.scenario,
      narration: aiResponse.narration,
      currentState: session.currentState,
      nextActions: aiResponse.nextActions || [],
      energyRemaining: updatedUser?.energy || 0,
      message: await this.i18n.t('game.session.created', { lang }),
    };
  }

  async processAction(userId: string, gameActionDto: GameActionDto, lang: string = 'en') {
    const { sessionId, action } = gameActionDto;

    // Validate session exists and belongs to user
    const session = await this.prisma.gameSession.findFirst({
      where: {
        id: sessionId,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException(
        await this.i18n.t('game.session.not_found', { lang }),
      );
    }

    // Check user has energy
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(
        await this.i18n.t('game.session.not_found', { lang }),
      );
    }

    if (user.energy < 1) {
      throw new BadRequestException(
        await this.i18n.t('game.action.error_no_energy', { lang }),
      );
    }

    // Generate AI response
    const aiResponse = await this.aiService.generateNarration({
      scenario: session.scenario,
      currentState: session.currentState as Record<string, any>,
      narrativeHistory: session.narrativeHistory,
      action,
    });

    // Parse AI response to get state changes
    const stateChanges = this.aiService.parseStateChanges(aiResponse);

    // Update session state
    const currentStateObj = session.currentState as any;
    const newState = {
      ...currentStateObj,
      health: Math.max(0, currentStateObj.health + (stateChanges.healthChange || 0)),
      location: stateChanges.locationChange || currentStateObj.location,
      inventory: stateChanges.itemFound
        ? [...currentStateObj.inventory, stateChanges.itemFound]
        : currentStateObj.inventory,
    };

    // Save action and update session
    await this.prisma.gameAction.create({
      data: {
        sessionId,
        action,
        narration: aiResponse.narration,
        stateChange: stateChanges,
      },
    });

    await this.prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        currentState: newState,
        narrativeHistory: [...session.narrativeHistory, action],
        actionCount: session.actionCount + 1,
      },
    });

    // Consume energy via EnergyService
    const updatedUser = await this.energyService.consumeEnergy(userId, 1);

    return {
      narration: aiResponse.narration,
      newState,
      nextActions: aiResponse.nextActions || [],
      energyRemaining: updatedUser?.energy || 0,
      message: await this.i18n.t('game.action.processed', { lang }),
    };
  }

  async getSessionState(userId: string, sessionId: string, lang: string = 'en') {
    const session = await this.prisma.gameSession.findFirst({
      where: {
        id: sessionId,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException(
        await this.i18n.t('game.session.not_found', { lang }),
      );
    }

    return session;
  }

  /**
   * Generate starting inventory based on scenario
   */
  private generateStartingInventory(scenario: string): string[] {
    const inventories: Record<string, string[]> = {
      fantasy: [
        'Wooden Sword',
        'Healing Potion',
        'Leather Pouch',
        'Torch',
      ],
      scifi: [
        'Plasma Rifle',
        'Energy Cell',
        'Data Pad',
        'Thermal Scanner',
      ],
      cyberpunk: [
        'Cyberdeck',
        'Credstick',
        'Neural Implant',
        'Black ICE Breaker',
      ],
      mystery: [
        'Detective Notebook',
        'Magnifying Glass',
        'Case Files',
        'Voice Recorder',
      ],
    };

    return inventories[scenario.toLowerCase()] || inventories['fantasy'];
  }
}
