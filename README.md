# Hub Analítico | Adriano Marenoski

> **English summary:** Public WFM & Operations Analytics portfolio by [Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski), structured in three sections: **About me**, **Projects** (an interactive Capacity Planning simulator using interval-based Erlang A/C + AI containment and escalated AHT modeling, a real-world ETL Operation Console showcase with sanitized screenshots, plus four cross-domain demos), and **Production Architecture** (how the database, Python ETL, and web layers work together, plus 16 Vitest benchmark and invariant tests).

---

Portfólio público de [Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski), organizado em três partes para contar a história do trabalho sem despejar texto técnico na primeira tela:

1. **Sobre mim (`#/`)**: trajetória da operação ao WFM corporativo e forma de trabalhar combinando regras de negócio com agentes de IA conduzidos com método.
2. **Projetos (`#/projects`)**:
   - **Planejamento de Capacidade + IA:** painel multi-site interativo e simulador de filas por intervalo de 30 minutos (Erlang A com abandono e Erlang C clássico) com contenção por IA e impacto no TMA dos contatos escalados.
   - **Console de Operação ETL:** projeto autoral em uso real (Python + SQL Server + interface desktop), apresentado com história operacional e 5 telas reais censuradas.
   - **Outras áreas:** demos interativas de Logística, Financeiro, Comercial e RH.
3. **Arquitetura de Produção (`#/architecture`)**:
   - **Fluxo em Produção:** do banco de dados e ETL em Python até as telas web, com as travas de segurança usadas em ambiente corporativo.
   - **Modelo, Limites & Validação:** premissas de Erlang A/C, limites conhecidos e os 16 testes de referência em `vitest`.

> Os painéis interativos rodam 100% no navegador com dados sintéticos da empresa fictícia **NorteSul Operações**. Os prints do Console de Operação ETL foram tratados e censurados antes da publicação.

## Stack
- React 18, TypeScript e Vite (build estático com code-splitting por módulo)
- Tailwind CSS v4, Recharts e Lucide Icons
- Vitest (16 testes unitários de referência Erlang A/C e simulador)
- GitHub Actions e GitHub Pages

## Comandos

```bash
npm install
npm run dev
npm test
npm run build
```
