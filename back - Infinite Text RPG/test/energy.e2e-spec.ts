import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Energy System E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    // Clean up test data
    if (userId) {
      await prisma.transaction.deleteMany({
        where: { userId },
      });
      await prisma.user.delete({
        where: { id: userId },
      });
    }
    await app.close();
  });

  describe('Energy Refill System', () => {
    it('should register a new user with 5 energy', async () => {
      const registerDto = {
        email: `energy-test-${Date.now()}@example.com`,
        password: 'Test123!@#',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user.energy).toBe(5);

      authToken = response.body.accessToken;
      userId = response.body.user.id;
    });

    it('should get energy status', async () => {
      const response = await request(app.getHttpServer())
        .get('/energy/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('currentEnergy');
      expect(response.body).toHaveProperty('maxEnergy');
      expect(response.body).toHaveProperty('timeUntilNextRefillSeconds');
      expect(response.body).toHaveProperty('canRefillNow');
      expect(response.body.currentEnergy).toBe(5);
      expect(response.body.maxEnergy).toBe(5);
    });

    it('should start a game and consume 1 energy', async () => {
      const startGameDto = {
        scenario: 'fantasy',
      };

      const response = await request(app.getHttpServer())
        .post('/game/start')
        .set('Authorization', `Bearer ${authToken}`)
        .send(startGameDto)
        .expect(201);

      expect(response.body).toHaveProperty('sessionId');
      expect(response.body.energyRemaining).toBe(4);
    });

    it('should consume energy for each action', async () => {
      let energyStatus = await request(app.getHttpServer())
        .get('/energy/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const initialEnergy = energyStatus.body.currentEnergy;

      // Get active sessions
      const sessions = await request(app.getHttpServer())
        .get('/users/sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (sessions.body.length > 0) {
        const sessionId = sessions.body[0].id;

        // Perform an action
        await request(app.getHttpServer())
          .post('/game/action')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            sessionId,
            action: 'Look around',
          })
          .expect(201);

        // Check energy was consumed
        energyStatus = await request(app.getHttpServer())
          .get('/energy/status')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(energyStatus.body.currentEnergy).toBe(initialEnergy - 1);
      }
    });

    it('should block actions when out of energy', async () => {
      // Consume all remaining energy
      let energyStatus = await request(app.getHttpServer())
        .get('/energy/status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const sessions = await request(app.getHttpServer())
        .get('/users/sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      if (sessions.body.length > 0) {
        const sessionId = sessions.body[0].id;

        // Consume remaining energy
        while (energyStatus.body.currentEnergy > 0) {
          await request(app.getHttpServer())
            .post('/game/action')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
              sessionId,
              action: 'Test action',
            });

          energyStatus = await request(app.getHttpServer())
            .get('/energy/status')
            .set('Authorization', `Bearer ${authToken}`)
            .expect(200);
        }

        // Try one more action - should fail
        const response = await request(app.getHttpServer())
          .post('/game/action')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            sessionId,
            action: 'Test action',
          });

        expect(response.status).toBe(400);
        expect(response.body.message).toContain('energy');
      }
    });

    it('should track energy transactions', async () => {
      // Get transaction history from database
      const transactions = await prisma.transaction.findMany({
        where: {
          userId,
          type: 'energy_consumed',
        },
      });

      expect(transactions.length).toBeGreaterThan(0);
      transactions.forEach((tx) => {
        expect(tx.amount).toBeLessThan(0); // Negative for consumption
      });
    });

    it('should deny refill if not enough time has passed', async () => {
      const response = await request(app.getHttpServer())
        .get('/energy/refill-now')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Should return current status without refilling
      expect(response.body.energyStatus.canRefillNow).toBe(false);
    });

    it('should require authentication for energy endpoints', async () => {
      await request(app.getHttpServer())
        .get('/energy/status')
        .expect(401);

      await request(app.getHttpServer())
        .get('/energy/refill-now')
        .expect(401);
    });
  });
});
