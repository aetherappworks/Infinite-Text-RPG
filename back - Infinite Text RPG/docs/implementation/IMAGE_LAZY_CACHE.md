# 🖼️ Lazy Generation + Cache - Image Service

**Data:** 11 de Janeiro de 2026  
**Feature:** Image generation under demand with 24h cache  
**Status:** ✅ Implementado

---

## 🎯 O que foi criado

### 1. ImageService (Serviço de Imagens)

**Arquivo:** [src/modules/image/image.service.ts](../src/modules/image/image.service.ts)

**Funcionalidades:**
- ✅ **Lazy Generation** - Gera imagem apenas quando solicitado
- ✅ **File-based Cache** - Salva em `cache/images/{sessionId}.json`
- ✅ **24h Expiry** - Cache expira após 24 horas
- ✅ **Replicate Integration** - Usa Stable Diffusion via Replicate API
- ✅ **Prompt Optimization** - Extrai elementos visuais da narração
- ✅ **Cache Statistics** - Monitora quantidade e tamanho do cache

### 2. ImageController (Endpoints)

**Arquivo:** [src/modules/image/image.controller.ts](../src/modules/image/image.controller.ts)

**Endpoints:**
- `GET /game/session/:id/image` - Gera ou retorna image
- `GET /game/image/cache/stats` - Estatísticas do cache

### 3. ImageModule (Módulo)

**Arquivo:** [src/modules/image/image.module.ts](../src/modules/image/image.module.ts)

---

## 💾 Arquitetura de Cache

### File Storage

```
project-root/
  cache/
    images/
      session-123.json  ← Cached for 24h
      session-456.json
      session-789.json
```

### CacheEntry Structure

```typescript
interface CacheEntry {
  imageUrl: string;           // URL da imagem gerada
  prompt: string;             // Prompt usado
  generatedAt: string;        // ISO timestamp
  expiresAt: string;          // ISO timestamp (+24h)
}
```

### Exemplo de Cache File

```json
{
  "imageUrl": "https://replicate.delivery/pbxt/5g8q2h1s8/out-0.png",
  "prompt": "You wake up in a mysterious tavern with a pint of ale. fantasy art, medieval, magic, detailed, high quality, painted. Professional quality, trending on artstation, 8k, highly detailed",
  "generatedAt": "2026-01-11T15:30:00Z",
  "expiresAt": "2026-01-12T15:30:00Z"
}
```

---

## 🔄 Fluxo de Requisição

### Primeira Requisição (Cache Miss)

```
1. GET /game/session/session-123/image
   │
   ├─ ImageService.getOrGenerateImage(sessionId, narration, scenario)
   │  │
   │  ├─ getCachedImage(sessionId)
   │  │  └─ ❌ Não existe em cache/images/session-123.json
   │  │
   │  ├─ buildPrompt(narration, scenario)
   │  │  └─ Extrai elementos visuais + adds style
   │  │
   │  ├─ generateImageWithReplicate(prompt)
   │  │  ├─ POST https://api.replicate.com/v1/predictions
   │  │  ├─ Poll until success (~30s)
   │  │  └─ Retorna https://replicate.delivery/.../out.png
   │  │
   │  ├─ cacheImage(sessionId, imageUrl, prompt)
   │  │  └─ Salva em cache/images/session-123.json
   │  │
   │  └─ Retorna { imageUrl, cached: false, prompt, generatedAt }
   │
   └─ Response 200 (time: ~30-35s)
```

### Segunda Requisição (Cache Hit - Same Day)

```
1. GET /game/session/session-123/image
   │
   ├─ ImageService.getOrGenerateImage(sessionId, narration, scenario)
   │  │
   │  ├─ getCachedImage(sessionId)
   │  │  ├─ ✅ Encontra cache/images/session-123.json
   │  │  ├─ Verifica expiresAt vs now
   │  │  │  └─ ✅ Ainda válido (< 24h)
   │  │  └─ Retorna CacheEntry
   │  │
   │  └─ Retorna { imageUrl, cached: true, prompt, generatedAt }
   │
   └─ Response 200 (time: ~0.1s) ✨
```

### Terceira Requisição (Cache Expired - Next Day)

```
1. GET /game/session/session-123/image
   │
   ├─ ImageService.getOrGenerateImage(sessionId, narration, scenario)
   │  │
   │  ├─ getCachedImage(sessionId)
   │  │  ├─ ✅ Encontra cache/images/session-123.json
   │  │  ├─ Verifica expiresAt vs now
   │  │  │  └─ ❌ Expirado (> 24h)
   │  │  ├─ Delete cache/images/session-123.json
   │  │  └─ Retorna null
   │  │
   │  ├─ generateImageWithReplicate(prompt) ← Gera nova
   │  ├─ cacheImage(sessionId, ...) ← Salva nova
   │  │
   │  └─ Retorna { imageUrl, cached: false, prompt, generatedAt }
   │
   └─ Response 200 (time: ~30-35s)
```

---

## 💰 Análise de Custo

### Cenário: 100 Usuários

**Sem Otimização (❌):**
```
5 ações/usuário/dia × $0.025/imagem = $0.125/usuário/dia
100 usuários × $0.125 = $12.50/dia = $375/mês
```

**Com Lazy + Cache (✅):**
```
1 imagem por sessão (quando pede) × $0.025 = $0.025/usuário/dia
100 usuários × $0.025 = $2.50/dia = $75/mês

+ 10% de cache misses (expirou ou nova sessão)
= $75 × 0.1 = $7.50/mês adicional

Total: ~$82.50/mês vs $375/mês = 78% economia! 🎉
```

