# AGENTS.md — KÔMA Local (B2C)

## Fonte Única de Verdade
- **Guia Mestre Canônico:** `docs/GUIA_MESTRE_B2C.md` (v1.0)
- **Tasklist Canônica:** `docs/B2C_TASKLIST.md` (`C0–C14`)
- **Contratos Comerciais:** `contracts/b2c-commercial-contract.json` e `contracts/order-attribution-contract.json`

## Regras Invioláveis de Arquitetura, Design e Governança
0. **Design System, UI/UX e Mobile-First (`docs/DESIGN_SYSTEM.md`):**
   - Proibido emojis na UI, `backdrop-blur` decorativo, cores hardcoded fora dos tokens `--koma-*` (`packages/design-tokens`) e texto/preço sem `tabular-nums`.
   - Obrigatório alvos de toque >= `44x44px`, `:focus-visible`, contraste WCAG AA (>= 4.5:1), suporte a tema claro/escuro e validação visual em `390x844` (mobile) e `1366x768` (desktop).
1. **Proteção Absoluta do KÔMA PDV (`sistema-gourmet-bistro`):**
   - Banco PostgreSQL 17 fisicamente separado (projeto Supabase #2).
   - Proibido acessar diretamente tabelas operacionais, pools (`DB_POOL_SIZE=4`), credenciais ou sessões do PDV.
   - Proibido alterar `product-contract.json` do PDV para acomodar preços B2C.
   - Proibido usar o restaurante **ID 6** ou dados de clientes reais em testes.
2. **Atribuição e Comissão:**
   - Canal próprio do restaurante = **0% de comissão** sempre (`OWN_CHANNEL_LINK`, `OWN_CHANNEL_TABLE_QR`, `OWN_CHANNEL_REORDER`).
   - Origem determinada exclusivamente no servidor; origem `UNDETERMINED` nunca gera cobrança automática.
   - Todo pedido grava snapshot comercial imutável no `b2c_ledger`.
3. **Anti-Canibalização:**
   - Parceiros sem PDV (`Local Entrada`) operam via Gestor de Pedidos B2C sem frente de caixa, mesas/comandas, KDS, impressão automática por setor, estoque ou fiscal.
4. **FinOps e IA:**
   - Orçamento operacional adicional inicial <= **R$ 500/mês**, com IA <= **R$ 50/mês** e fallback 100% determinístico.
   - Proibido provisionar microsserviços, Redis dedicado, H3, pgvector, Hono, Cloudflare KV ou SDKs de anúncios sem gatilho aprovado.
5. **Entrega:**
   - Trabalhar em branches e PRs revisáveis; nunca fazer push direto em `main`.
   - Diferenciar `DIRETRIZ DEFINIDA`, `ESPECIFICADO`, `IMPLEMENTADO`, `TESTADO`, `HOMOLOGADO` e `PUBLICADO`.
6. **Separação dos Ambientes & Hierarquia de Ferramentas:**
   - Manter `/app` (Consumidor), `/gestor` (Restaurante), `/admin` (Super Admin), `/admin/campaigns` (Marketing) e `/dev` (somente dev) estritamente isolados na UI e protegidos no servidor.
   - Seguir a hierarquia de skills em `docs/design/TOOLING.md` (não carregar todas simultaneamente; preservar `lockfile` e orçamento).
