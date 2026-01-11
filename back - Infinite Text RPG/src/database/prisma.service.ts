import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient({
      errorFormat: 'pretty',
      log: [{ emit: 'stdout', level: 'info' }],
    });
  }

  async onModuleInit() {
    await this.prisma.$connect();
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }

  // Proxy all prisma methods
  __call__(prop: string) {
    return this.prisma[prop];
  }

  get user() {
    return this.prisma.user;
  }

  get gameSession() {
    return this.prisma.gameSession;
  }

  get gameAction() {
    return this.prisma.gameAction;
  }

  get transaction() {
    return this.prisma.transaction;
  }

  get aIPrompt() {
    return this.prisma.aIPrompt;
  }

  get $connect() {
    return this.prisma.$connect.bind(this.prisma);
  }

  get $disconnect() {
    return this.prisma.$disconnect.bind(this.prisma);
  }
}
