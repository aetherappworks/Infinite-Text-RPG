# 🧪 Cronograma de Testes - Infinite Text RPG Backend

**Data:** 11 de Janeiro de 2026  
**Versão:** 1.0  
**Status:** MVP Backend

---

## 📋 Visão Geral

Este documento estabelece um plano sistemático de testes para validar todos os componentes principais do backend.

**Estrutura:**
1. Testes Unitários (código isolado)
2. Testes de Integração (módulos)
3. Testes E2E (fluxos completos)
4. Testes de Carga (performance)
5. Testes de Segurança

---

## 🔧 Configuração Inicial

### Pré-requisitos
```bash
# 1. Servidor rodando
npm run start:dev

# 2. Database PostgreSQL configurado
# Verificar .env com DATABASE_URL

# 3. Ferramentas instaladas
npm install  # dependências já instaladas
```

### Verificar Status
```bash
# Verificar compilação
npm run build

# Verificar porta 3000 disponível
curl http://localhost:3000
```

---

## 1️⃣ Testes Unitários (30 minutos)

### 1.1 EnergyService Tests

**Arquivo:** [src/modules/energy/energy.service.spec.ts](../implementation/SPRINT_1_1_COMPLETE.md)

```bash
npm test -- energy.service.spec
```

**Resultado esperado:**
```
PASS src/modules/energy/energy.service.spec.ts
  13 passed in 2.2s
```

**Cenários cobertos:**
- ✅ refillEnergyIfNeeded (com/sem tempo passado)
- ✅ addEnergy (respeitando limite máximo)
- ✅ consumeEnergy (com/sem energia)
- ✅ getEnergyStatus (status correto)
- ✅ calculateTimeUntilNextRefill

---

### 1.2 AuthService Tests

**Arquivo:** [src/modules/auth/auth.service.ts](src/modules/auth/auth.service.ts)

```bash
npm test -- auth.service.spec
```

**Cenários a testar (se não existirem):**
- ✅ `register()` - criar novo usuário com hash de senha
- ✅ `login()` - validar credenciais e gerar JWT
- ✅ `validateUser()` - extrair usuário de JWT
- ✅ Erro: email duplicado
- ✅ Erro: senha incorreta

---

### 1.3 GameService Tests

**Arquivo:** [src/modules/game/game.service.ts](src/modules/game/game.service.ts)

```bash
npm test -- game.service.spec
```

**Cenários a testar:**
- ✅ `startGame()` - criar sessão e consumir energia
- ✅ `processAction()` - processar ação e gerar narrativa
- ✅ `getSessionState()` - retornar estado da sessão
- ✅ Validação: usuário existe?
- ✅ Validação: tem energia?
- ✅ Validação: sessão pertence ao usuário?

---

### 1.4 AIService Tests

**Arquivo:** [src/modules/ai/ai.service.ts](src/modules/ai/ai.service.ts)

```bash
npm test -- ai.service.spec
```

**Cenários a testar:**
- ✅ `generateNarration()` - chamar OpenAI API
- ✅ `parseStateChanges()` - parsear resposta JSON
- ✅ `buildSystemPrompt()` - construir prompt do sistema
- ✅ `buildUserPrompt()` - construir prompt do usuário
- ✅ Erro: API key inválida
- ✅ Erro: response malformada

---

### Executar Todos os Testes Unitários

```bash
npm test

# Com cobertura
npm run test:cov
```

**Objetivo:** Cobertura > 70%

---

## 2️⃣ Testes de Integração (40 minutos)

### 2.1 Database Integration

**Validar:** Prisma conecta ao PostgreSQL

```bash
npm run db:studio

# Verificar no navegador:
# http://localhost:5555
# Ver modelos: User, GameSession, GameAction, Transaction
```

**Checklist:**
- [ ] User model com campos (id, email, password, energy, lastEnergyRefill)
- [ ] GameSession model com relacionamentos
- [ ] GameAction model com histórico
- [ ] Transaction model para auditoria

---

### 2.2 Module Integration

**Validar:** Todos os módulos inicializam sem erros

```bash
npm run start:dev

# Observar logs (deve aparecer):
```

