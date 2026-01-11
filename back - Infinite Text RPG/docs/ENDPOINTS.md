# 🔌 API Endpoints - Infinite Text RPG Backend

**Versão:** 1.0  
**Data:** 11 de Janeiro de 2026  
**Status:** ✅ Production Ready

---

## 📍 Base URL

```
http://localhost:3000
```

---

## 🔑 Authentication

Todos os endpoints protegidos requerem:

```
Authorization: Bearer <JWT_TOKEN>
```

Obtém-se o token via `/auth/register` ou `/auth/login`.

### Query Parameter Opcional

Todos os endpoints aceitam `?lang=` para mudar o idioma de respostas:

```bash
curl http://localhost:3000/energy/status?lang=pt
```

**Idiomas suportados:** `en`, `pt`, `es`, `de`

---

## 🏠 Health Check

### GET `/`

**Status:** ✅ Público  
**Descrição:** Verifica se servidor está rodando

```bash
curl http://localhost:3000

# Resposta:
Hello World!
```

**Arquivo:** [src/app.controller.ts](../src/app.controller.ts)

---

## 🔐 Auth Endpoints

### Arquivo Principal

[src/modules/auth/auth.controller.ts](../src/modules/auth/auth.controller.ts)

---

### POST `/auth/register`

**Status:** ✅ Público  
**Descrição:** Registra novo usuário

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (201):**
```json
{
  "id": "user-uuid-123",
  "email": "user@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "energy": 5,
  "message": "User registered successfully"
}
```

**Erros:**
- `400` - Email duplicado ou senha fraca
- `400` - Validação falhou

**Teste com curl:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Pass123!"}?lang=pt'
```

---

### POST `/auth/login`

**Status:** ✅ Público  
**Descrição:** Autentica usuário existente

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "id": "user-uuid-123",
  "email": "user@example.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "energy": 5,
  "message": "Login successful"
}
```

**Erros:**
- `401` - Email não existe
- `401` - Senha incorreta

**Teste com curl:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Pass123!"}'

# Salvar token para próximas requisições:
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## ⚡ Energy Endpoints

### Arquivo Principal

[src/modules/energy/energy.controller.ts](../src/modules/energy/energy.controller.ts)

---

### GET `/energy/status`

**Status:** 🔒 Protegido  
**Descrição:** Retorna status de energia atual

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "userId": "user-uuid-123",
  "currentEnergy": 3,
  "maxEnergy": 5,
  "lastRefillTime": "2026-01-10T00:00:00Z",
  "timeUntilNextRefillSeconds": 86400,
  "canRefillNow": false
}
```

**Teste com curl:**
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

---

### GET `/energy/refill-now`

**Status:** 🔒 Protegido  
**Descrição:** Força refil de energia se elegível (depois de 24h)

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200) - Se elegível:**
```json
{
  "message": "Energy refilled",
  "energyStatus": {
    "userId": "user-uuid-123",
    "currentEnergy": 5,
    "maxEnergy": 5,
    "lastRefillTime": "2026-01-11T00:00:00Z",
    "timeUntilNextRefillSeconds": 86400,
    "canRefillNow": false
  }
}
```

**Response (400) - Se não elegível:**
```json
{
  "statusCode": 400,
  "message": "Not enough time has passed for refill",
  "error": "Bad Request"
}
```

**Timeline:**
- 0h: Registra com 5 energia
- 0.5h: Tenta refill → Bloqueado (< 24h)
- 24h: Tenta refill → ✅ Sucesso (5 energia novamente)

**Teste com curl:**
```bash
curl http://localhost:3000/energy/refill-now \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🎮 Game Endpoints

### Arquivo Principal

[src/modules/game/game.controller.ts](../src/modules/game/game.controller.ts)

---

### POST `/game/start`

**Status:** 🔒 Protegido  
**Descrição:** Inicia nova sessão de jogo (consome 1 energia) - **Retorna 4 opções de ações!**

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Request:**
```json
{
  "scenario": "fantasy"
}
```

**Cenários disponíveis:**
- `fantasy` - Mundo de fantasia medieval
- `scifi` - Ficção científica futurista
- `cyberpunk` - Cyberpunk distópico
- `mystery` - Detetive noir

