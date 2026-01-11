import { Controller, Post, Body, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description: 'Language (en, pt, es, de)',
  })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: AuthResponseDto,
  })
  async register(
    @Body() registerDto: RegisterDto,
    @Query('lang') lang: string = 'en',
  ): Promise<AuthResponseDto> {
    return this.authService.register(registerDto, lang);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiQuery({
    name: 'lang',
    required: false,
    description: 'Language (en, pt, es, de)',
  })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: AuthResponseDto,
  })
  async login(
    @Body() loginDto: LoginDto,
    @Query('lang') lang: string = 'en',
  ): Promise<AuthResponseDto> {
    return this.authService.login(loginDto, lang);
  }
}
