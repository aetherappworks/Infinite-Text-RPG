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
var EnergyService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnergyService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../database/prisma.service");
const nestjs_i18n_1 = require("nestjs-i18n");
let EnergyService = EnergyService_1 = class EnergyService {
    prisma;
    i18n;
    logger = new common_1.Logger(EnergyService_1.name);
    ENERGY_REFILL_INTERVAL = 24 * 60 * 60 * 1000;
    MAX_ENERGY = 5;
    constructor(prisma, i18n) {
        this.prisma = prisma;
        this.i18n = i18n;
    }
    async refillEnergyIfNeeded(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            return null;
        }
        const now = new Date();
        const timeSinceLastRefill = now.getTime() - user.lastEnergyRefill.getTime();
        if (timeSinceLastRefill >= this.ENERGY_REFILL_INTERVAL &&
            user.energy < this.MAX_ENERGY) {
            const updatedUser = await this.prisma.user.update({
                where: { id: userId },
                data: {
                    energy: this.MAX_ENERGY,
                    lastEnergyRefill: now,
                },
            });
            await this.prisma.transaction.create({
                data: {
                    userId,
                    type: 'energy_refill',
                    amount: this.MAX_ENERGY - user.energy,
                },
            });
            return updatedUser;
        }
        return user;
    }
    async refillAllUsersEnergy() {
        this.logger.log('🔋 Starting daily energy refill for all users...');
        try {
            const users = await this.prisma.user.findMany({
                select: { id: true },
            });
            let refillCount = 0;
            for (const user of users) {
                const result = await this.refillEnergyIfNeeded(user.id);
                if (result && result.energy === this.MAX_ENERGY) {
                    refillCount++;
                }
            }
            this.logger.log(`✅ Energy refill completed: ${refillCount}/${users.length} users recharged`);
        }
        catch (error) {
            this.logger.error('❌ Error during energy refill:', error);
        }
    }
    async addEnergy(userId, amount, source = 'purchase') {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            return null;
        }
        const newEnergy = Math.min(user.energy + amount, this.MAX_ENERGY);
        const energyAdded = newEnergy - user.energy;
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                energy: newEnergy,
            },
        });
        if (energyAdded > 0) {
            await this.prisma.transaction.create({
                data: {
                    userId,
                    type: source,
                    amount: energyAdded,
                },
            });
        }
        return updatedUser;
    }
    async consumeEnergy(userId, amount = 1) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            return null;
        }
        if (user.energy < amount) {
            return null;
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                energy: user.energy - amount,
            },
        });
        await this.prisma.transaction.create({
            data: {
                userId,
                type: 'energy_consumed',
                amount: -amount,
            },
        });
        return updatedUser;
    }
    async getEnergyStatus(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                energy: true,
                lastEnergyRefill: true,
            },
        });
        if (!user) {
            return null;
        }
        const timeUntilRefill = this.calculateTimeUntilNextRefill(user.lastEnergyRefill);
        return {
            userId: user.id,
            currentEnergy: user.energy,
            maxEnergy: this.MAX_ENERGY,
            lastRefillTime: user.lastEnergyRefill,
            timeUntilNextRefillSeconds: timeUntilRefill,
            canRefillNow: user.energy < this.MAX_ENERGY && timeUntilRefill === 0,
        };
    }
    calculateTimeUntilNextRefill(lastRefillTime) {
        const now = new Date();
        const timeSinceLastRefill = now.getTime() - lastRefillTime.getTime();
        const timeUntilNextRefill = Math.max(0, this.ENERGY_REFILL_INTERVAL - timeSinceLastRefill);
        return Math.ceil(timeUntilNextRefill / 1000);
    }
};
exports.EnergyService = EnergyService;
__decorate([
    (0, schedule_1.Cron)('0 0 * * *', { timeZone: 'UTC' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EnergyService.prototype, "refillAllUsersEnergy", null);
exports.EnergyService = EnergyService = EnergyService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        nestjs_i18n_1.I18nService])
], EnergyService);
//# sourceMappingURL=energy.service.js.map