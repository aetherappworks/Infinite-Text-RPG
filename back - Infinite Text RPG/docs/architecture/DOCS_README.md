# Infinite Text RPG

**Infinite Text RPG** é um jogo narrativo infinito baseado em texto, onde cada decisão do jogador molda a história em tempo real, utilizando **Inteligência Artificial como mestre de RPG**.

> Cada ação gera uma nova narrativa. Nenhuma história é igual à outra.

---

## 🎮 Visão Geral do Produto

O jogo combina:
- Narrativa procedural gerada por IA
- Sistema de energia e progressão
- Múltiplos cenários (ex: D&D, Stranger Things)
- Backend robusto para escalar usuários e sessões

🎯 **Objetivo:** criar uma experiência imersiva, infinita e monetizável, com baixo custo inicial.

---

## 🧠 Uso de Inteligência Artificial

A IA atua como o **Mestre do Jogo (Game Master)**.

### Funcionalidades com IA

- Continuação dinâmica da narrativa
- Reação às escolhas do jogador
- Atualização do estado do jogo (vida, itens, local)
- Manutenção de coerência narrativa

A IA **nunca é acessada diretamente pelo frontend** — toda interação ocorre via backend.

---

## 🏗️ Arquitetura Geral

### Frontend (React Native)

Responsável apenas por:
- Exibir narrativa
- Capturar escolhas
- Exibir status do jogador

Tecnologias:
- React Native
- React Navigation
- Zustand ou Context API
- Axios

---

### Backend (NestJS)

O backend é o **cérebro do jogo**, responsável por regras, segurança e integração com IA.

Tecnologias:
- **Node.js**
- **NestJS**
- **TypeScript**
- **Prisma ORM**
- **PostgreSQL ou MongoDB**
- **JWT Authentication**
- **Swagger (OpenAPI)**

---

## 📦 Estrutura do Projeto (NestJS)

src/
├─ modules/
│ ├─ auth/
│ ├─ users/
│ ├─ game/
│ ├─ ai/
│ ├─ energy/
│ └─ monetization/
├─ common/
│ ├─ guards/
│ ├─ decorators/
│ └─ filters/
├─ prisma/
├─ app.module.ts
└─ main.ts


Arquitetura **modular**, escalável e orientada a domínio.

---

## ⚙️ Principais Módulos

### Game Module
- Criar sessão
- Processar ações
- Atualizar estado do jogo

### AI Integration Module
- Construção de prompts
- Comunicação com OpenAI
- Parsing da resposta (texto + JSON)

### Energy Module
- Verificação de energia
- Recarga por tempo
- Consumo por ação

### User Module
- Autenticação
- Progresso
- Histórico de sessões

### Monetization Module
- Compras in-app
- Recompensas por anúncios
- Validação server-side

---

## 🔒 Segurança

- JWT Authentication
- Chaves da OpenAI apenas no backend
- Validação de inputs
- Verificação de compras e anúncios no servidor

---

## 💰 Monetização

- Sistema de energia (vidas)
- Compra de energia
- Recompensa por anúncios
- Expansões de cenários (futuro)

---

## 🛣️ Roadmap

- Novos cenários
- Sistema de conquistas
- Multiplayer assíncrono
- Marketplace de histórias

---

## 🎯 Status

🚧 **Em desenvolvimento ativo**

Projeto focado em:
- Backend NestJS profissional
- Integração real com IA
- Arquitetura escalável
- Monetização segura

---

## 👨‍💻 Autor

Desenvolvido por **[Seu Nome]**  
Backend Engineer | NestJS | AI | Game Backend

---

## 📄 Licença

MIT
