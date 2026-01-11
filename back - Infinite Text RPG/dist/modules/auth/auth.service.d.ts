import { JwtService } from '@nestjs/jwt';
import { I18nService } from 'nestjs-i18n';
import { PrismaService } from 'src/database/prisma.service';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private i18n;
    constructor(prisma: PrismaService, jwtService: JwtService, i18n: I18nService);
    register(registerDto: RegisterDto, lang?: string): Promise<AuthResponseDto>;
    login(loginDto: LoginDto, lang?: string): Promise<AuthResponseDto>;
    validateUser(userId: string, lang?: string): Promise<{
        id: string;
        email: string;
        password: string;
        energy: number;
        lastEnergyRefill: Date;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
