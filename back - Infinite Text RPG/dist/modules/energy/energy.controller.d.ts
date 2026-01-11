import { EnergyService } from './energy.service';
export declare class EnergyController {
    private readonly energyService;
    constructor(energyService: EnergyService);
    getEnergyStatus(user: any): Promise<{
        userId: string;
        currentEnergy: number;
        maxEnergy: number;
        lastRefillTime: Date;
        timeUntilNextRefillSeconds: number;
        canRefillNow: boolean;
    } | null>;
    refillNow(user: any): Promise<{
        message: string;
        energyStatus: {
            userId: string;
            currentEnergy: number;
            maxEnergy: number;
            lastRefillTime: Date;
            timeUntilNextRefillSeconds: number;
            canRefillNow: boolean;
        } | null;
    }>;
}
