# Copilot Instructions - Infinite Text RPG Backend

## Project Overview

**Infinite Text RPG** is an AI-powered narrative game backend built with NestJS. Players take actions in procedurally-generated stories where each action consumes energy and generates AI-driven narrative continuations.

Core components:
- Authentication (JWT + bcrypt)
- Game session management with persistent state
- AI integration (OpenAI for narrative generation)
- Multi-language support (i18n: en, pt, es, de)
- Energy system (soft currency)

---

## Architecture & Design Patterns

### Modular Structure
The app follows NestJS best practices with **feature-based modules**:

```
src/modules/
├── auth/        → User authentication (JWT strategy)
├── game/        → Game session + action processing
├── ai/          → OpenAI integration
├── energy/      → Energy refill logic
├── users/       → User profile management
```

**Key principle:** Each module owns its controller, service, DTO, and database access. Modules are imported into `AppModule` via ConfigModule and DatabaseModule.

### Service Layer Pattern
All business logic lives in services. Services inject:
- `PrismaService` for database access
- `I18nService` for translations
- Other services (e.g., AIService for game logic)

Example from `GameService`:
```typescript
// Services handle all logic, controllers just orchestrate
async processAction(userId: string, gameActionDto: GameActionDto, lang: string) {
  // 1. Validate user + session ownership
  // 2. Check energy constraints
  // 3. Call AIService for narration
  // 4. Update game state atomically
}
```

---

## Critical Business Rules

### Energy System
- Each action costs **1 energy**
- Users start with **5 energy**
- Blocked at 0 energy (raises `BadRequestException`)
- Refill happens via energy module (not yet fully implemented)

### Game State Management
Game state is stored as **JSON** in `GameSession.currentState`:
```json
{
  "health": 100,
  "location": "Starting Point",
  "inventory": [],
  "narrativeContext": "..."
}
```
- **Always validate on server** before accepting state changes
- Frontend cannot modify state directly (stateless architecture)
- AI never exposed to frontend—only narration text is returned

### AI Integration
- Uses OpenAI's API (model: `gpt-4o-mini` by default)
- `AIService.generateNarration()` builds system + user prompts
- Returns parsed JSON with state changes (health, items, location)
- Prompt includes scenario + recent narrative history for context

---

## Development Workflows

### Database Migrations
```bash
# After modifying schema.prisma:
npm run db:migrate

# Reset database (dev only):
npx prisma migrate reset

# View/edit data:
npm run db:studio
```

Prisma uses PostgreSQL. Schema includes:
- `User` (email, energy, timestamps)
- `GameSession` (scenario, currentState JSON, narrativeHistory array)
- `GameAction` (for audit trail)
- `Transaction` (monetization tracking)
- `AIPrompt` (versioned scenario templates)

### Testing & Linting
```bash
npm run lint              # ESLint with auto-fix
npm run format           # Prettier
npm test                 # Jest unit tests
npm test:watch           # Watch mode
npm test:e2e             # End-to-end tests (test/)
```

### Running Locally
```bash
# Development (watch mode):
npm run start:dev

# Production build:
npm run build && npm run start:prod
```

---

## Code Patterns & Conventions

### Authentication
- **Strategy:** Passport.js with JWT
- **Decorator:** `@UseGuards(JwtAuthGuard)` on protected routes
- **Current user extraction:** Use `@CurrentUser()` decorator (defined in `src/common/decorators/`)
  ```typescript
  @Post('action')
  @UseGuards(JwtAuthGuard)
  async action(@CurrentUser() user, @Body() dto: GameActionDto) {
    // user.id is automatically extracted from JWT payload
  }
  ```

### DTOs (Data Transfer Objects)
Located in module-specific `dto/` folders. Always validate with `class-validator`:
```typescript
export class GameActionDto {
  @IsString()
  @IsUUID()
  sessionId: string;

  @IsString()
  @MinLength(1)
  action: string;
}
```

### i18n (Multi-Language)
- JSON files in `src/i18n/{lang}/` (en, pt, es, de)
- Inject `I18nService`, use `.t()` method:
  ```typescript
  const msg = await this.i18n.t('auth.register.error_email_exists', { lang });
  ```
- Language resolved from query param (`?lang=pt`), cookies, or Accept-Language header

### Error Handling
- NestJS built-in exceptions (`BadRequestException`, `UnauthorizedException`, `NotFoundException`)
- Always include i18n error messages for user-facing errors
- Status codes are automatically set by exception type

---

## File Organization & Key References

| File | Purpose |
|------|---------|
| [prisma/schema.prisma](prisma/schema.prisma) | Database schema (models, relations) |
| [src/app.module.ts](src/app.module.ts) | Root module with all imports |
| [src/modules/auth/auth.service.ts](src/modules/auth/auth.service.ts) | JWT generation, password hashing |
| [src/modules/game/game.service.ts](src/modules/game/game.service.ts) | Game logic, state validation |
| [src/modules/ai/ai.service.ts](src/modules/ai/ai.service.ts) | OpenAI prompt building & calls |
| [src/i18n/i18n.module.ts](src/i18n/i18n.module.ts) | i18n configuration |
| [docs/architecture/DOCS_PRD.md](docs/architecture/DOCS_PRD.md) | Technical PRD, domain model, endpoints |

---

## Common Tasks & Commands

| Task | Command/Location |
|------|-----------------|
| Add a new endpoint | Create DTO in `module/dto/`, add route in controller, implement in service |
| Add new language support | Add JSON files to `src/i18n/{newLang}/` with keys matching existing files |
| Modify game state schema | Edit `GameSession.currentState` in schema.prisma → `npm run db:migrate` |
| Debug AI prompts | Check `AIService.buildSystemPrompt()` and `.buildUserPrompt()` methods |
| Check user permissions | Verify route has `@UseGuards(JwtAuthGuard)` and use `@CurrentUser()` |

---

## External Dependencies & Integrations

- **OpenAI**: API key in `.env` as `OPENAI_API_KEY`
- **PostgreSQL**: Connection string in `.env` as `DATABASE_URL`
- **JWT**: Secret key in `.env` as `JWT_SECRET`
- **Prisma**: ORM for all database operations (never raw SQL)

---

## Documentation References

For deeper understanding:
- [docs/architecture/DOCS_PRD.md](docs/architecture/DOCS_PRD.md) — Technical specification, domain model, endpoints
- [docs/setup/BACKEND_SETUP.md](docs/setup/BACKEND_SETUP.md) — Implementation details
- [docs/guides/QUICK_START.md](docs/guides/QUICK_START.md) — Getting started

