# 🏗️ Arquitetura & Design

Documentação de design, visão do produto e arquitetura técnica.

## 📚 Documentos

### 1. 📋 [DOCS_PRD.md](DOCS_PRD.md) - PRD Técnico
**Tempo:** 15 min | **Para:** Arquitetos/Líderes técnicos

Especificação técnica:
- Visão do produto
- Modelo de domínio
- Arquitetura de camadas
- Regras de negócio
- Endpoints especificados
- Prompt engineering base
- Métricas de sucesso

👉 **Referência oficial do projeto**

---

### 2. 📖 [DOCS_README.md](DOCS_README.md) - Visão Geral Completa
**Tempo:** 15 min | **Para:** Todos

Inclui:
- Visão do produto
- Uso de IA
- Arquitetura geral
- Frontend e backend
- Estrutura do projeto
- Módulos principais
- Segurança
- Monetização
- Roadmap
- Direitos autorais

---

## 🎯 Para Entender O Projeto

### Leitura Sequencial Recomendada

```
1. DOCS_README.md      (Visão geral)
    ↓
2. DOCS_PRD.md        (Especificação técnica)
    ↓
3. ../setup/BACKEND_SETUP.md (Implementação)
```

---

## 📊 Diagrama de Arquitetura

```
Frontend (React Native/Web)
    ↓ HTTP REST
Backend (NestJS)
├── Controllers
├── Services  ← Lógica de negócio
├── Prisma    ← ORM
└── Database (PostgreSQL)
    ↓
External APIs
├── OpenAI   ← IA
└── Stripe   ← Pagamentos (futuro)
```

---

## 🔗 Relacionamentos Entre Documentos

| Se você quer | Leia | Depois consulte |
|--------------|------|-----------------|
| Entender o produto | DOCS_README.md | DOCS_PRD.md |
| Design técnico | DOCS_PRD.md | BACKEND_SETUP.md |
| Implementar | BACKEND_SETUP.md | QUICK_START.md |

---

**Status:** ✅ Pronto  
**Últimas atualizações:** 07/01/2025
