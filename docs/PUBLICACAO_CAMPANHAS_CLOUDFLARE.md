# Estratégia de Publicação Pública de Baixo Custo — KÔMA pela Cidade (`local.komafood.com.br`)

> **Status:** `[Especificado]` — Nenhuma alteração de DNS ou publicação em produção realizada sem aprovação explícita.

## 1. Arquitetura Recomendada (Custo Adicional = R$ 0/mês)
Aproveita a zona `komafood.com.br` já existente no **Cloudflare (Free)**:

| Superfície | Hospedagem | Custo | Comportamento |
|---|---|---|---|
| **Landings A/B/C/D** (`/para-voce`, `/parceiros`, `/pdv`, `/clube`) | **Cloudflare Pages (Free)** via `apps/web` (`local.komafood.com.br`) | **R$ 0/mês** | SSL automático, CDN global, deploys por branch/PR. |
| **Redirecionador `/q/{codigo}` + Leads** | **FastAPI `b2c-api`** (no Railway Hobby) ou **Cloudflare Worker Free** (100k req/dia) | **R$ 0–29,50/mês** | `302` com `Cache-Control: no-store`, allowlist anti-open-redirect e persistência em PostgreSQL (Supabase #2). |

## 2. Regras de Segurança e Estabilidade dos QR Codes Impressos
- **URL impressa estável:** `https://local.komafood.com.br/q/{public_code}` (ou `https://komafood.com.br/q/{public_code}` após aprovação do roteamento).
- **Zero lock-in de terceiros:** QR Code gerado por software próprio (`qrcode` Python), apontando para domínio próprio.
- **Editável pós-impressão:** Antes do lançamento aponta para `/para-voce` ou `/parceiros`; após o lançamento o mesmo QR físico passa a apontar para a vitrine da cidade/categoria/parceiro no KÔMA Local sem reimprimir nada.
- **Pré-requisito antes de imprimir:** Aprovação de DNS, publicação das 4 landings + `/q/{code}`, e homologação física (`C4.29`) em Android/iOS.
