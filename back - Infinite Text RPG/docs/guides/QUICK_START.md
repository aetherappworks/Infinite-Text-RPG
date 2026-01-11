# Infinite Text RPG - Quick Start Guide

## 🎯 Objetivo Concluído

✅ Backend NestJS criado com todas as funcionalidades MVP:

- [x] Autenticação JWT
- [x] Sistema de usuários  
- [x] Criação de sessões de jogo
- [x] Integração com OpenAI (IA)
- [x] Sistema de energia
- [x] Documentação Swagger
- [x] Validação de inputs
- [x] Arquitetura modular

---

## 🚀 Como Começar

### 1️⃣ Configurar Ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env
```

**Edite `.env` com:**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/infinite_text_rpg
JWT_SECRET=seu-secret-key-super-seguro
OPENAI_API_KEY=sk-proj-sua-chave-aqui
AI_MODEL=gpt-4o-mini
PORT=3000
```

### 2️⃣ Setup do Banco de Dados

**Opção A: PostgreSQL Local**
```bash
# Se tiver PostgreSQL instalado
createdb infinite_text_rpg

# Depois execute
npm run db:migrate
```

**Opção B: PostgreSQL Online (Recomendado)**
```bash
# Crie um banco em https://railway.app ou https://render.com
# Copie a URL de conexão para DATABASE_URL em .env

npm run db:push
```

### 3️⃣ Rodar a Aplicação

```bash
npm run start:dev
```

Você verá:
```
✓ Application running on port 3000
```

### 4️⃣ Testar a API

