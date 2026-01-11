import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from '../../database/database.module';
import { EnergyService } from './energy.service';
import { EnergyController } from './energy.controller';

@Module({
  imports: [DatabaseModule, ScheduleModule.forRoot()],
  providers: [EnergyService],
  controllers: [EnergyController],
  exports: [EnergyService],
})
export class EnergyModule {}
