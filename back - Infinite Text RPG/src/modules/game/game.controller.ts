import { Controller, Post, Body, UseGuards, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { GameService } from './game.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { StartGameDto, GameActionDto, GameResponseDto } from './dto/game.dto';

@ApiTags('Game')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start a new game session' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description: 'Language (en, pt, es, de)',
  })
  async startGame(
    @CurrentUser() user: any,
    @Body() startGameDto: StartGameDto,
    @Query('lang') lang: string = 'en',
  ) {
    return this.gameService.startGame(user.id, startGameDto, lang);
  }

  @Post('action')
  @ApiOperation({ summary: 'Perform an action in the game' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description: 'Language (en, pt, es, de)',
  })
  async performAction(
    @CurrentUser() user: any,
    @Body() gameActionDto: GameActionDto,
    @Query('lang') lang: string = 'en',
  ): Promise<GameResponseDto> {
    return this.gameService.processAction(user.id, gameActionDto, lang);
  }

  @Get('session/:sessionId')
  @ApiOperation({ summary: 'Get game session state' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description: 'Language (en, pt, es, de)',
  })
  async getSession(
    @CurrentUser() user: any,
    @Param('sessionId') sessionId: string,
    @Query('lang') lang: string = 'en',
  ) {
    return this.gameService.getSessionState(user.id, sessionId, lang);
  }
}
