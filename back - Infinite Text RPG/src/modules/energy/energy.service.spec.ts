import { Test, TestingModule } from '@nestjs/testing';
import { EnergyService } from './energy.service';
import { PrismaService } from '../../database/prisma.service';
import { I18nService } from 'nestjs-i18n';

describe('EnergyService', () => {
  let service: EnergyService;
  let prisma: PrismaService;
  let i18n: I18nService;

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    energy: 3,
    lastEnergyRefill: new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 hours ago
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    transaction: {
      create: jest.fn(),
    },
  };

  const mockI18nService = {
    t: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnergyService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: I18nService,
          useValue: mockI18nService,
        },
      ],
    }).compile();

    service = module.get<EnergyService>(EnergyService);
    prisma = module.get<PrismaService>(PrismaService);
    i18n = module.get<I18nService>(I18nService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('refillEnergyIfNeeded', () => {
    it('should refill energy if 24 hours have passed and energy < max', async () => {
      const updatedUser = { ...mockUser, energy: 5, lastEnergyRefill: new Date() };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      mockPrismaService.user.update.mockResolvedValue(updatedUser);
      mockPrismaService.transaction.create.mockResolvedValue({});

      const result = await service.refillEnergyIfNeeded('user-123');

      expect(result.energy).toBe(5);
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          energy: 5,
          lastEnergyRefill: expect.any(Date),
        },
      });
      expect(mockPrismaService.transaction.create).toHaveBeenCalled();
    });

    it('should not refill if less than 24 hours have passed', async () => {
      const recentRefillUser = {
        ...mockUser,
        lastEnergyRefill: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      };

      mockPrismaService.user.findUnique.mockResolvedValue(recentRefillUser);

      const result = await service.refillEnergyIfNeeded('user-123');

      expect(result.energy).toBe(3);
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });

    it('should return null if user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.refillEnergyIfNeeded('non-existent-user');

      expect(result).toBeNull();
    });

    it('should not refill if energy is already at max', async () => {
      const maxEnergyUser = { ...mockUser, energy: 5 };

      mockPrismaService.user.findUnique.mockResolvedValue(maxEnergyUser);

      const result = await service.refillEnergyIfNeeded('user-123');

      expect(result.energy).toBe(5);
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });
  });

  describe('addEnergy', () => {
    it('should add energy to user', async () => {
      const userWith2Energy = { ...mockUser, energy: 2 };
      const userWith4Energy = { ...mockUser, energy: 4 };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith2Energy);
      mockPrismaService.user.update.mockResolvedValue(userWith4Energy);
      mockPrismaService.transaction.create.mockResolvedValue({});

      const result = await service.addEnergy('user-123', 2, 'purchase');

      expect(result.energy).toBe(4);
      expect(mockPrismaService.transaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-123',
          type: 'purchase',
          amount: 2,
        },
      });
    });

    it('should cap energy at max (5)', async () => {
      const userWith4Energy = { ...mockUser, energy: 4 };
      const userWith5Energy = { ...mockUser, energy: 5 };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith4Energy);
      mockPrismaService.user.update.mockResolvedValue(userWith5Energy);
      mockPrismaService.transaction.create.mockResolvedValue({});

      const result = await service.addEnergy('user-123', 5, 'purchase');

      expect(result.energy).toBe(5);
    });
  });

  describe('consumeEnergy', () => {
    it('should consume energy from user', async () => {
      const userWith3Energy = { ...mockUser, energy: 3 };
      const userWith2Energy = { ...mockUser, energy: 2 };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith3Energy);
      mockPrismaService.user.update.mockResolvedValue(userWith2Energy);
      mockPrismaService.transaction.create.mockResolvedValue({});

      const result = await service.consumeEnergy('user-123', 1);

      expect(result.energy).toBe(2);
      expect(mockPrismaService.transaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-123',
          type: 'energy_consumed',
          amount: -1,
        },
      });
    });

    it('should return null if user has insufficient energy', async () => {
      const userWith1Energy = { ...mockUser, energy: 1 };

      mockPrismaService.user.findUnique.mockResolvedValue(userWith1Energy);

      const result = await service.consumeEnergy('user-123', 5);

      expect(result).toBeNull();
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });
  });

  describe('getEnergyStatus', () => {
    it('should return energy status with time until refill', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-123',
        energy: 3,
        lastEnergyRefill: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
      });

      const result = await service.getEnergyStatus('user-123');

      expect(result.userId).toBe('user-123');
      expect(result.currentEnergy).toBe(3);
      expect(result.maxEnergy).toBe(5);
      expect(result.timeUntilNextRefillSeconds).toBeGreaterThan(0);
      expect(result.canRefillNow).toBe(false);
    });

    it('should return canRefillNow=true when 24 hours passed', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'user-123',
        energy: 3,
        lastEnergyRefill: new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 hours ago
      });

      const result = await service.getEnergyStatus('user-123');

      expect(result.canRefillNow).toBe(true);
      expect(result.timeUntilNextRefillSeconds).toBe(0);
    });

    it('should return null if user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.getEnergyStatus('non-existent-user');

      expect(result).toBeNull();
    });
  });

  describe('calculateTimeUntilNextRefill', () => {
    it('should calculate seconds until next refill', () => {
      const twentyThreeHoursAgo = new Date(Date.now() - 23 * 60 * 60 * 1000);

      const timeUntil = service.calculateTimeUntilNextRefill(twentyThreeHoursAgo);

      // Should be approximately 3600 seconds (1 hour)
      expect(timeUntil).toBeGreaterThan(3500);
      expect(timeUntil).toBeLessThan(3700);
    });

    it('should return 0 if more than 24 hours have passed', () => {
      const twentyFiveHoursAgo = new Date(Date.now() - 25 * 60 * 60 * 1000);

      const timeUntil = service.calculateTimeUntilNextRefill(twentyFiveHoursAgo);

      expect(timeUntil).toBe(0);
    });
  });
});
