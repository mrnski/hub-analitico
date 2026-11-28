# Hub Analítico | Adriano Marenoski

Ambiente web analítico criado como portfólio público por [Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski).

O projeto mostra na prática um modelo de entrega de aplicações analíticas sem custo extra com ferramentas externas. Todo o hub foi projetado e construído conduzindo agentes de IA com método, da modelagem dos dados sintéticos aos testes e à interface web, para entregar exatamente o que a operação precisa em ciclos curtos.

Em produção, essa mesma interface se adapta à infraestrutura que a empresa já paga (SQL Server, PostgreSQL, BigQuery, Snowflake, APIs, ETL próprio e ambientes Microsoft, Google ou nuvem). O modelo nasceu da prática de entregar resultado com os recursos disponíveis sem custo extra com ferramentas externas, e escala ainda mais longe quando há uma stack mais ampla à disposição.

> Esta demonstração roda 100% no navegador com dados fictícios e determinísticos da empresa **NorteSul Operações**, sem login e sem vínculo com dados reais de clientes ou empresas.

## Módulos do hub

### 1. Operações e Capacity (módulo principal)
- Base sintética diária (6 meses × 4 unidades × 4 operações, cerca de 2.900 registros).
- Filtros cruzados por período, unidade, operação e granularidade (mensal, semanal e diária).
- KPIs de Planejado vs. Realizado e gráficos comparativos com filtro por clique.
- Simulador de cenários ("E se?") com ajuste de volume, TMA e absenteísmo, recalculando headcount necessário, SLA projetado, ocupação e impacto mensal em reais.
- Tabela detalhada com identificação automática do principal ofensor, drill-down expansível e exportação CSV (UTF-8 BOM para Excel em PT-BR).

### 2. Outras áreas no mesmo padrão
- **Logística e Entregas:** OTIF vs. meta, ocupação por CD/rota, lead time médio e desvios de prazo.
- **Financeiro e Custos:** Orçado vs. Realizado por centro de custo, desvios e projeção de fechamento.
- **Comercial e Metas:** Metas por regional, conversão, ticket médio e simulador de atingimento.
- **Pessoas e RH:** Headcount ativo, absenteísmo, turnover (voluntário vs. involuntário) e distribuição por turno.

## Stack
- React 18, TypeScript e Vite (build estático com code-splitting por módulo)
- Tailwind CSS v4
- Recharts e Lucide Icons
- Vitest (testes unitários do motor de simulação)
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

## Publicação no GitHub Pages
1. Suba o repositório na branch `main`.
2. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
3. A cada push na `main`, o workflow `.github/workflows/deploy.yml` roda os testes, gera o build e publica o site.
