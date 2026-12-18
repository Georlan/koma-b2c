# Architecture Decision Records (ADRs) — KÔMA Local v1.0

| ID | Decisão | Alternativa Rejeitada | Status |
|---|---|---|---|
| **ADR-001** | **Repositório independente `koma-b2c` (Turborepo)** com contratos OpenAPI/JSON separados do PDV | Monorepo único alterando `sistema-gourmet-bistro` e `product-contract.json` | Aprovado |
| **ADR-002** | **Projeto Supabase #2 independente (PostgreSQL 17 + PostGIS + pg_trgm + unaccent)** | Schema compartilhado no DB do PDV | Aprovado |
| **ADR-003** | **Expo (RN New Arch + Expo Router) + Next.js (`vinext` se compatível) + FastAPI no Railway Hobby** | Flutter / Capacitor / Expo Web único / Railway Pro prematuro | Aprovado |
| **ADR-004** | **Stack Mínima Dia 1** (sem Hono, KV, H3, pgvector, Redis dedicado, Sentry pago) | Provisionamento especulativo pré-demanda | Aprovado |
| **ADR-005** | **Dual-Mode Parceiros:** Fluxo A (`B2CBridgeAdapter` PDV) + Fluxo B (`Gestor B2C` sem PDV como entrada padrão) | Exigir KÔMA PDV para entrar no marketplace | Aprovado |
| **ADR-006** | **Atribuição Server-Side + Snapshot Imutável por Pedido** (`OWN_CHANNEL_* = 0%`, `UNDETERMINED` sem cobrança auto) | Parâmetros de URL confiáveis / atribuição permanente do usuário | Aprovado |
| **ADR-007** | **Consistência Autoritativa no Checkout** (cache apenas leitura; preço/estoque/horário revalidados antes de cobrar) | Confiar em cache CDN/KV no checkout | Aprovado |
| **ADR-008** | **RPO por Camada + Chaves Imutáveis no Cloudflare R2** (sem PITR $100/mês no lançamento) | Declarar RPO < 5 min sem PITR / assumir versioning S3 no R2 | Aprovado |
| **ADR-009** | **Escopo Conservador v0.19:** Sem anúncios/AdMob, sem vouchers pré-pagos e IA <= R$ 50/mês c/ fallback determinístico | Lançar Ads/vouchers/LLM crítico no Dia 1 | Aprovado |
| **[ADR-010](010-renaissance.md)** | Caderno em QA, regras compartilhadas e renderizadores Web e Expo | Reescrita ou migração sem evidência de aparelho | Aplicada em QA |
