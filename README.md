# Vértice Analytics Hub

Ambiente Web Analítico modular desenvolvido como portfólio público por **[Adriano Marenoski](https://www.linkedin.com/in/adriano-marenoski)**.

O projeto demonstra na prática o modelo de entrega de **aplicações analíticas sob medida sem custos adicionais de licença de BI**: em produção, o mesmo padrão de front-end se conecta à infraestrutura corporativa já existente (`SQL Server + ETL próprio + Microsoft/Google Workspace`), entregando recursos que superam dashboards estáticos — como simuladores *"E se?"* em tempo real, drill-downs instantâneos e exportação sob demanda.

> **Aviso de transparência:** esta demonstração pública roda 100% no navegador com dados sintéticos e determinísticos da empresa fictícia **Vértice Operações**, sem login e sem qualquer vínculo com dados reais de empresas ou clientes.

---

## Módulos do HUB

### 1. Operações & Capacity (Módulo Carro-Chefe)
- Base sintética diária (6 meses × 4 unidades × 4 operações = ~2.900 registros diários).
- Filtros cruzados instantâneos (período, unidade, operação e granularidade mensal/semanal/diária).
- KPIs executivos (*Planejado vs. Realizado*) e gráficos comparativos com filtro por clique.
- **Simulador Interativo "E se?" (What-If):** ajuste de Volume, TMA e Absenteísmo com recálculo imediato de Headcount necessário, SLA projetado, ocupação e impacto financeiro mensal.
- Tabela detalhada com diagnóstico automático do principal ofensor, **drill-down** expansível e exportação CSV (UTF-8 BOM compatível com Excel PT-BR).

### 2. Vitrine Multiárea
- **Logística & Entregas:** OTIF vs. meta, ocupação por CD/rota, lead time médio e desvios de prazo.
- **Financeiro & Custos:** Orçado vs. Realizado por centro de custo, desvios e projeção de fechamento.
- **Comercial & Metas:** Metas por regional, conversão, ticket médio e mini-simulador de atingimento.
- **Pessoas & RH:** Headcount ativo, absenteísmo, turnover (voluntário vs. involuntário) e distribuição por turno.

---

## Stack Técnica
- **React 18 + TypeScript + Vite** (build estático com code-splitting por módulo)
- **Tailwind CSS v4** (design responsivo desktop e mobile)
- **Recharts + Lucide Icons**
- **Vitest** (testes unitários do motor de simulação What-If)
- **GitHub Actions → GitHub Pages**

---

## Rodar localmente

```bash
npm install
npm run dev
```

## Testes e Build

```bash
npm test
npm run build
```

## Publicar no GitHub Pages (3 passos)
1. Crie um repositório público no GitHub (ex.: `vertice-analytics-hub`) e suba os arquivos na branch `main`.
2. No repositório, acesse **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions**.
3. A cada push na `main`, o workflow `.github/workflows/deploy.yml` roda os testes, faz o build e publica o site automaticamente.
