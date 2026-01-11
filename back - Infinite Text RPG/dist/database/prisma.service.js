"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaService = class PrismaService {
    prisma;
    constructor() {
        this.prisma = new client_1.PrismaClient({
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
    __call__(prop) {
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
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map