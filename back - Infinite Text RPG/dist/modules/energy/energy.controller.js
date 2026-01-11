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
exports.EnergyController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const energy_service_1 = require("./energy.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let EnergyController = class EnergyController {
    energyService;
    constructor(energyService) {
        this.energyService = energyService;
    }
    async getEnergyStatus(user) {
        return await this.energyService.getEnergyStatus(user.id);
    }
    async refillNow(user) {
        const result = await this.energyService.refillEnergyIfNeeded(user.id);
        const status = await this.energyService.getEnergyStatus(user.id);
        return {
            message: 'Energy refilled',
            energyStatus: status,
        };
    }
};
exports.EnergyController = EnergyController;
__decorate([
    (0, common_1.Get)('status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({
        summary: 'Get energy status',
        description: 'Returns current energy, max energy, and time until next refill',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Energy status retrieved successfully',
        schema: {
            example: {
                userId: 'user-123',
                currentEnergy: 3,
                maxEnergy: 5,
                lastRefillTime: '2026-01-10T00:00:00Z',
                timeUntilNextRefillSeconds: 86400,
                canRefillNow: false,
            },
        },
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EnergyController.prototype, "getEnergyStatus", null);
__decorate([
    (0, common_1.Get)('refill-now'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({
        summary: 'Request energy refill',
        description: 'Manually trigger energy refill if enough time has passed since last refill',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Energy refilled successfully',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EnergyController.prototype, "refillNow", null);
exports.EnergyController = EnergyController = __decorate([
    (0, swagger_1.ApiTags)('Energy'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('energy'),
    __metadata("design:paramtypes", [energy_service_1.EnergyService])
], EnergyController);
//# sourceMappingURL=energy.controller.js.map