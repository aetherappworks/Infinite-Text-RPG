import { IsString, IsNotEmpty } from 'class-validator';

export class StartGameDto {
  @IsString()
  @IsNotEmpty()
  scenario: string;
}

export class GameActionDto {
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @IsNotEmpty()
  action: string;
}

export class GameResponseDto {
  narration: string;
  newState: Record<string, any>;
  energyRemaining: number;
  nextActions?: string[];
}
