# 📅 Cronograma de Desenvolvimento - Infinite Text RPG

**Data:** Janeiro de 2026  
**Status:** MVP Backend Concluído ✅ → Fase de Expansão 🚀

---

## 📊 Fases do Projeto

### Fase 0: MVP Backend ✅ CONCLUÍDO
- **Duração:** Concluída
- **Status:** 100% Funcional
- **Entregáveis:**
  - Autenticação JWT
  - Sistema de jogo com IA
  - Database com Prisma
  - Endpoints MVP (auth, game, users)
  - i18n (4 idiomas)
  - Documentação técnica

---

## 🎯 Fase 1: Complementos Backend (2-3 semanas)

### Sprint 1.1: Sistema de Energia Completo
**Duração:** 1 semana  
**Objetivo:** Implementar refill automático de energia e soft currency

#### Tarefas:
- [ ] Implementar `EnergyService.refillEnergy()` com agendamento
  - [ ] Job que executa a cada 24h
  - [ ] Lógica: se `energy < maxEnergy`, incrementa
  - [ ] Teste unitário

- [ ] Endpoint `GET /energy/status`
  - [ ] Retorna energia atual + próximo refill em segundos
  - [ ] Integrado com guard JWT

- [ ] Transações de energia
  - [ ] Registrar cada consumo em `Transaction` model
  - [ ] Rastreabilidade de refills

- [ ] Testes E2E
  - [ ] Login → Cria sessão
  - [ ] 5 ações → Bloqueia na 6ª
  - [ ] Refill → Reseta energia

**Referências:**
- [src/modules/energy/](src/modules/energy/)
- [prisma/schema.prisma](prisma/schema.prisma) - modelo `Transaction`

---

### Sprint 1.2: Monetização Base (Google Play Billing)
**Duração:** 1 semana  
**Objetivo:** Integração com Google Play Billing para compra de energia (in-app)

#### Tarefas Backend:
- [ ] Criar `PaymentModule` com:
  - [ ] `PaymentService` (Google Play verification)
  - [ ] `PaymentController` com endpoints:
    - [ ] `POST /payments/verify-purchase` → valida token de compra
    - [ ] `POST /payments/consume-purchase` → marca compra como consumida
    - [ ] `GET /payments/history` → histórico de compras do usuário
  
- [ ] Modelos Prisma:
  - [ ] Adicionar `googlePlayId` em `User`
  - [ ] Criar model `Purchase` (productId, token, verificationTime, consumed)
  - [ ] Migration: `prisma migrate dev --name "add_google_play_billing"`

- [ ] Implementar lógica de validação:
  - [ ] Verificar token de compra com Google Play API
  - [ ] Validar assinatura criptográfica
  - [ ] Consumir purchase token após uso
  - [ ] Adicionar energia ao usuário quando verificado
  - [ ] Registro de transação monetária em `Transaction`

- [ ] Variáveis de ambiente:
  ```
  GOOGLE_PLAY_PACKAGE_NAME=com.infinitetextrpg
  GOOGLE_PLAY_SERVICE_ACCOUNT_KEY={json key file path}
  GOOGLE_PLAY_PRODUCTS=energy_5,energy_10,energy_25
  ```

#### Tarefas Frontend (React Native):
- [ ] Instalar `react-native-iap` para Google Play Billing
- [ ] Implementar sistema de produtos (SKUs):
  - [ ] `energy_5` - 5 energia (R$ 4.99)
  - [ ] `energy_10` - 10 energia (R$ 9.99)
  - [ ] `energy_25` - 25 energia (R$ 19.99)
- [ ] Flow de compra:
  1. User clica "Comprar"
  2. App abre Google Play dialog
  3. Após pagamento, app recebe token
  4. Envia token para backend via `POST /payments/verify-purchase`
  5. Backend valida + consome + retorna energia
  6. App atualiza UI

**Referências:**
- [docs/setup/MONETIZATION_STRATEGY.md](docs/setup/MONETIZATION_STRATEGY.md)
- https://developer.android.com/google/play/billing
- https://github.com/react-native-iap/react-native-iap

