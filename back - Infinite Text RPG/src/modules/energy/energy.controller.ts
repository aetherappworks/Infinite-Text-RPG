import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EnergyService } from './energy.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Energy')
@ApiBearerAuth()
@Controller('energy')
export class EnergyController {
  constructor(private readonly energyService: EnergyService) {}

  /**
   * Get current user's energy status
   */
  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Get energy status',
    description: 'Returns current energy, max energy, and time until next refill',
  })
  @ApiResponse({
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
  })
  async getEnergyStatus(@CurrentUser() user: any) {
    return await this.energyService.getEnergyStatus(user.id);
  }

  /**
   * Manually refill energy if eligible (for testing or admin)
   */
  @Get('refill-now')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Request energy refill',
    description:
      'Manually trigger energy refill if enough time has passed since last refill',
  })
  @ApiResponse({
    status: 200,
    description: 'Energy refilled successfully',
  })
  async refillNow(@CurrentUser() user: any) {
    const result = await this.energyService.refillEnergyIfNeeded(user.id);
    const status = await this.energyService.getEnergyStatus(user.id);
    return {
      message: 'Energy refilled',
      energyStatus: status,
    };
  }
}