### Distribuição de Custo

| Evento | Frequência | Custo |
|--------|-----------|-------|
| Primeira imagem da sessão | 1x per session | $0.025 |
| Cache hit | 4-5x per session | $0 |
| Cache miss (expirou) | 1x per 24h | $0.025 |

---

## 🔧 Setup

### 1. Instalar axios (ja feito)

```bash
npm install axios
```

### 2. Configurar .env

```bash
# Replicate API Key
REPLICATE_API_KEY=your_replicate_api_token
```

Obter em: https://replicate.com/account/api-tokens

### 3. Cache Directory

Criado automaticamente em:
```
project-root/cache/images/
```

---

## 📝 Uso

### Gerar ou Obter Imagem

```bash
# Primeira requisição (gera)
curl -s http://localhost:3000/game/session/abc123/image \
  -H "Authorization: Bearer $TOKEN" | jq '.cached'
# false

# Segunda requisição (cache)
curl -s http://localhost:3000/game/session/abc123/image \
  -H "Authorization: Bearer $TOKEN" | jq '.cached'
# true

# Forçar regeneração
curl -s http://localhost:3000/game/session/abc123/image?regenerate=true \
  -H "Authorization: Bearer $TOKEN" | jq '.cached'
# false
```

### Ver Estatísticas

```bash
curl -s http://localhost:3000/game/image/cache/stats \
  -H "Authorization: Bearer $TOKEN"

# Response:
{
  "totalCached": 42,
  "cacheDir": "/app/cache/images",
  "size": "156.32 MB"
}
```

---

## 🚀 Prompt Engineering

### System Prompt

O prompt é construído dinamicamente:

```typescript
private buildPrompt(narration: string, scenario: string): string {
  const styleMap = {
    fantasy: 'fantasy art, medieval, magic, detailed, high quality, painted',
    scifi: 'sci-fi, futuristic, neon, cyberpunk, digital art, high detail',
    cyberpunk: 'cyberpunk, neon lights, dystopian, detailed, 2077',
    mystery: 'noir, detective, mystery, moody lighting, detailed',
  };

  return `${narrativeSnippet}. ${style}. Professional quality, trending on artstation, 8k, highly detailed`;
}
```

### Exemplos

**Fantasy:**
```
"You wake up in a mysterious tavern with a pint of ale in front of you. The smell of wood smoke and adventure fills the air. fantasy art, medieval, magic, detailed, high quality, painted. Professional quality, trending on artstation, 8k, highly detailed"
```

**Cyberpunk:**
```
"Neon lights flicker above the dirty streets of downtown sector 7. Your neural implant tingles with danger. cyberpunk, neon lights, dystopian, detailed, 2077. Professional quality, trending on artstation, 8k, highly detailed"
```

---

## 🔄 Limpeza de Cache

### Automática (24h Expiry)

Expires são checados automaticamente:
```typescript
const expiresAt = new Date(data.expiresAt);
if (expiresAt < new Date()) {
  fs.unlinkSync(cacheFile);  // Delete
}
```

### Manual (Admin)

```typescript
// Limpar cache expirado
const cleared = await imageService.clearExpiredCache();
console.log(`Deleted ${cleared} expired cache files`);
```

---

## 📊 Response Schema

### Success (200)

```json
{
  "imageUrl": "https://replicate.delivery/...",
  "cached": true,
  "prompt": "A mysterious tavern...",
  "generatedAt": "2026-01-11T15:30:00Z",
  "message": "✅ Image retrieved from cache (instant)",
  "sessionId": "session-123"
}
```

### Error (400/404/500)

```json
{
  "statusCode": 400,
  "message": "Failed to generate image. Please try again later.",
  "error": "Bad Request"
}
```

---

## 🎯 Próximas Otimizações

### 1. Redis Cache (em vez de File)

Para production com múltiplas instâncias:

```typescript
constructor(private redis: RedisService) {}

private getCachedImage(sessionId: string): CacheEntry | null {
  return this.redis.get(`image:${sessionId}`);
}

private cacheImage(sessionId: string, imageUrl: string, prompt: string) {
  this.redis.set(`image:${sessionId}`, cacheEntry, 86400); // 24h
}
```

### 2. CDN Cache Headers

```typescript
res.set('Cache-Control', 'public, max-age=86400');
res.set('ETag', `"${sessionId}-v1"`);
```

### 3. Batch Generation

Gerar imagens para múltiplas sessões em paralelo:

```typescript
async generateBatch(sessionIds: string[]) {
  return Promise.all(
    sessionIds.map(id => this.getOrGenerateImage(id, ...))
  );
}
```

### 4. WebP/Compression

Comprimir imagens antes de cachear:

```typescript
import sharp from 'sharp';

const compressed = await sharp(imageBuffer)
  .webp({ quality: 80 })
  .toBuffer();
```

---

## ✅ Checklist

- [x] ImageService criado com cache
- [x] ImageController com endpoints
- [x] ImageModule adicionado ao AppModule
- [x] Replicate API integration
- [x] File-based cache storage
- [x] 24h expiry logic
- [x] Compilação: 0 erros
- [x] Documentação completa
- [ ] Testes unitários
- [ ] Testes E2E
- [ ] Redis cache (futuro)

---

**Implementado por:** AI Agent  
**Tempo:** ~15 minutos  
**Complexidade:** Média - Cache + API Integration
