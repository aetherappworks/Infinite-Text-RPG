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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const image_service_1 = require("./image.service");
const game_service_1 = require("../game/game.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let ImageController = class ImageController {
    imageService;
    gameService;
    constructor(imageService, gameService) {
        this.imageService = imageService;
        this.gameService = gameService;
    }
    async getSessionImage(user, sessionId, regenerate) {
        const session = await this.gameService.getSessionState(user.id, sessionId, 'en');
        if (!session) {
            throw new Error('Session not found');
        }
        const imageData = await this.imageService.getOrGenerateImage(sessionId, session.narrativeHistory?.[0] || 'A mysterious place', session.scenario);
        return {
            ...imageData,
            message: imageData.cached
                ? '✅ Image retrieved from cache (instant)'
                : '⏳ Image generated successfully (costs ~$0.025)',
            sessionId,
        };
    }
    getCacheStats() {
        return this.imageService.getCacheStats();
    }
};
exports.ImageController = ImageController;
__decorate([
    (0, common_1.Get)('session/:sessionId/image'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get scene image (lazy generated + cached)',
        description: 'Returns a generated image for the scene. First request generates (takes ~30s), subsequent requests return cached image.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Scene image generated or retrieved from cache',
        schema: {
            example: {
                imageUrl: 'https://replicate.delivery/...',
                cached: false,
                prompt: 'A tavern with a bartender...',
                generatedAt: '2026-01-11T15:30:00Z',
                message: 'Image generated successfully (costs ~$0.025)',
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('sessionId')),
    __param(2, (0, common_1.Query)('regenerate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ImageController.prototype, "getSessionImage", null);
__decorate([
    (0, common_1.Get)('image/cache/stats'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get cache statistics (admin)',
        description: 'Returns information about cached images and disk usage',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ImageController.prototype, "getCacheStats", null);
exports.ImageController = ImageController = __decorate([
    (0, swagger_1.ApiTags)('Game - Images'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('game'),
    __metadata("design:paramtypes", [image_service_1.ImageService,
        game_service_1.GameService])
], ImageController);
//# sourceMappingURL=image.controller.js.map