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
exports.GameService = void 0;
const common_1 = require("@nestjs/common");
const nestjs_i18n_1 = require("nestjs-i18n");
const prisma_service_1 = require("../../database/prisma.service");
const ai_service_1 = require("../ai/ai.service");
const energy_service_1 = require("../energy/energy.service");
let GameService = class GameService {
    prisma;
    aiService;
    energyService;
    i18n;
    constructor(prisma, aiService, energyService, i18n) {
        this.prisma = prisma;
        this.aiService = aiService;
        this.energyService = energyService;
        this.i18n = i18n;
    }
    async startGame(userId, startGameDto, lang = 'en') {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.t('game.session.not_found', { lang }));
        }
        if (user.energy < 1) {
            throw new common_1.BadRequestException(await this.i18n.t('game.action.error_no_energy', { lang }));
        }
        const startingInventory = this.generateStartingInventory(startGameDto.scenario);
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
        const aiResponse = await this.aiService.generateNarration({
            scenario: startGameDto.scenario,
            currentState: session.currentState,
            narrativeHistory: [],
            action: 'entered the world',
        });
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
    async processAction(userId, gameActionDto, lang = 'en') {
        const { sessionId, action } = gameActionDto;
        const session = await this.prisma.gameSession.findFirst({
            where: {
                id: sessionId,
                userId,
            },
        });
        if (!session) {
            throw new common_1.NotFoundException(await this.i18n.t('game.session.not_found', { lang }));
        }
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.NotFoundException(await this.i18n.t('game.session.not_found', { lang }));
        }
        if (user.energy < 1) {
            throw new common_1.BadRequestException(await this.i18n.t('game.action.error_no_energy', { lang }));
        }
        const aiResponse = await this.aiService.generateNarration({
            scenario: session.scenario,
            currentState: session.currentState,
            narrativeHistory: session.narrativeHistory,
            action,
        });
        const stateChanges = this.aiService.parseStateChanges(aiResponse);
        const currentStateObj = session.currentState;
        const newState = {
            ...currentStateObj,
            health: Math.max(0, currentStateObj.health + (stateChanges.healthChange || 0)),
            location: stateChanges.locationChange || currentStateObj.location,
            inventory: stateChanges.itemFound
                ? [...currentStateObj.inventory, stateChanges.itemFound]
                : currentStateObj.inventory,
        };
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
        const updatedUser = await this.energyService.consumeEnergy(userId, 1);
        return {
            narration: aiResponse.narration,
            newState,
            nextActions: aiResponse.nextActions || [],
            energyRemaining: updatedUser?.energy || 0,
            message: await this.i18n.t('game.action.processed', { lang }),
        };
    }
    async getSessionState(userId, sessionId, lang = 'en') {
        const session = await this.prisma.gameSession.findFirst({
            where: {
                id: sessionId,
                userId,
            },
        });
        if (!session) {
            throw new common_1.NotFoundException(await this.i18n.t('game.session.not_found', { lang }));
        }
        return session;
    }
    generateStartingInventory(scenario) {
        const inventories = {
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
};
exports.GameService = GameService;
exports.GameService = GameService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AIService,
        energy_service_1.EnergyService,
        nestjs_i18n_1.I18nService])
], GameService);
//# sourceMappingURL=game.service.js.map