**Response (201) - NOVO COM ESCOLHAS:**
```json
{
  "sessionId": "session-uuid-456",
  "scenario": "fantasy",
  "narration": "You wake up in a mysterious tavern with a pint of ale in front of you. The smell of wood smoke and adventure fills the air...",
  "currentState": {
    "health": 100,
    "location": "Tavern in the village",
    "inventory": [
      "Wooden Sword",
      "Healing Potion",
      "Leather Pouch",
      "Torch"
    ]
  },
  "nextActions": [
    "Talk to the bartender and ask for information",
    "Examine the other customers in the tavern",
    "Head toward the door to explore the town",
    "Check your belongings and rest"
  ],
  "energyRemaining": 4,
  "message": "Game session created successfully"
}
```

**Inventário Inicial por Cenário:**

| Cenário | Items |
|---------|-------|
| `fantasy` | Wooden Sword, Healing Potion, Leather Pouch, Torch |
| `scifi` | Plasma Rifle, Energy Cell, Data Pad, Thermal Scanner |
| `cyberpunk` | Cyberdeck, Credstick, Neural Implant, Black ICE Breaker |
| `mystery` | Detective Notebook, Magnifying Glass, Case Files, Voice Recorder |

**Erros:**
- `400` - Sem energia (precisa de 1)
- `400` - Cenário inválido
- `401` - Token inválido

**Teste com curl:**
```bash
curl -X POST http://localhost:3000/game/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"scenario":"fantasy"}' \
  -d '?lang=pt'

# Salvar sessionId para próximas ações:
export SESSION_ID="session-uuid-456"
```

---

### POST `/game/action`

**Status:** 🔒 Protegido  
**Descrição:** Realiza ação dentro do jogo (consome 1 energia) - **Retorna as próximas 4 escolhas!**

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Request:**
```json
{
  "sessionId": "session-uuid-456",
  "action": "Talk to the bartender and ask for information"
}
```

**Response (201) - NOVO COM ESCOLHAS:**
```json
{
  "narration": "The bartender leans over the counter, his weathered face breaking into a knowing smile. 'Ah, a newcomer! I haven't seen you around these parts before. Looking for work? There's always something happening in these lands...'",
  "newState": {
    "health": 100,
    "location": "Tavern Bar Counter",
    "inventory": []
  },
  "nextActions": [
    "Ask about monster hunting opportunities",
    "Inquire about treasure or gold",
    "Request a room to stay the night",
    "Thank the bartender and walk away"
  ],
  "energyRemaining": 3,
  "message": "Action processed successfully"
}
```

**Erros:**
- `400` - Sem energia (precisa de 1)
- `404` - Sessão não existe
- `403` - Sessão pertence a outro usuário
- `400` - Ação vazia

**Teste com curl:**
```bash
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"'$SESSION_ID'","action":"Talk to the bartender and ask for information"}'
```

**Usar uma das nextActions como próxima ação:**
```bash
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"'$SESSION_ID'","action":"Ask about monster hunting opportunities"}'
```

---

### GET `/game/session/:sessionId`

**Status:** 🔒 Protegido  
**Descrição:** Retorna estado completo de uma sessão

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**URL Parameters:**
- `:sessionId` - UUID da sessão (obtém-se em `/game/start`)

**Response (200):**
```json
{
  "sessionId": "session-uuid-456",
  "scenario": "fantasy",
  "userId": "user-uuid-123",
  "currentState": {
    "health": 60,
    "location": "Dark forest",
    "inventory": ["sword", "potion"]
  },
  "narrativeHistory": [
    "You wake up in a tavern...",
    "You head to the forest...",
    "Suddenly, a wolf appears!"
  ],
  "actionsCount": 3,
  "createdAt": "2026-01-11T10:30:00Z"
}
```

**Erros:**
- `404` - Sessão não existe
- `403` - Sessão pertence a outro usuário
- `401` - Token inválido

