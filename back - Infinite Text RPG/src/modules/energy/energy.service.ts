import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../database/prisma.service';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class EnergyService {
  private readonly logger = new Logger(EnergyService.name);
  private readonly ENERGY_REFILL_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_ENERGY = 5;

  constructor(
    private prisma: PrismaService,
    private i18n: I18nService,
  ) {}

  /**
   * Refill energy for a specific user if enough time has passed
   */
  async refillEnergyIfNeeded(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    const now = new Date();
    const timeSinceLastRefill =
      now.getTime() - user.lastEnergyRefill.getTime();

    if (
      timeSinceLastRefill >= this.ENERGY_REFILL_INTERVAL &&
      user.energy < this.MAX_ENERGY
    ) {
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          energy: this.MAX_ENERGY,
          lastEnergyRefill: now,
        },
      });

      // Log transaction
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

  /**
   * Scheduled job: Refill all users' energy daily (runs every day at 00:00 UTC)
   */
  @Cron('0 0 * * *', { timeZone: 'UTC' })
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

      this.logger.log(
        `✅ Energy refill completed: ${refillCount}/${users.length} users recharged`,
      );
    } catch (error) {
      this.logger.error('❌ Error during energy refill:', error);
    }
  }

  /**
   * Add energy to user (from purchase or admin)
   */
  async addEnergy(userId: string, amount: number, source: string = 'purchase') {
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

    // Log transaction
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

  /**
   * Consume energy for an action
   */
  async consumeEnergy(userId: string, amount: number = 1) {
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

    // Log transaction
    await this.prisma.transaction.create({
      data: {
        userId,
        type: 'energy_consumed',
        amount: -amount,
      },
    });

    return updatedUser;
  }

  /**
   * Get user energy status
   */
  async getEnergyStatus(userId: string) {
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

    const timeUntilRefill = this.calculateTimeUntilNextRefill(
      user.lastEnergyRefill,
    );

    return {
      userId: user.id,
      currentEnergy: user.energy,
      maxEnergy: this.MAX_ENERGY,
      lastRefillTime: user.lastEnergyRefill,
      timeUntilNextRefillSeconds: timeUntilRefill,
      canRefillNow: user.energy < this.MAX_ENERGY && timeUntilRefill === 0,
    };
  }

  /**
   * Calculate time (in seconds) until next refill
   */
  calculateTimeUntilNextRefill(lastRefillTime: Date): number {
    const now = new Date();
    const timeSinceLastRefill =
      now.getTime() - lastRefillTime.getTime();
    const timeUntilNextRefill = Math.max(
      0,
      this.ENERGY_REFILL_INTERVAL - timeSinceLastRefill,
    );

    return Math.ceil(timeUntilNextRefill / 1000); // Return in seconds
  }
}
