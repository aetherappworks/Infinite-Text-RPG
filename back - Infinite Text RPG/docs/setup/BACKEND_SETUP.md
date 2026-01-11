# Infinite Text RPG - Backend Documentation

Backend NestJS para **Infinite Text RPG**, um jogo narrativo infinito baseado em IA.

## 🚀 Quick Start

### 1. Instalação

```bash
# Instalar dependências
npm install

# Configurar arquivo .env
cp .env.example .env

# Configurar o DATABASE_URL no .env
# Exemplo PostgreSQL local:
DATABASE_URL=postgresql://user:password@localhost:5432/infinite_text_rpg
```

### 2. Database Setup

```bash
# Criar banco de dados e aplicar migrações
npm run db:migrate

# Ou apenas aplicar schema (sem criar migrações)
npm run db:push
```

### 3. Rodando a Aplicação

```bash
# Desenvolvimento (com watch)
npm run start:dev

# Produção
npm run build
npm run start:prod
```

A aplicação rodará em `http://localhost:3000` por padrão.

### 4. Acessar API Documentation

Abra [http://localhost:3000/docs](http://localhost:3000/docs) para ver a documentação Swagger interativa.

---

## 📁 Estrutura do Projeto

```
src/
├── modules/
│   ├── auth/           # Autenticação e JWT
│   ├── users/          # Perfil e sessões do usuário
│   ├── game/           # Lógica principal do jogo
│   ├── ai/             # Integração com OpenAI
│   └── energy/         # Sistema de energia
├── common/
│   ├── guards/         # JWT Auth Guard
│   ├── decorators/     # CurrentUser decorator
│   └── dto/            # Data Transfer Objects
├── database/           # Prisma Service e configuração
└── app.module.ts       # Root module
```

---

## 🔑 Variáveis de Ambiente

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/infinite_text_rpg

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE_IN=7d

# OpenAI / IA
OPENAI_API_KEY=your-openai-api-key
AI_MODEL=gpt-4o-mini

# Server
PORT=3000
NODE_ENV=development
```

---

## 🎮 Endpoints Principais

### Auth

#### Register
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Resposta:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "energy": 5
  }
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

---

### Game

#### Start Game Session
```bash
POST /game/start
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "scenario": "fantasy"
}
```

Resposta:
```json
{
  "sessionId": "uuid",
  "narration": "You enter a vast fantasy realm...",
  "currentState": {
    "health": 100,
    "location": "Starting Point",
    "inventory": [],
    "narrativeContext": "You enter the fantasy world..."
  },
  "energyRemaining": 4
}
```

#### Perform Action
```bash
POST /game/action
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "sessionId": "uuid",
  "action": "Attack the goblin with your sword"
}
```

Resposta:
```json
{
  "narration": "You swing your sword at the goblin...",
  "newState": {
    "health": 95,
    "location": "Goblin Cave",
    "inventory": ["Bronze Sword", "Goblin Dagger"],
    "narrativeContext": "..."
  },
  "energyRemaining": 3
}
```

#### Get Session State
```bash
GET /game/session/:sessionId
Authorization: Bearer {accessToken}
```

---

### Users

#### Get Profile
```bash
GET /users/profile
Authorization: Bearer {accessToken}
```

#### Get User Sessions
```bash
GET /users/sessions
Authorization: Bearer {accessToken}
```

---

## 🏗️ Arquitetura

### Controllers → Services → Prisma → Database

1. **Controllers** - Recebem requisições HTTP
2. **Services** - Contêm lógica de negócio
3. **Prisma** - ORM para banco de dados
4. **Database** - PostgreSQL (ou outro compatível)

### AI Integration

O `AIService` gerencia:
- Construção de prompts personalizados
- Comunicação com OpenAI
- Parsing de respostas (narração + mudanças de estado)

---

## 📊 Modelo de Dados (Prisma)

### User
- `id` - UUID único
- `email` - Email único
- `password` - Hash bcrypt
- `energy` - Energia atual (max 5)
- `lastEnergyRefill` - Timestamp da última recarga
- Relacionamentos: `gameSessions`, `transactions`

### GameSession
- `id` - UUID
- `userId` - Relacionamento com User
- `scenario` - Tipo de cenário (fantasy, stranger-things, etc)
- `currentState` - JSON com estado (health, location, inventory)
- `narrativeHistory` - Array de ações anteriores
- `actionCount` - Número de ações realizadas

### GameAction
- `id` - UUID
- `sessionId` - Relacionamento com GameSession
- `action` - Ação executada pelo usuário
- `narration` - Narração gerada pela IA
- `stateChange` - JSON com mudanças de estado

### Transaction
- `id` - UUID
- `userId` - Relacionamento com User
- `type` - "energy_purchase" ou "ad_reward"
- `amount` - Energia ganha ou gasta

---

## 🧠 Prompt Engineering

O sistema usa um prompt base que:
1. Define o contexto do cenário
2. Passa o estado atual do jogador
3. Inclui histórico recente de ações
4. Solicita narrativa + JSON de mudanças de estado

Exemplo de resposta esperada:
```
You swing your sword... The goblin falls!

{
  "healthChange": 0,
  "itemFound": "Goblin Dagger",
  "locationChange": "Goblin Cave"
}
```

---

## 🔐 Segurança

- ✅ JWT Authentication com Passport
- ✅ Password hashing com bcryptjs
- ✅ OpenAI API key armazenada apenas no backend
- ✅ Validação de inputs com class-validator
- ✅ CORS habilitado
- ✅ Variáveis sensíveis em .env (não em repositório)

---

## 📈 Próximos Passos (Fases Futuras)

- [ ] Sistema de energia com recargas automáticas
- [ ] Compra in-app de energia (Stripe)
- [ ] Recompensas por anúncios
- [ ] Rate limiting
- [ ] Logs estruturados
- [ ] Testes automatizados
- [ ] Deploy em produção (AWS/GCP)

---

## 🛠️ Scripts Úteis

```bash
# Desenvolvimento
npm run start:dev

# Build
npm run build

# Lint
npm run lint

# Format
npm run format

# Database
npm run db:migrate      # Criar migrações
npm run db:push         # Aplicar schema (sem migração)
npm run db:studio       # Abrir Prisma Studio

# Testes
npm test
npm run test:watch
npm run test:cov
```

---

## 📞 Troubleshooting

### Erro: DATABASE_URL not set
- Copie `.env.example` para `.env`
- Configure a DATABASE_URL

### Erro: OpenAI API Key invalid
- Verifique se OPENAI_API_KEY está correto em `.env`
- Gere uma nova chave em [platform.openai.com](https://platform.openai.com/api-keys)

### Erro: Port already in use
- Mude a porta em `.env` ou force outra porta: `PORT=3001 npm run start:dev`

---

## 📝 Status

🚀 **Em desenvolvimento ativo - Fase 0/1 (MVP)**

- [x] Setup NestJS
- [x] Configuração Prisma
- [x] Autenticação JWT
- [x] Endpoints básicos (/auth, /game, /users)
- [x] Integração OpenAI
- [ ] Sistema de energia (em progresso)
- [ ] Monetização (futuro)
- [ ] Testes automatizados (futuro)
- [ ] Deploy (futuro)
