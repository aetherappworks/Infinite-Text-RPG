import { PrismaService } from '../../database/prisma.service';
import { I18nService } from 'nestjs-i18n';
export declare class EnergyService {
    private prisma;
    private i18n;
    private readonly logger;
    private readonly ENERGY_REFILL_INTERVAL;
    private readonly MAX_ENERGY;
    constructor(prisma: PrismaService, i18n: I18nService);
    refillEnergyIfNeeded(userId: string): Promise<{
        id: string;
        email: string;
        password: string;
        energy: number;
        lastEnergyRefill: Date;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    refillAllUsersEnergy(): Promise<void>;
    addEnergy(userId: string, amount: number, source?: string): Promise<{
        id: string;
        email: string;
        password: string;
        energy: number;
        lastEnergyRefill: Date;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    consumeEnergy(userId: string, amount?: number): Promise<{
        id: string;
        email: string;
        password: string;
        energy: number;
        lastEnergyRefill: Date;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    getEnergyStatus(userId: string): Promise<{
        userId: string;
        currentEnergy: number;
        maxEnergy: number;
        lastRefillTime: Date;
        timeUntilNextRefillSeconds: number;
        canRefillNow: boolean;
    } | null>;
    calculateTimeUntilNextRefill(lastRefillTime: Date): number;
}
