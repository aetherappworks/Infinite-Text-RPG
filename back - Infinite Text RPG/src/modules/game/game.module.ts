import { Module } from '@nestjs/common';
import { DatabaseModule } from 'src/database/database.module';
import { AIModule } from '../ai/ai.module';
import { EnergyModule } from '../energy/energy.module';
import { GameService } from './game.service';
import { GameController } from './game.controller';

@Module({
  imports: [DatabaseModule, AIModule, EnergyModule],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule {}
