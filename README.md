# Hub Analítico — WFM & Operations Analytics | Adriano Marenoski

> **English summary (for international recruiters):** Public Workforce Management (WFM) and Operations Analytics portfolio by [Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski). Built with TypeScript, React, and Vitest, it pairs a multi-site Capacity dashboard with an **interval-based Erlang A / Erlang C staffing engine** (24 x 30-min slots, log-space stable past 500+ agents), an **AI Containment + Escalated AHT uplift simulator** (modeling hybrid AI + human queues), and a **Decisions & Assumptions** page documenting mathematical premises, known limits, and 16 automated reference benchmark tests. Runs 100% client-side on deterministic synthetic data (*NorteSul Operações*).

---

Ambiente web analítico criado como portfólio público por [Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski).

O projeto demonstra na prática modelagem real de **Workforce Management (WFM)** aplicada a operações híbridas (humanos + IA), combinando motor probabilístico de filas por intervalo, documentação transparente de premissas/limites e entrega web enxuta sem dependência de licenças extras de BI.

> Esta demonstração roda 100% no navegador com dados fictícios e determinísticos da empresa **NorteSul Operações**, sem login e sem vínculo com dados reais de clientes ou empresas.

## Destaques técnicos

### 1. Motor Erlang A e Erlang C por intervalo (`src/utils/erlang.ts`)
- **Erlang A (M/M/N+M, padrão):** modela paciência média na fila, taxa real de abandono e ocupação efetiva mesmo sob sobrecarga ($A \ge N$).
- **Erlang C (M/M/N, referência):** alternável em 1 clique no simulador para comparação direta.
- **Estabilidade numérica:** recorrência exata de Erlang B (evita overflow de fatorial acima de 170 agentes), normalização da cauda de Erlang A em log-space e integral de SLA via regra de Simpson adaptativa.
- **Curva intradia:** 24 intervalos de 30 minutos (08:00–19:30) com teto de ocupação de 85% e conversão para HC presente/escalado via horas líquidas produtivas e absenteísmo.
- **Validado em `vitest` (`src/utils/erlang.test.ts`):** 16 testes cobrindo tabelas clássicas de Erlang C (`A=1, N=2`; `A=10, N=14`; `A=25, N=30`; `A=450, N=475`), convergência Erlang A → Erlang C, conservação de fluxo e limite assintótico da integral de SLA.

### 2. Simulador híbrido IA + Humano (`src/modules/capacity/WhatIfSimulator.tsx`)
- Controle de **Contenção por IA (0–80%)** e **Aumento de TMA nos contatos escalados (0–+60%)**, capturando o efeito de complexidade (o bot resolve os casos simples e o TMA humano sobe nos contatos que sobram).
- Presets prontos (*IA 40% + TMA Complexo*, *Pico + IA 45%*, *Crise Abs +4 p.p.*), cards de HC escalado, SLA, abandono, ocupação, mix bot/humano, impacto mensal em R\$ e gráfico intradia por faixa de 30 minutos.

### 3. Página de Decisões & Premissas (`#/decisions`)
- Documenta as premissas matemáticas do motor, os limites conhecidos (chegadas Poisson, ausência de carry-over entre intervalos, canais assíncronos/multi-chat, shrinkage simplificado) e como o código gerado em coautoria com agentes de IA foi validado — incluindo um bug real de integração numérica pego pelos testes.

### 4. Demos secundárias (mesma arquitetura aplicada a outras áreas)
- **Logística, Financeiro, Comercial e RH:** exemplos compactos da mesma camada web com filtros cruzados e exportação CSV (UTF-8 BOM para Excel em PT-BR).

## Stack
- React 18, TypeScript e Vite (build estático com code-splitting por módulo)
- Tailwind CSS v4
- Recharts e Lucide Icons
- Vitest (16 testes unitários de referência Erlang A/C e simulador)
- GitHub Actions e GitHub Pages

## Como rodar localmente

```bash
npm install
npm run dev
```

## Testes e build

```bash
npm test
npm run build
```