**Teste com curl:**
```bash
curl http://localhost:3000/game/session/$SESSION_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## �️ Image Endpoints (Lazy Generation + Cache)

### Arquivo Principal

[src/modules/image/image.controller.ts](../src/modules/image/image.controller.ts)

---

### GET `/game/session/:sessionId/image`

**Status:** 🔒 Protegido  
**Descrição:** Gera ou retorna imagem cacheada da cena - **LAZY LOAD + CACHE**

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**URL Parameters:**
- `:sessionId` - UUID da sessão

**Query Parameters (Opcional):**
- `regenerate=true` - Force regenerate image (ignora cache)

**Response (200) - Primeira Chamada (Gera):**
```json
{
  "imageUrl": "https://replicate.delivery/pbxt/.../out.png",
  "cached": false,
  "prompt": "You wake up in a mysterious tavern with a pint of ale in front of you. fantasy art, medieval, magic, detailed, high quality, painted. Professional quality, trending on artstation, 8k, highly detailed",
  "generatedAt": "2026-01-11T15:30:00Z",
  "message": "Image generated successfully (costs ~$0.025)",
  "sessionId": "session-uuid-456"
}
```

**Response (200) - Segunda Chamada (Cache):**
```json
{
  "imageUrl": "https://replicate.delivery/pbxt/.../out.png",
  "cached": true,
  "prompt": "You wake up in a mysterious tavern...",
  "generatedAt": "2026-01-11T15:30:00Z",
  "message": "✅ Image retrieved from cache (instant)",
  "sessionId": "session-uuid-456"
}
```

**Timeline de Custo:**
- Primeira requisição → Gera imagem (~30s) → Custa ~$0.025
- Próximas 24h → Retorna cache (instant) → Grátis ✅
- Após 24h → Expire e gera nova → Custa ~$0.025 novamente

**Teste com curl:**
```bash
# 1. Primeira chamada (gera - espera ~30s)
curl -s http://localhost:3000/game/session/$SESSION_ID/image \
  -H "Authorization: Bearer $TOKEN" | jq '.'

# 2. Segunda chamada (retorna cache - instantâneo)
curl -s http://localhost:3000/game/session/$SESSION_ID/image \
  -H "Authorization: Bearer $TOKEN" | jq '.cached'
# Resultado: true

# 3. Forçar regeneração
curl -s http://localhost:3000/game/session/$SESSION_ID/image?regenerate=true \
  -H "Authorization: Bearer $TOKEN" | jq '.cached'
# Resultado: false
```

---

### GET `/game/image/cache/stats`

**Status:** 🔒 Protegido (Admin)  
**Descrição:** Retorna estatísticas do cache de imagens

**Response (200):**
```json
{
  "totalCached": 42,
  "cacheDir": "/app/cache/images",
  "size": "156.32 MB"
}
```

**Teste com curl:**
```bash
curl http://localhost:3000/game/image/cache/stats \
  -H "Authorization: Bearer $TOKEN"
```

---

## 💰 Modelo de Custo - Lazy Generation

### Sem Otimização (❌ Caro)
```
Cada ação = 1 imagem
Usuário faz 5 ações/dia

100 usuários × 5 ações × $0.025 = $12.50/dia = $375/mês
```

### Com Lazy Load + Cache (✅ Barato)
```
Usuário gera 1 imagem por sessão (quando pede)
Cache por 24h = reusar 0-4 vezes/dia

100 usuários × 1 imagem × $0.025 = $0.08/dia = $2.40/mês
+ ~$10/mês em novas sessões/sessões expiradas

Total: ~$12/mês vs $375/mês = 96% economia! 🎉
```

---

## 🏗️ Arquitetura - Cache

```
┌─ Usuário solicita imagem
│  │
│  ├─ ImageService.getOrGenerateImage()
│  │  │
│  │  ├─ Cache hit? → Retorna URL (0.1s)
│  │  │
│  │  └─ Cache miss?
│  │     │
│  │     ├─ Replicate API → Gera imagem (30s)
│  │     ├─ Salva em cache/images/{sessionId}.json
│  │     └─ Retorna URL
│  │
│  └─ Resposta com { imageUrl, cached: true|false }
```

### Cache Storage

```
cache/
  images/
    session-uuid-123.json  (CacheEntry)
    session-uuid-456.json  (CacheEntry)
    session-uuid-789.json  (CacheEntry)