---

### Sprint 1.3: Qualidade & Testes
**Duração:** 1 semana  
**Objetivo:** Cobertura de testes > 70%, E2E coverage

#### Tarefas:
- [ ] Testes Unitários
  - [ ] `AuthService`: register, login, validateUser
  - [ ] `GameService`: startGame, processAction, validações
  - [ ] `EnergyService`: refill logic
  - [ ] Cobertura: `npm run test:cov`

- [ ] Testes de Integração
  - [ ] DatabaseModule com PrismaService
  - [ ] Fluxo completo: Auth → CreateSession → Action

- [ ] Testes E2E (Jest)
  - [ ] `test/auth.e2e-spec.ts` → flow completo de autenticação
  - [ ] `test/game.e2e-spec.ts` → criar sessão + ações
  - [ ] `test/energy.e2e-spec.ts` → consumo e refill

- [ ] CI/CD Pipeline (GitHub Actions)
  - [ ] Criar `.github/workflows/test.yml`
  - [ ] Rodar testes em cada push
  - [ ] Validar build

**Referências:**
- [test/](test/) - E2E já existente
- [package.json](package.json) - scripts de teste

---

## 🌐 Fase 2: Frontend (4-5 semanas)

### Sprint 2.1: Setup React Native + Expo
**Duração:** 1 semana
**Objetivo:** Scaffold do app mobile e conexão com backend

#### Tarefas:
- [ ] Setup Expo + React Native:
  - [ ] `npx create-expo-app frontend`
  - [ ] Configurar TypeScript
  - [ ] Instalar dependências principais:
    - `expo-router` (navegação)
    - `axios` (HTTP client)
    - `react-native-iap` (Google Play Billing)
    - `zustand` (state management)
    - `expo-secure-store` (armazenar JWT seguro)

- [ ] Conectar ao Backend:
  - [ ] Criar `api/client.ts` com Axios
  - [ ] Autenticação (armazenar JWT em SecureStore)
  - [ ] Interceptores para erro 401
  - [ ] Types para respostas do backend

- [ ] Configuração Google Play:
  - [ ] Criar conta de desenvolvedor Google Play
  - [ ] Setup certificado de assinatura
  - [ ] Registrar app no Google Play Console
  - [ ] Configurar SKUs de produtos (energy_5, energy_10, energy_25)

- [ ] Testes iniciais:
  - [ ] Testar conexão com backend
  - [ ] Testar autenticação
  - [ ] Setup ambiente de sandbox Google Play

**Stack:** React Native + Expo (single codebase para Android)

---

### Sprint 2.2: Telas Principais
**Duração:** 2 semanas
**Objetivo:** UI completa para gameplay

#### Telas (Prioridade):
1. **Login/Register**
   - [ ] Forms com validação
   - [ ] Integração com `/auth/register` e `/auth/login`

2. **Home/Dashboard**
   - [ ] Exibir energia atual
   - [ ] Próximo refill em: XX horas
   - [ ] Histórico de sessões
   - [ ] Botão "Novo Jogo"

3. **Seleção de Cenário**
   - [ ] Cards com: fantasy, sci-fi, horror, mystery (exemplos)
   - [ ] Descrição de cada um
   - [ ] Botão iniciar `/game/start`

4. **Game Screen (Principal)**
   - [ ] Exibir narrativa (streaming de AI?)
   - [ ] Input de ação
   - [ ] Estado do jogador (health, inventory, location)
   - [ ] Histórico de ações

5. **Profile**
   - [ ] Info do usuário
   - [ ] Estatísticas (ações total, sessões, etc)
   - [ ] Configurações (idioma, etc)

---

### Sprint 2.3: Otimizações & UX
**Duração:** 2 semanas
**Objetivo:** Performance e experiência do usuário

#### Tarefas:
- [ ] Real-time updates (WebSocket ou polling)
  - [ ] Estado de jogo atualiza em tempo real
  - [ ] Notificação de refill de energia

