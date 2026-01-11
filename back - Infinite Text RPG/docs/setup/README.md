# ⚙️ Setup & Configuração

Documentação técnica de instalação, configuração e monetização.

## 📚 Documentos

### 1. 🔧 [BACKEND_SETUP.md](BACKEND_SETUP.md) - Setup Técnico Completo
**Tempo:** 20 min | **Para:** Desenvolvedores

Contém:
- Instalação de dependências
- Configuração do banco de dados
- Descrição de endpoints
- Estrutura de dados
- Arquitetura
- Troubleshooting avançado

👉 **Consulte para dúvidas técnicas**

---

### 2. 💰 [MONETIZATION_STRATEGY.md](MONETIZATION_STRATEGY.md) - Estratégia de Monetização
**Tempo:** 15 min | **Para:** Product/Business/Dev

Modelo de receita:
- Plano Free (10 ações/dia)
- Assinatura Premium (US$ 4.99/mês)
- Compra de Energia (microtransações)
- Conteúdo Premium (cenários)

Inclui:
- Tabelas de preços
- Projeção financeira
- Roadmap de implementação
- Backend validation architecture

---

## 🎯 Quando Consultar

| Cenário | Documento |
|---------|-----------|
| "Qual é o preço do Premium?" | MONETIZATION_STRATEGY.md |
| "Como funciona o sistema de energia?" | MONETIZATION_STRATEGY.md |
| "Qual é a receita esperada?" | MONETIZATION_STRATEGY.md |
| "Erro ao conectar DB" | BACKEND_SETUP.md |
| "Como funciona a autenticação?" | BACKEND_SETUP.md |
| "Qual é a estrutura de dados?" | BACKEND_SETUP.md |

---

## ✅ Checklist de Setup

- [ ] Copiar `.env.example` para `.env`
- [ ] Preencher `DATABASE_URL`
- [ ] Preencher `OPENAI_API_KEY`
- [ ] Preencher `JWT_SECRET`
- [ ] Executar `npm run db:migrate`
- [ ] Executar `npm run start:dev`
- [ ] Acessar `http://localhost:3000/docs`

---

**Status:** ✅ Pronto  
**Últimas atualizações:** 07/01/2025
