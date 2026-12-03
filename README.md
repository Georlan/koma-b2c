# KÔMA Local (`koma-b2c`)

Ecossistema B2B2C do KÔMA: marketplace gastronômico, comunidade e **KÔMA Clube**, integrado de forma desacoplada ao **KÔMA PDV** (`Georlan/sistema-gourmet-bistro`).

## Estado Atual
- **Versão do Guia Mestre:** `v1.0` (03/12/2026)
- **Referência PDV (`sistema-gourmet-bistro`):** `origin/main` @ `2e4e86cc48ae9cc1f1f94caf71a8473e59ea2c02` (`product-contract.json` `2026-11-business-v4`)
- **Status:** Base canônica v1.0 estruturada localmente (ainda não publicada em repositório remoto no GitHub).

## Estrutura do Repositório
- `contracts/`: contratos comerciais e de atribuição versionados (`JSON` + `JSON Schema`).
- `docs/`: Guia Mestre v1.0, Tasklist `C0–C14`, Anti-Canibalização, Modelo Financeiro, Clube, Escopo MVP, Validação Comercial, Homologação, Roadmap e ADRs.
- `apps/`: `mobile/` (Expo RN), `web/` (Next.js/`vinext`), `b2c-api/` (FastAPI).
- `packages/`: `api-client/`, `domain/`, `design-tokens/`.
- `tests/`: validação automatizada de contratos e invariantes comerciais.