- [ ] Offline support (PWA / cache)
  - [ ] Armazenar últimas sessões localmente
  - [ ] Sync quando voltar online

- [ ] Animations & Polish
  - [ ] Transições entre telas
  - [ ] Loading states
  - [ ] Feedback visual de ações

- [ ] Testes
  - [ ] Jest para lógica
  - [ ] Detox/Cypress para E2E (React Native/Web)

---

## 🤖 Fase 3: IA Avançada (3 semanas)

### Sprint 3.1: Prompt Engineering Refinado
**Duração:** 1 semana
**Objetivo:** Narrativas mais ricas e coerentes

#### Tarefas:
- [ ] Analisar respostas da IA (logs)
  - [ ] Identificar padrões ruins
  - [ ] Ajustar temperature, max_tokens

- [ ] Implementar diferentes estilos por cenário:
  - [ ] Fantasy: épico, mistério
  - [ ] Sci-fi: técnico, futurista
  - [ ] Horror: suspensful, assustador

- [ ] Melhorar contexto:
  - [ ] Passar últimas 3 ações (não apenas 1)
  - [ ] Incluir stats do personagem (health, items)
  - [ ] Verificar coerência narrativa

- [ ] Testes:
  - [ ] A/B testing de prompts
  - [ ] Feedback do usuário (rating de narrativa)

**Referências:**
- [src/modules/ai/ai.service.ts](src/modules/ai/ai.service.ts)
- [prisma/schema.prisma](prisma/schema.prisma) - modelo `AIPrompt`

---

### Sprint 3.2: Sistema de Personagens Avançado
**Duração:** 1 semana
**Objetivo:** Progressão e customização

#### Tarefas:
- [ ] Estender `GameSession.currentState`:
  ```json
  {
    "health": 100,
    "level": 1,
    "experience": 0,
    "inventory": [{"name": "sword", "rarity": "common"}],
    "skills": ["slash", "dodge"],
    "location": "Forest"
  }
  ```

- [ ] Criar model `Character` em Prisma
  - [ ] `level`, `experience`, `skills`, `achievements`
  - [ ] Relacionamento 1:N com `GameSession`

- [ ] Lógica de progressão:
  - [ ] XP por ação
  - [ ] Level-up a cada 100 XP
  - [ ] Unlock de skills/achievements

- [ ] Migration: `prisma migrate dev --name "add_character_progression"`

---

### Sprint 3.3: Modelos de IA Alternativos
**Duração:** 1 semana
**Objetivo:** Suporte a múltiplas LLMs

#### Tarefas:
- [ ] Abstrair `AIService` para suportar:
  - [ ] OpenAI (GPT-4o, GPT-4o-mini) ✅ Já existe
  - [ ] Claude (Anthropic)
  - [ ] Llama (Meta/Local)

- [ ] Implementar strategy pattern:
  ```typescript
  interface AIProvider {
    generateNarration(params): Promise<string>;
  }
  ```

- [ ] Config em `.env`:
  ```
  AI_PROVIDER=openai  # openai|claude|llama
  ```

- [ ] Testes:
  - [ ] Mock providers
  - [ ] Validar respostas JSON

---

## 📈 Fase 4: Escalabilidade & DevOps (3 semanas)

### Sprint 4.1: Infraestrutura & Deploy
**Duração:** 1 semana
**Objetivo:** Produção pronta

#### Tarefas:
- [ ] Docker setup
  - [ ] `Dockerfile` para backend
  - [ ] `docker-compose.yml` com PostgreSQL
  - [ ] `.dockerignore`

- [ ] Deploy (escolher um):
  - [ ] **Railway.app** (recomendado - simples)
  - [ ] **Render.com**
  - [ ] **AWS (EC2 + RDS)**
  - [ ] **DigitalOcean**

- [ ] Database em Produção
  - [ ] PostgreSQL managed (Vercel Postgres / Railway)
  - [ ] Backups automáticos