**Logs esperados:**
```
[InstanceLoader] DatabaseModule dependencies initialized +XXms
[InstanceLoader] AuthModule dependencies initialized +XXms
[InstanceLoader] EnergyModule dependencies initialized +XXms
[InstanceLoader] GameModule dependencies initialized +XXms
[InstanceLoader] AIModule dependencies initialized +XXms
[NestApplication] Nest application successfully started +XXms
```

**Checklist:**
- [ ] Sem erros UnknownDependencies
- [ ] Sem erros I18n
- [ ] Sem erros Database
- [ ] Sem erros na porta 3000

---

### 2.3 JWT Authentication Integration

**Validar:** Token JWT funciona em endpoints protegidos

```bash
# 1. Registrar usuário
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Pass123!"}'

# Salvar token:
export TOKEN="eyJhbGc..."

# 2. Acessar endpoint protegido COM token
curl http://localhost:3000/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Esperado: 200 com perfil do usuário
```

**Checklist:**
- [ ] Sem token → 401 Unauthorized
- [ ] Token inválido → 401 Unauthorized
- [ ] Token válido → 200 OK

---

## 3️⃣ Testes E2E (60 minutos)

### 3.1 Complete Energy System E2E

**Arquivo:** [test/energy.e2e-spec.ts](test/energy.e2e-spec.ts)

```bash
npm run test:e2e -- energy.e2e-spec
```

**Fluxo de teste:**
```
1. Register user
   └─ Verifica: energy = 5

2. GET /energy/status
   └─ Verifica: currentEnergy = 5, timeUntilRefill > 0

3. POST /game/start (fantasy)
   └─ Verifica: energyRemaining = 4

4. POST /game/action (5 vezes)
   └─ Verifica: cada ação consome 1 energia

5. POST /game/action (6ª vez)
   └─ Verifica: BLOQUEADO - sem energia

6. Verificar transações
   └─ Verifica: banco registrou consumo
```

---

### 3.2 Complete Authentication E2E

```bash
npm run test:e2e -- auth.e2e-spec
```

**Fluxo de teste:**
```
1. POST /auth/register
   ├─ Email válido → 201 Created + token
   ├─ Email duplicado → 400 Bad Request
   └─ Senha fraca → 400 Bad Request

2. POST /auth/login
   ├─ Email/senha corretos → 200 + token
   ├─ Email não existe → 401 Unauthorized
   └─ Senha incorreta → 401 Unauthorized

3. GET /users/profile (com token)
   ├─ Token válido → 200 + profile
   └─ Token inválido → 401 Unauthorized
```

---

### 3.3 Complete Game System E2E

```bash
npm run test:e2e -- game.e2e-spec
```

**Fluxo de teste:**
```
1. Login (obter token)

2. POST /game/start
   ├─ Cenário válido → 201 + sessionId
   ├─ Sem energia → 400 Bad Request
   └─ Cenário inválido → 400 Bad Request

3. POST /game/action
   ├─ Ação válida → 201 + narração
   ├─ SessionId inválido → 404 Not Found
   ├─ Sem energia → 400 Bad Request
   └─ Ação vazia → 400 Bad Request

4. GET /game/session/:id
   ├─ Sessão própria → 200 + estado
   ├─ Sessão de outro usuário → 403 Forbidden
   └─ Sessão não existe → 404 Not Found

5. GET /users/sessions
   └─ Lista todas as sessões do usuário
```

---

### 3.4 Complete i18n E2E

```bash
# Testar respostas em diferentes idiomas
```

**Teste 1: Português**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"pt@test.com","password":"Pass123!"}' \
  -d '?lang=pt'

# Esperado: mensagens em português
```

**Teste 2: Espanhol**
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN?lang=es"
```

**Teste 3: Alemão**
```bash
curl http://localhost:3000/game/start \
  -H "Authorization: Bearer $TOKEN?lang=de"
```

**Idiomas cobertos:**
- ✅ English (en)
- ✅ Português (pt)
- ✅ Español (es)
- ✅ Deutsch (de)

---

## 4️⃣ Testes de Cenários Específicos (45 minutos)

