import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        energy: true,
        createdAt: true,
        gameSessions: {
          select: {
            id: true,
            scenario: true,
            actionCount: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getUserSessions(userId: string) {
    const sessions = await this.prisma.gameSession.findMany({
      where: { userId },
      select: {
        id: true,
        scenario: true,
        actionCount: true,
        currentState: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return sessions;
  }
}
