import { PrismaService } from 'src/database/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    getUserProfile(userId: string): Promise<{
        id: string;
        email: string;
        energy: number;
        createdAt: Date;
        gameSessions: {
            id: string;
            createdAt: Date;
            scenario: string;
            actionCount: number;
        }[];
    }>;
    getUserSessions(userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        scenario: string;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        actionCount: number;
    }[]>;
}