Acesse a documentação interativa:
- **Swagger UI**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **ReDoc**: [http://localhost:3000/redoc](http://localhost:3000/redoc)

---

## 🧪 Fluxo de Teste (no Swagger ou Postman)

### 1. Registrar novo usuário

```
POST /auth/register
Content-Type: application/json

{
  "email": "jogador@example.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "clg7f...",
    "email": "jogador@example.com",
    "energy": 5
  }
}
```

Copie o `accessToken` para usar em próximas requisições!

---

### 2. Começar um novo jogo

```
POST /game/start
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "scenario": "fantasy"
}
```

Escolha um cenário:
- `fantasy` - Fantasia medieval
- `cyberpunk` - Ficção científica
- `horror` - Terror
- `stranger-things` - Estilo Stranger Things

**Resposta:**
```json
{
  "sessionId": "clg7f...",
  "narration": "You enter a vast fantasy realm with towering mountains...",
  "currentState": {
    "health": 100,
    "location": "Starting Point",
    "inventory": [],
    "narrativeContext": "You enter the fantasy world..."
  },
  "energyRemaining": 4
}
```

Copie o `sessionId` para próximas ações!

---

### 3. Executar uma ação no jogo

```
POST /game/action
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "sessionId": "clg7f...",
  "action": "Explore os arredores e procure por recursos"
}
```

**Resposta (gerada por IA):**
```json
{
  "narration": "You venture forward through the dense forest, hearing the sound of running water nearby. After a short walk, you discover a small clearing with fresh berries growing on bushes. You gather what you can and move on.",
  "newState": {
    "health": 100,
    "location": "Forest Clearing",
    "inventory": ["Fresh Berries"],
    "narrativeContext": "You enter the fantasy world..."
  },
  "energyRemaining": 3
}
```

---

### 4. Consultar perfil do usuário

```
GET /users/profile
Authorization: Bearer {accessToken}
```

**Resposta:**
```json
{
  "id": "clg7f...",
  "email": "jogador@example.com",
  "energy": 3,
  "createdAt": "2024-01-07T12:00:00Z",
  "gameSessions": [
    {
      "id": "clg7f...",
      "scenario": "fantasy",
      "actionCount": 1,
      "createdAt": "2024-01-07T12:00:00Z"
    }
  ]
}
```

---

### 5. Listar todas as sessões

```
GET /users/sessions
Authorization: Bearer {accessToken}
```

---

## 📊 Estrutura de Dados

### User (Usuário)
```typescript
{
  id: string;              // UUID único
  email: string;           // Email único
  password: string;        // Hash bcrypt
  energy: number;          // 0-5 (máximo)
  lastEnergyRefill: Date; // Último refill
  createdAt: Date;
  updatedAt: Date;
}
```

### GameSession (Sessão de Jogo)
```typescript
{
  id: string;
  userId: string;
  scenario: string;        // fantasy, cyberpunk, etc
  currentState: {
    health: number;        // 0-100
    location: string;      // Localização atual
    inventory: string[];   // Itens que possui
    narrativeContext: string;
  };
  narrativeHistory: string[];  // Histórico de ações
  actionCount: number;     // Total de ações
  actions: GameAction[];   // Ações relacionadas
  createdAt: Date;
  updatedAt: Date;
}
```

### GameAction (Ação no Jogo)
```typescript
{
  id: string;
  sessionId: string;
  action: string;          // Ação do jogador
  narration: string;       // Resposta gerada por IA
  stateChange: {
    healthChange: number;  // Mudança de vida (-10, +5, etc)
    itemFound: string | null; // Item encontrado
    locationChange: string | null; // Nova localização
  };
  createdAt: Date;
}
```

---

## ⚡ Sistema de Energia

- Cada usuário começa com **5 energia**
- Cada ação custa **1 energia**
- Quando chega a 0, o usuário não pode jogar
- **Futuro**: Implementar recarga automática por hora ou compra de energia

---

## 🤖 Como a IA Funciona

### Prompt Enviado para OpenAI:
```
CONTEXTO: You are an immersive RPG Game Master in the fantasy universe...

ESTADO ATUAL:
- Saúde: 100
- Localização: Forest Clearing
- Inventário: [Fresh Berries]

AÇÃO DO JOGADOR: "Attack the goblin with your sword"

Responda com uma narrativa envolvente + JSON com mudanças de estado:
{
  "healthChange": 0,
  "itemFound": "Goblin Dagger",
  "locationChange": "Goblin Cave"
}
```

### Resposta da IA:
```
You swing your sword at the goblin with great force...
The creature falls to the ground.

{
  "healthChange": -5,
  "itemFound": "Goblin Dagger",
  "locationChange": "Goblin Cave"
}
```

---

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
npm run start:dev          # Rodar em desenvolvimento
npm run build              # Compilar para produção
npm run lint               # Verificar erros de estilo

# Database
npm run db:migrate         # Criar novas migrações
npm run db:push            # Aplicar schema sem migração
npm run db:studio          # Abrir Prisma Studio (GUI)

# Testes
npm test                   # Rodar testes
npm run test:watch         # Modo watch
npm run test:cov           # Com cobertura
```

---

## 📂 Arquivos Importantes

| Arquivo | Descrição |
|---------|-----------|
| `.env` | Variáveis de ambiente |
| `prisma/schema.prisma` | Schema do banco de dados |
| `src/app.module.ts` | Módulo principal |
| `src/main.ts` | Ponto de entrada |
| `src/modules/auth/` | Autenticação |
| `src/modules/game/` | Lógica do jogo |
| `src/modules/ai/` | Integração com IA |
| `BACKEND_SETUP.md` | Documentação completa |

---

## ⚠️ Troubleshooting

### Erro: "DATABASE_URL not set"
```bash
# Copie o arquivo de configuração
cp .env.example .env

# Edite com sua URL
# DATABASE_URL=postgresql://...
```

### Erro: "OpenAI API Key invalid"
```bash
# Gere uma chave em https://platform.openai.com/api-keys
# E adicione ao .env
OPENAI_API_KEY=sk-proj-...
```

### Erro: "Port already in use"
```bash
# Use outra porta
PORT=3001 npm run start:dev
```

### Erro na compilação
```bash
# Limpe cache e reinstale
rm -rf dist node_modules
npm install
npm run build
```

---

## 🎮 Próximos Passos

### Implementação Futura (Fases 2-5):
1. ✅ **MVP Funcionando** (Fase 0/1)
2. ⏳ **Persistência Avançada** - Histórico melhorado, pontos, achievements
3. ⏳ **Sistema de Energia** - Recarga automática, limite por hora
4. ⏳ **Monetização** - Compra de energia, anúncios, premium
5. ⏳ **Produção** - Rate limiting, logs, deploy em cloud

---

## 📚 Recursos

- **NestJS Docs**: https://docs.nestjs.com
- **Prisma Docs**: https://www.prisma.io/docs
- **OpenAI API**: https://platform.openai.com/docs
- **JWT Info**: https://jwt.io

---

## ✨ Parabéns!

Seu backend está **100% funcional** e pronto para:
- ✅ Criar usuários
- ✅ Iniciar partidas
- ✅ Gerar narrativas com IA
- ✅ Persistir estado do jogo
- ✅ Gerenciar energia

**Próximo passo**: Criar o frontend (React Native ou Web) para consumir esta API! 🚀
