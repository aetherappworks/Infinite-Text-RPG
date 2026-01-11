# 🔋 Sprint 1.1 - Testing Guide

Guia completo para testar o Sistema de Energia implementado no Sprint 1.1.

---

## ⚙️ Pré-requisitos

1. **Backend rodando:**
   ```bash
   npm run start:dev
   ```

2. **Database PostgreSQL configurado** com variáveis em `.env`

3. **Postman ou curl** para fazer requisições

---

## 🧪 Testes Automatizados

### Executar Testes Unitários
```bash
npm test -- energy.service.spec
```

**Resultado esperado:** 13 testes passando ✅

```
✓ should refill energy if 24 hours have passed and energy < max
✓ should not refill if less than 24 hours have passed
✓ should return null if user not found
✓ should not refill if energy is already at max
✓ should add energy to user
✓ should cap energy at max (5)
✓ should consume energy from user
✓ should return null if user has insufficient energy
✓ should return energy status with time until refill
✓ should return canRefillNow=true when 24 hours passed
✓ should return null if user not found
✓ should calculate seconds until next refill
✓ should return 0 if more than 24 hours have passed
```

### Executar Testes E2E
```bash
npm run test:e2e -- energy.e2e-spec
```

---

## 📋 Testes Manuais

### Passo 1: Registrar um Usuário

**Request:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "gamer@example.com",
    "password": "SecurePass123!"
  }'
```

**Resposta esperada:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "clk1abc123def456",
    "email": "gamer@example.com",
    "energy": 5
  }
}
```

**Salvar o token:**
```bash
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Passo 2: Verificar Status de Energia

**Request:**
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

**Resposta esperada:**
```json
{
  "userId": "clk1abc123def456",
  "currentEnergy": 5,
  "maxEnergy": 5,
  "lastRefillTime": "2026-01-11T10:30:00.000Z",
  "timeUntilNextRefillSeconds": 86400,
  "canRefillNow": false
}
```

---

### Passo 3: Começar um Jogo (Consome 1 Energia)

**Request:**
```bash
curl -X POST http://localhost:3000/game/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scenario": "fantasy"
  }'
```

**Resposta esperada:**
```json
{
  "sessionId": "session-xyz-123",
  "narration": "Você entra em um mundo de fantasia mágica...",
  "currentState": {
    "health": 100,
    "location": "Starting Point",
    "inventory": [],
    "narrativeContext": "You enter the fantasy world..."
  },
  "energyRemaining": 4,
  "message": "Game session created successfully"
}
```

**Verificar energia foi consumida:**
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "currentEnergy": 4,  // ← De 5 para 4!
  "maxEnergy": 5,
  ...
}
```

---

### Passo 4: Realizar uma Ação no Jogo (Consome 1 Energia)

**Request:**
```bash
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-xyz-123",
    "action": "Look around carefully"
  }'
```

**Resposta esperada:**
```json
{
  "narration": "Você olha ao redor e vê uma floresta misteriosa...",
  "newState": {
    "health": 100,
    "location": "Deep Forest",
    "inventory": [],
    "narrativeContext": "..."
  },
  "energyRemaining": 3,  // ← De 4 para 3
  "message": "Game action processed successfully"
}
```

---

### Passo 5: Consumir Toda a Energia

**Repetir Passo 4 mais 3 vezes** para consumir as 3 energias restantes.

Depois de cada ação:
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

Verificar que `currentEnergy` diminui: 3 → 2 → 1 → 0

---

### Passo 6: Tentar Ação Sem Energia (Deve Falhar)

**Request:**
```bash
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session-xyz-123",
    "action": "Continue exploring"
  }'
```

**Resposta esperada (Erro 400):**
```json
{
  "statusCode": 400,
  "message": "You don't have enough energy to perform this action",
  "error": "Bad Request"
}
```

✅ **Comportamento correto: Ação foi bloqueada!**

---

### Passo 7: Verificar Rastreamento de Transações

**Via Prisma Studio:**
```bash
npm run db:studio
```

Abrir e navegar para a tabela **Transaction**:
- Deve ter registros: `energy_consumed` (negativos)
- Exemplo:
  ```
  userId: "clk1abc123def456"
  type: "energy_consumed"
  amount: -1
  createdAt: "2026-01-11T10:35:00Z"
  ```

---

### Passo 8: Testar Refill Manual

**Request:**
```bash
curl http://localhost:3000/energy/refill-now \
  -H "Authorization: Bearer $TOKEN"
```

**Resposta (sem tempo suficiente passado):**
```json
{
  "message": "Energy refilled",
  "energyStatus": {
    "userId": "clk1abc123def456",
    "currentEnergy": 0,  // ← Ainda 0, não refez
    "maxEnergy": 5,
    "timeUntilNextRefillSeconds": 86340,
    "canRefillNow": false
  }
}
```

✅ **Comportamento correto: Não fez refill porque não passou 24h**

---

## 🔄 Teste de Agendamento Automático

Para testar o job de refill automático (roda a cada 24 horas), você tem duas opções:

### Opção 1: Modificar Tempo Localmente (Para Testes)
Editar [src/modules/energy/energy.service.ts](src/modules/energy/energy.service.ts):

```typescript
// Trocar de:
private readonly ENERGY_REFILL_INTERVAL = 24 * 60 * 60 * 1000; // 24 horas

// Para (DEBUG):
private readonly ENERGY_REFILL_INTERVAL = 2 * 60 * 1000; // 2 minutos (para teste)

// E trocar @Cron de:
@Cron('0 0 * * *')  // 00:00 UTC diariamente

// Para (DEBUG):
@Cron('*/1 * * * *') // A cada 1 minuto
```

Depois rodar:
```bash
npm run start:dev
```

Aguardar 2 minutos e verificar:
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

Verificar logs no console:
```
🔋 Starting daily energy refill for all users...
✅ Energy refill completed: X/Y users recharged
```

### Opção 2: Usar Testes Unitários (Recomendado)

Os testes cobrem todas as scenarios:
```bash
npm test -- energy.service.spec --verbose
```

---

## 📊 Verificar Cobertura de Testes

```bash
npm run test:cov -- src/modules/energy
```

**Resultado esperado:**
- Line Coverage: > 90%
- Branch Coverage: > 85%

---

## 🐛 Troubleshooting

| Problema | Solução |
|----------|---------|
| "You don't have enough energy..." em primeira ação | Registre novo usuário (começa com 5) |
| Token inválido (401) | Copie o token exato da resposta de register |
| "energy is not defined" | Certifique-se que User tem campo `energy` no banco |
| Job não roda | Verifique que ScheduleModule está importado em AppModule |

---

## 📝 Notas Importantes

1. **Refill automático:** Roda todos os dias às 00:00 UTC
2. **Transações:** Toda consumo/refill é registrado para auditoria
3. **Frontend:** O frontend receberá `energyRemaining` em cada resposta
4. **Limite máximo:** 5 energia (não pode ultrapassar)
5. **Período de refill:** 24 horas exatas entre refills

---

## ✅ Checklist de Teste

- [ ] Registrar usuário com 5 energia
- [ ] Obter status de energia
- [ ] Iniciar jogo consome 1 energia
- [ ] Cada ação consome 1 energia
- [ ] 5ª ação é bloqueada (sem energia)
- [ ] Refill manual nega (não passou 24h)
- [ ] Transações registradas no banco
- [ ] Testes unitários passam (13/13)
- [ ] Testes E2E passam
- [ ] Build compila sem erros

---

**Status:** ✅ Sprint 1.1 Completo e Testado
