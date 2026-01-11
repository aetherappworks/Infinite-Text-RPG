# Infinite Text RPG — PRD Técnico (NestJS)

Este documento descreve o **PRD técnico** do Infinite Text RPG, com foco em backend, IA generativa e escalabilidade.

---

## 1. Visão do Produto

Infinite Text RPG é um jogo narrativo infinito onde cada ação do jogador gera uma continuação única da história, mediada por IA.

---

## 2. Arquitetura

- Monolito modular (NestJS)
- API-first
- Stateless
- Sessões persistidas

Camadas:
- Controllers
- Services
- Game Logic
- Infrastructure (DB, IA)

---

## 3. Modelo de Domínio

### User
- id
- email
- energy
- lastEnergyRefill

### GameSession
- id
- userId
- scenario
- currentState (JSON)
  - health
  - location
  - inventory
  - narrativeContext

---

## 4. Regras de Negócio

- Cada ação consome 1 energia
- Sem energia, ação é bloqueada
- IA nunca é acessada pelo frontend
- Estado sempre validado no servidor

---

## 5. Endpoints (MVP)

### Auth
POST /auth/login
POST /auth/register

### Game
POST /game/start
POST /game/action

Payload `/game/action`:
```json
{
  "sessionId": "uuid",
  "action": "Lutar"
}
Resposta:
{
  "narration": "Texto gerado...",
  "newState": { }
}

6. Prompt Base da IA
Você é um mestre de RPG imersivo no universo [cenário].
CONTEXTO ATUAL: [estado do jogador].
HISTÓRICO RECENTE: [últimas ações].
AÇÃO DO JOGADOR: "[ação]".

Responda com narrativa e um JSON final:
{ "healthChange": 0, "itemFound": null, "locationChange": "..." }

7. Métricas de Sucesso

Sessões ativas

Ações por usuário

Retenção

Conversão para compra

8. Status

📌 Documento vivo

---

### 🔥 Observação estratégica (importante)
Esse projeto:
- É **muito forte para portfólio**
- Demonstra **IA + backend + monetização**
- Tem **potencial real de MVP público**

Se quiser, no próximo passo posso:
- 🧱 Gerar **schema Prisma**
- 🔧 Criar **boilerplate NestJS completo**
- 🎮 Implementar **/game/action real**
- 🧠 Refinar **prompt engineering**
- 📊 Planejar **custos e limites de IA**

Essa ideia está **nível produto de verdade**.