```

**CacheEntry:**
```typescript
{
  "imageUrl": "https://...",
  "prompt": "A tavern scene...",
  "generatedAt": "2026-01-11T15:30:00Z",
  "expiresAt": "2026-01-12T15:30:00Z"  // 24h
}
```

---

## 🔧 Configuração (.env)

```bash
# Replicate API (Stable Diffusion)
REPLICATE_API_KEY=your_replicate_token_here
```

Obter API Key em: https://replicate.com/api

---

## 📊 Fluxo Completo com Imagem

```bash
# 1. Registrar e logar
TOKEN=$(curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test'$(date +%s)'@test.com","password":"Pass123!"}' | jq -r '.token')

# 2. Iniciar jogo
RESPONSE=$(curl -s -X POST http://localhost:3000/game/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"scenario":"fantasy"}')
SESSION_ID=$(echo "$RESPONSE" | jq -r '.sessionId')

# 3. Solicitar imagem (primeira: gera)
curl -s http://localhost:3000/game/session/$SESSION_ID/image \
  -H "Authorization: Bearer $TOKEN" | jq '.message'
# Result: "Image generated successfully (costs ~$0.025)"

# 4. Solicitar novamente (segunda: cache)
curl -s http://localhost:3000/game/session/$SESSION_ID/image \
  -H "Authorization: Bearer $TOKEN" | jq '.message'
# Result: "✅ Image retrieved from cache (instant)"

# 5. Ver estatísticas
curl -s http://localhost:3000/game/image/cache/stats \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

### Arquivo Principal

[src/modules/users/users.controller.ts](../src/modules/users/users.controller.ts)

---

### GET `/users/profile`

**Status:** 🔒 Protegido  
**Descrição:** Retorna perfil do usuário autenticado

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "id": "user-uuid-123",
  "email": "user@example.com",
  "energy": 4,
  "lastEnergyRefill": "2026-01-10T00:00:00Z",
  "totalGamesStarted": 5,
  "totalActionsPerformed": 23,
  "createdAt": "2026-01-08T15:30:00Z"
}
```

**Teste com curl:**
```bash
curl http://localhost:3000/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

---

### GET `/users/sessions`

**Status:** 🔒 Protegido  
**Descrição:** Lista todas as sessões de jogo do usuário

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "total": 3,
  "sessions": [
    {
      "sessionId": "session-uuid-456",
      "scenario": "fantasy",
      "actionsCount": 5,
      "status": "active",
      "createdAt": "2026-01-11T10:30:00Z"
    },
    {
      "sessionId": "session-uuid-789",
      "scenario": "scifi",
      "actionsCount": 0,
      "status": "active",
      "createdAt": "2026-01-11T09:15:00Z"
    }
  ]
}
```

**Teste com curl:**
```bash
curl http://localhost:3000/users/sessions \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📊 Fluxo Completo de Teste

### 1. Registrar usuário
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"player1@game.com","password":"Pass123!"}'

export TOKEN="eyJhbGc..."  # do response
```

### 2. Verificar energia
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"

# Resposta: energy = 5
```

### 3. Iniciar jogo
```bash
curl -X POST http://localhost:3000/game/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"scenario":"fantasy"}'

export SESSION_ID="session-..."  # do response
```

### 4. Realizar ações (5x)
```bash
for i in {1..5}; do
  curl -X POST http://localhost:3000/game/action \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"sessionId\":\"$SESSION_ID\",\"action\":\"Action number $i\"}"
  sleep 1
done
```

### 5. Verificar energia (deve estar 0)
```bash
curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"

# Resposta: energy = 0
```

### 6. Tentar ação com sem energia (deve falhar)
```bash
curl -X POST http://localhost:3000/game/action \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\":\"$SESSION_ID\",\"action\":\"This should fail\"}"

# Resposta: 400 - "Insufficient energy"
```

### 7. Ver perfil
```bash
curl http://localhost:3000/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

### 8. Ver histórico de sessões
```bash
curl http://localhost:3000/users/sessions \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🛠️ Ferramentas para Testar Endpoints

### Opção 1: Swagger UI (Recomendado)

O Swagger já está integrado! Acesse:

```
http://localhost:3000/api/docs
```

**Vantagens:**
- Interface visual
- Testa endpoints direto
- Vê schemas de request/response
- Salva tokens automaticamente

---

### Opção 2: Insomnia

Download: https://insomnia.rest/

**Passos:**
1. Abra Insomnia
2. `New Request` → POST → `http://localhost:3000/auth/register`
3. Body → JSON → adicione credenciais
4. Salve token em variável de ambiente
5. Use token em próximas requisições

---

### Opção 3: Postman

Download: https://www.postman.com/

**Similar ao Insomnia, recomendado para times**

---

### Opção 4: cURL (Linha de Comando)

**Vantagem:** Nenhuma dependência, testa rápido

```bash
# Exemplo completo
TOKEN=$(curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Pass123!"}' | jq -r '.token')

curl http://localhost:3000/energy/status \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📝 Erros Comuns

| Erro | Causa | Solução |
|------|-------|--------|
| `Cannot GET /endpoint` | Endpoint não existe | Verificar [ENDPOINTS.md](ENDPOINTS.md) |
| `401 Unauthorized` | Token inválido/expirado | Fazer login novamente |
| `403 Forbidden` | Não tem permissão | Verificar se dados pertencem ao usuário |
| `404 Not Found` | Resource não existe | Verificar IDs (sessionId, etc) |
| `400 Bad Request` | Validação falhou | Verificar formato do request |
| `500 Internal Server Error` | Erro no servidor | Verificar logs (npm run start:dev) |

---

## 🔍 Debugging

### Ver logs do servidor

```bash
npm run start:dev

# Procure por:
# - [NestFactory] Nest application successfully started
# - [RoutesResolver] Game{...} routes
# - Erros específicos do seu endpoint
```

### Ver dados no banco

```bash
npm run db:studio

# Abre Prisma Studio no navegador
# Veja: Users, GameSessions, GameActions, Transactions
```

### Verificar JWT Token

```bash
# Decodificar token (sem verificar assinatura)
echo $TOKEN | jq -R 'split(".") | map(@base64d) | .[1]'

# Deve aparecer:
# {"id":"user-uuid","email":"...","iat":...,"exp":...}
```

---

## 📚 Referências

| Arquivo | Conteúdo |
|---------|----------|
| [src/modules/auth/auth.controller.ts](../src/modules/auth/auth.controller.ts) | Definição dos endpoints Auth |
| [src/modules/game/game.controller.ts](../src/modules/game/game.controller.ts) | Definição dos endpoints Game |
| [src/modules/energy/energy.controller.ts](../src/modules/energy/energy.controller.ts) | Definição dos endpoints Energy |
| [src/modules/users/users.controller.ts](../src/modules/users/users.controller.ts) | Definição dos endpoints Users |
| [docs/testing/TESTE_CRONOGRAMA.md](./testing/TESTE_CRONOGRAMA.md) | Plano de testes completo |
| [docs/COMECE_AQUI.md](./guides/COMECE_AQUI.md) | Guia de início rápido |

---

## ✅ Status dos Endpoints

| Endpoint | Método | Status | Protegido | Cache |
|----------|--------|--------|-----------|-------|
| `/` | GET | ✅ | ❌ | ❌ |
| `/auth/register` | POST | ✅ | ❌ | ❌ |
| `/auth/login` | POST | ✅ | ❌ | ❌ |
| `/energy/status` | GET | ✅ | 🔒 | ❌ |
| `/energy/refill-now` | GET | ✅ | 🔒 | ❌ |
| `/game/start` | POST | ✅ | 🔒 | ❌ |
| `/game/action` | POST | ✅ | 🔒 | ❌ |
| `/game/session/:id` | GET | ✅ | 🔒 | ❌ |
| `/game/session/:id/image` | GET | ✅ | 🔒 | ✅ LAZY |
| `/game/image/cache/stats` | GET | ✅ | 🔒 | ❌ |
| `/users/profile` | GET | ✅ | 🔒 | ❌ |
| `/users/sessions` | GET | ✅ | 🔒 | ❌ |

---

**Última atualização:** 11 de Janeiro de 2026  
**Mantido por:** Arquitetura Backend
