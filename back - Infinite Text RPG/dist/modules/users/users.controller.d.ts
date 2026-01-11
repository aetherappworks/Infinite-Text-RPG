import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(user: any): Promise<{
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
    getSessions(user: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        scenario: string;
        currentState: import("@prisma/client/runtime/library").JsonValue;
        actionCount: number;
    }[]>;
}