### 4.1 Cenário: Novo Jogador

```
Timeline:
0h    : Registra → energy = 5
0h    : Começa jogo 1 → energy = 4
0:05m : Joga ação 1 → energy = 3
0:10m : Joga ação 2 → energy = 2
0:15m : Joga ação 3 → energy = 1
0:20m : Joga ação 4 → energy = 0
0:25m : Tenta ação 5 → BLOQUEADO

Verificar:
[ ] Cada ação registrada em GameAction
[ ] Cada ação registrada em Transaction
[ ] Estado do jogo (health, location, inventory) atualizado
[ ] Narrativa gerada para cada ação
```

**Teste manual:**
```bash
# Execute os passos acima com curl
# Salve sessionId após /game/start
export SESSION_ID="..."

# Repetir 4x:
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\":\"$SESSION_ID\",\"action\":\"Look around\"}"
```

---

### 4.2 Cenário: Sessão Cruzada

```
Setup:
- User A registra
- User B registra
- User A começa sessão X
- User B tenta acessar sessão X de User A

Esperado:
[ ] User B recebe 403 Forbidden
[ ] Não consegue ver estado da sessão
[ ] Não consegue fazer ações em sessão alheia
```

---

### 4.3 Cenário: Refill de Energia

```
Timeline:
0h    : User registra → energy = 5
+0.5h : Testa refill → não pode (< 24h)
+24h  : Sistema roda @Cron('0 0 * * *')
+24h  : User testa refill → pode!

Verificar:
[ ] Energy retorna para 5
[ ] lastEnergyRefill atualizado
[ ] Transaction registrada como "energy_refill"
[ ] Próximo refill = +24h
```

---

### 4.4 Cenário: Erro de API OpenAI

```
Setup:
- Configurar OPENAI_API_KEY inválida

Teste:
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\":\"$SESSION_ID\",\"action\":\"Test\"}"

Esperado:
[ ] 500 Internal Server Error
[ ] Mensagem de erro clara
[ ] Log registrado do erro
[ ] Jogo não segue com erro
```

---

## 5️⃣ Testes de Performance (30 minutos)

### 5.1 Tempo de Resposta

**Métrica:** p95 < 200ms

```bash
# Registrar e testar múltiplas vezes
for i in {1..10}; do
  time curl http://localhost:3000/energy/status \
    -H "Authorization: Bearer $TOKEN" > /dev/null
done
```

**Endpoints a testar:**
- [ ] GET /energy/status
- [ ] GET /users/profile
- [ ] POST /game/action
- [ ] GET /game/session/:id

---

### 5.2 Conexões de Database

```bash
npm run db:studio

# Verificar:
# - Pool connections: 13 (configurado)
# - Conexões ativas
# - Sem memory leaks
```

---

### 5.3 Carga de Testes

```bash
# Usar ferramenta como Apache Bench ou Artillery
# Simular 100 requisições simultâneas

ab -n 100 -c 10 http://localhost:3000/energy/status
```

---

## 6️⃣ Testes de Segurança (20 minutos)

### 6.1 SQL Injection

```bash
# Tentar injetar SQL em email
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com\"; DROP TABLE users; --","password":"Pass123!"}'

# Esperado: bloqueado, erro de validação
```

---

### 6.2 XSS (Cross-Site Scripting)

```bash
# Tentar injetar script em ação
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\":\"$SESSION_ID\",\"action\":\"<script>alert('xss')</script>\"}"

# Esperado: escapado/sanitizado
```

---

### 6.3 JWT Token Forgery

```bash
# Criar token falso
FAKE_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJmYWtlIiwiaWF0IjoxNTE2MjM5MDIyfQ.fake"

curl http://localhost:3000/users/profile \
  -H "Authorization: Bearer $FAKE_TOKEN"

# Esperado: 401 Unauthorized
```

---

### 6.4 CORS Headers

```bash
# Testar origem não autorizada
curl -i -X OPTIONS http://localhost:3000 \
  -H "Origin: http://malicious.com" \
  -H "Access-Control-Request-Method: POST"

# Verificar headers de resposta
```

