import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ImageService } from './image.service';
import { GameService } from '../game/game.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('Game - Images')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('game')
export class ImageController {
  constructor(
    private imageService: ImageService,
    private gameService: GameService,
  ) {}

  /**
   * Generate or retrieve cached image for a game session
   * LAZY LOAD: Only generates when requested
   * CACHED: Stores for 24h, returns immediately on second request
   */
  @Get('session/:sessionId/image')
  @ApiOperation({
    summary: 'Get scene image (lazy generated + cached)',
    description:
      'Returns a generated image for the scene. First request generates (takes ~30s), subsequent requests return cached image.',
  })
  @ApiResponse({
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
  })
  async getSessionImage(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('regenerate') regenerate?: string,
  ) {
    // Verify session belongs to user
    const session = await this.gameService.getSessionState(
      user.id,
      sessionId,
      'en',
    );

    if (!session) {
      throw new Error('Session not found');
    }

    // Get image (lazy generate or from cache)
    const imageData = await this.imageService.getOrGenerateImage(
      sessionId,
      session.narrativeHistory?.[0] || 'A mysterious place',
      session.scenario,
    );

    return {
      ...imageData,
      message: imageData.cached
        ? '✅ Image retrieved from cache (instant)'
        : '⏳ Image generated successfully (costs ~$0.025)',
      sessionId,
    };
  }

  /**
   * Admin endpoint: Get cache statistics
   */
  @Get('image/cache/stats')
  @ApiOperation({
    summary: 'Get cache statistics (admin)',
    description:
      'Returns information about cached images and disk usage',
  })
  getCacheStats() {
    return this.imageService.getCacheStats();
  }
}
