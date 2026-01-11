# 💰 Infinite Text RPG — Estratégia de Monetização

## Visão Geral

Este documento descreve a **estratégia oficial de monetização** do **Infinite Text RPG**, com foco em:

- ✅ Custo variável de IA (OpenAI)
- ✅ Retenção de jogadores
- ✅ Progressão natural de produto
- ✅ Segurança e validação server-side com NestJS
- ✅ Modelo sustentável e escalável

**Objetivo:** Criar um modelo **não intrusivo** que respeite a experiência narrativa do jogador enquanto gera receita consistente.

---

## 🎯 Princípios da Monetização

1. **Nunca quebrar a narrativa**
2. **Limitar custos de IA sem frustrar**
3. **Monetizar continuidade emocional**
4. **Backend sempre como fonte da verdade**
5. **Começar simples, escalar com dados**

---

## 🧩 Modelo de Monetização: Freemium + Assinatura

> **Freemium + Sistema de Energia + Assinatura Premium + Conteúdo Premium**

### 📊 Prioridade de Impacto (Receita)

| Posição | Método | % Receita | Implementação |
|---------|--------|-----------|-----------------|
| 1️⃣ | Assinatura Premium | 60% | Mês 2 |
| 2️⃣ | Energia (Microtransações) | 30% | Mês 1 |
| 3️⃣ | Cenários Premium | 8% | Mês 3 |
| 4️⃣ | Ads Rewarded | 2% | Mês 2 |

---

## 🟢 Plano Free: Entrada Natural

Todos os jogadores começam no plano gratuito.

### Limites Diários
| Recurso | Limite | Recarga |
|---------|--------|---------|
| Energia | 10/dia | 1 a cada 60 min |
| Cenários | 1-2 desbloqueados | - |
| Contexto IA | Normal | - |
| Ads | Opcionais | - |

---

## 🔋 Sistema de Energia (Core da Monetização)

### Como Funciona
- Cada ação do jogador consome **1 energia**
- Sem energia, o jogador pode:
  - Esperar a recarga
  - Assistir a um anúncio
  - Comprar energia

### Pacotes de Energia (Exemplo)
| Pacote | Energia | Preço |
|------|--------|------|
| Small | 20 | US$ 0.99 |
| Medium | 50 | US$ 1.99 |
| Large | 200 | US$ 4.99 |

📌 Energia **não expira**  
📌 Tudo validado no backend (NestJS)

---

## ⭐ Assinatura Premium: Principal Receita

**Preço:** US$ 4.99 – 7.99/mês (região dependente)

### Benefícios
| Benefício | Free | Premium |
|-----------|------|---------|
| Energia diária | 10 | 200 |
| Recarga por ação | 60 min | 5 min |
| Cenários | 1-2 | Todos |
| Contexto IA | Limitado | Expandido |
| Histórico | 10 ações | Ilimitado |
| Anúncios | Sim | Não |

### Estratégia de Soft Cap
Para evitar custos infinitos de IA:
- Limite invisível em tokens/dia
- Degradação suave de qualidade após limite
- Mensagem amigável ao jogador

---

## 🎭 Conteúdo Premium: Monetizar Histórias

Venda **histórias**, não mecânicas.

### Tipos de Conteúdo Premium
| Tipo | Preço | Descrição |
|------|-------|-----------|
| Cenário Completo | US$ 2.99 | Campanha com 30+ ações |
| Colab com Autor | US$ 3.99 | Histórias de criadores |
| Expansão Sazonal | US$ 1.99 | Eventos temáticos |
| DLC História | US$ 4.99 | Continuação de saga |

### Recomendação
- Manter **cenários base gratuitos** e de qualidade
- Oferecer premium como "bônus" e não essencial
- Revisar após 3 meses de dados reais

---

## 📺 Anúncios (Ads Rewarded)

⚠️ **Nunca usar banners ou interstitials**

### Uso Permitido
- Assistir anúncio para ganhar +3 energias
- Cooldown de 30–60 minutos

🎯 Ads como **escape**, não como base de receita

---

## � Implementação Técnica: Backend-First

Toda validação acontece no **NestJS Backend**.

### Arquitetura de Validação
```
Frontend (Requisição)
    ↓
Controller (Autorização)
    ↓
Guard JWT (Autenticação)
    ↓
Service (Lógica de Negócio)
    ↓
Prisma (Persistência)
    ↓
Database (Source of Truth)
```

### Módulos Envolvidos
- `AuthModule` - Validação de tokens
- `EnergyModule` - Consumo/recarga
- `MonetizationModule` - Compras e planos
- `GameModule` - Limites por plano

### Proteções Implementadas
✅ Consumo de energia validado  
✅ Compras verificadas com Stripe  
✅ Recompensas de ads auditadas  
✅ Logs de todas as transações

---

## 💻 Implementação Técnica (Resumo)

### Módulos Envolvidos (NestJS)
- `EnergyModule`
- `MonetizationModule`
- `UserModule`
- `GameModule`

### Responsabilidades
- Controle de limites
- Auditoria de transações
- Registro de consumo de IA
- Aplicação de regras por plano

---

## � Projeção Financeira: Modelo Conservador

### Cenário: 1.000 Usuários Ativos/Mês

| Métrica | Volume | Taxa | Valor |
|---------|--------|------|-------|
| Premium (5% DAU) | 50 | US$6 | **US$ 300** |
| Energia (10% MAU) | 100 | US$3 | **US$ 300** |
| Conteúdo (2% MAU) | 20 | US$3 | **US$ 60** |
| Ads (1% DAU) | 10 | US$5 | **US$ 50** |

### Resumo Financeiro
```
Receita Bruta:        US$ 710/mês
Custos OpenAI:       -US$ 150/mês (20% receita)
Custos Stripe (2.9%): -US$ 21/mês
Custos Infra:        -US$ 100/mês

Margem Líquida:       US$ 439/mês (62%)
```

### Escalabilidade
- 10k usuários = **US$ 4.3k/mês** (sustentável)
- 100k usuários = **US$ 43k/mês** (produto viável)

---

## 🗓️ Roadmap de Implementação

### Mês 1 (MVP)
- ✅ Sistema de energia básico
- ✅ Limites diários
- ✅ Backend validation
- 🔲 Sem monetização ativa

### Mês 2 (Early Revenue)
- ✅ Compra de energia (Stripe)
- ✅ Assinatura Premium (basic)
- ✅ Ads rewarded (voluntários)
- 📊 Coletar métricas

### Mês 3+ (Scale & Optimize)
- ✅ Conteúdo Premium
- ✅ Ajustes de preço por região
- ✅ Análise de cohort
- 📈 Otimizar funnel de conversão

---

## 💡 Princípio Central

> O jogador não paga por **energia**.  
> Ele paga para **não interromper a história**.

O Infinite Text RPG monetiza **continuidade emocional**, gerando:
- ✅ Alta retenção (não força logout)
- ✅ Baixo churn (respeitoso)
- ✅ Receita recorrente (assinatura)
- ✅ Escalabilidade (margem alta)

---

## 📌 Status

📄 Documento vivo  
Atualizado conforme métricas reais de uso