- [ ] Environment Secrets
  - [ ] `.env.production` com variáveis seguras
  - [ ] CI/CD integrado

---

### Sprint 4.2: Monitoring & Logging
**Duração:** 1 semana
**Objetivo:** Visibilidade em produção

#### Tarefas:
- [ ] Logging
  - [ ] Winston logger (estruturado)
  - [ ] Logs em arquivo + console
  - [ ] Níveis: debug, info, warn, error

- [ ] Monitoring
  - [ ] Sentry para error tracking
  - [ ] Prometheus + Grafana (métricas)
  - [ ] Alerts para falhas

- [ ] Analytics
  - [ ] Rastrear ações por usuário
  - [ ] Sessões ativas, retenção
  - [ ] Revenue tracking (Google Play Console)

---

### Sprint 4.3: Performance & Segurança
**Duração:** 1 semana
**Objetivo:** Otimizar e proteger

#### Tarefas:
- [ ] Cache
  - [ ] Redis para sessões
  - [ ] Cache de prompts da IA

- [ ] Rate Limiting
  - [ ] `@nestjs/throttler` para endpoints
  - [ ] 100 req/min por IP

- [ ] Segurança
  - [ ] HTTPS/TLS
  - [ ] CORS restritivo
  - [ ] CSRF protection
  - [ ] Input sanitization

- [ ] Performance
  - [ ] Lazy loading de módulos
  - [ ] Otimizar queries Prisma
  - [ ] CDN para assets estáticos

---

## 📋 Métricas de Sucesso

| Métrica | Alvo | Rastreamento |
|---------|------|--------------|
| **Tempo resposta API** | < 200ms (p95) | Prometheus |
| **Uptime** | 99.5% | Monitoring tool |
| **Cobertura testes** | > 70% | Jest --coverage |
| **Usuários ativos diários** | Crescimento 20% mês | Analytics |
| **Retenção (Day 7)** | > 30% | Banco de dados |
| **Taxa conversão (compra)** | > 5% | Google Play Console |
| **Custo API (OpenAI)** | < $1000/mês | Dashboard OpenAI |

---

## 🗓️ Timeline Estimada

```
Janeiro 2026:
├─ Sem 1-2: Fase 1 (Backend completo)
├─ Sem 3-6: Fase 2 (Frontend)
└─ Sem 7-9: Fase 3 (IA avançada)

Fevereiro 2026:
└─ Sem 10-12: Fase 4 (DevOps + Deploy)

Março 2026+:
├─ Iterações de feedback
├─ Marketing & Launch
└─ Monetização ativa
```

---

## 🔄 Próximos Passos (Esta Semana)

### 1. **Começar Sprint 1.1 (Sistema de Energia)**
   ```bash
   git checkout -b feature/energy-refill
   ```
   - [ ] Implementar `EnergyService.refillEnergy()`
   - [ ] Criar endpoint `GET /energy/status`
   - [ ] Testes

### 2. **Preparar Sprint 1.2 (Stripe)**
   - [ ] Criar branch `feature/stripe-integration`
   - [ ] Pesquisar documentação Stripe
   - [ ] Design do PaymentModule

### 3. **Code Review & Merge**
   - [ ] Revisar MRs abertos
   - [ ] Merge para `main` quando aprovado
   - [ ] Tag release (v0.2.0)

---

## 📚 Referências Internas

- [STATUS.md](STATUS.md) - Status atual do projeto
- [CHECKLIST.md](CHECKLIST.md) - Checklist detalhado
- [DOCS_PRD.md](../architecture/DOCS_PRD.md) - Especificação técnica
- [BACKEND_SETUP.md](../setup/BACKEND_SETUP.md) - Setup e deployment
- [.github/copilot-instructions.md](../../.github/copilot-instructions.md) - Convenções do projeto

---

**Última atualização:** 11 de Janeiro de 2026  
**Mantido por:** Equipe de Desenvolvimento  
**Status:** 🟢 Ativo