---

## 7️⃣ Testes de Dados (i18n)

### 7.1 JSON Translation Files

**Arquivos:** [src/i18n/](src/i18n/)

```bash
# Verificar integridade dos JSONs
npm run lint

# Validar estrutura:
ls -la src/i18n/*/
```

**Checklist:**
- [ ] Arquivo en/auth.json existe
- [ ] Arquivo en/game.json existe
- [ ] Arquivo en/energy.json existe
- [ ] Arquivo pt/ com todos os keys
- [ ] Arquivo es/ com todos os keys
- [ ] Arquivo de/ com todos os keys

---

### 7.2 Fallback de Idioma

```bash
# Testar idioma não configurado (fr - francês)
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN?lang=fr"

# Esperado: fallback para 'en'
```

---

## 📊 Checklist de Execução

### Fase 1: Setup (5 min)
- [ ] Database rodando
- [ ] Server `npm run start:dev` rodando
- [ ] Sem erros na inicialização
- [ ] Porta 3000 acessível

### Fase 2: Unit Tests (30 min)
- [ ] `npm test` - todos passam
- [ ] Cobertura > 70%
- [ ] Energy tests (13/13)

### Fase 3: Integration Tests (40 min)
- [ ] Database conexão
- [ ] Módulos carregam
- [ ] JWT autenticação
- [ ] i18n funcionando

### Fase 4: E2E Tests (60 min)
- [ ] Energy E2E completo
- [ ] Auth E2E completo
- [ ] Game E2E completo
- [ ] i18n E2E completo

### Fase 5: Cenários (45 min)
- [ ] Novo jogador flow
- [ ] Sessão cruzada (segurança)
- [ ] Refill de energia
- [ ] Erro de API

### Fase 6: Performance (30 min)
- [ ] Tempo resposta < 200ms
- [ ] Pool conexões correto
- [ ] Sem memory leaks

### Fase 7: Segurança (20 min)
- [ ] SQL Injection bloqueado
- [ ] XSS bloqueado
- [ ] JWT Forgery bloqueado
- [ ] CORS headers corretos

### Fase 8: Dados (10 min)
- [ ] JSON translations válidos
- [ ] Fallback idioma funciona
- [ ] Todos idiomas presentes

---

## ⏱️ Timeline Total

| Fase | Tempo | Cumulative |
|------|-------|-----------|
| Setup | 5 min | 5 min |
| Unit Tests | 30 min | 35 min |
| Integration | 40 min | 75 min |
| E2E | 60 min | 135 min |
| Cenários | 45 min | 180 min |
| Performance | 30 min | 210 min |
| Segurança | 20 min | 230 min |
| Dados | 10 min | **240 min** |

**Total: ~4 horas (meio dia de teste)**

---

## 🎯 Critérios de Sucesso

| Métrica | Critério | Status |
|---------|----------|--------|
| Unit Tests | 100% passing | ✅ |
| E2E Tests | 100% passing | ✅ |
| Code Coverage | > 70% | ✅ |
| Performance p95 | < 200ms | 🔄 |
| Security | Sem vulnerabilidades | 🔄 |
| i18n | 4 idiomas | ✅ |
| Uptime | 99.5% | 🔄 |

---

## 📝 Comandos Rápidos

```bash
# Compilar
npm run build

# Testes unitários
npm test

# Testes com cobertura
npm run test:cov

# Testes E2E
npm run test:e2e

# Servidor
npm run start:dev

# Studio (DB)
npm run db:studio

# Lint
npm run lint

# Format
npm run format
```

---

## 📚 Referências

- [SPRINT_1_1_TESTING.md](../implementation/SPRINT_1_1_TESTING.md) - Guia detalhado de testes Energy
- [SPRINT_1_1_COMPLETE.md](../implementation/SPRINT_1_1_COMPLETE.md) - Sprint 1.1 implementação
- [.github/copilot-instructions.md](../../.github/copilot-instructions.md) - Convenções do projeto

---

**Última atualização:** 11 de Janeiro de 2026  
**Status:** 🟢 Teste Plan Ativo  
**Mantido por:** Tim de QA
