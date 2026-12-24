# KÔMA Local (`koma-b2c`)

**KÔMI** é um produto global de descoberta e memória gastronômica, com pedidos e benefícios em praças habilitadas. A integração com o **KÔMA PDV** (`Georlan/sistema-gourmet-bistro`) é opcional. Veja a [direção de produto e o plano do piloto local](docs/KOMI_PRODUTO_GLOBAL.md).

## Estado Atual
- **Guia Mestre:** [v1.1](docs/GUIA_MESTRE_B2C.md), com diretriz global de 19/12/2026.
- **Referência PDV (`sistema-gourmet-bistro`):** `origin/main` @ `2e4e86cc48ae9cc1f1f94caf71a8473e59ea2c02` (`product-contract.json` `2026-11-business-v4`)
- **Status:** prévia e validação iterativa; os dados sintéticos não comprovam operação ou cobertura comercial.

## Estrutura do Repositório
- `contracts/`: contratos comerciais e de atribuição versionados (`JSON` + `JSON Schema`).
- `docs/`: Guia Mestre v1.0, Tasklist `C0–C14`, Anti-Canibalização, Modelo Financeiro, Clube, Escopo MVP, Validação Comercial, Homologação, Roadmap e ADRs.
- `apps/`: `mobile/` (Expo RN), `web/` (Next.js/`vinext`), `b2c-api/` (FastAPI).
- `packages/`: `api-client/`, `domain/`, `design-tokens/`.
- `tests/`: validação automatizada de contratos e invariantes comerciais.

## Simulação local de pedido

A API e os dois clientes usam o catálogo B2C sintético versionado no monorepo. Na raiz do repositório, inicie o FastAPI com ambiente de desenvolvimento e um arquivo SQLite B2C local:

```sh
KOMA_ENV=development B2C_DATABASE_URL=sqlite:///./koma_b2c_local.db python -m uvicorn app.main:app --app-dir apps/b2c-api --port 8000
```

No navegador, rode `npm run dev:web` e abra **`http://localhost:3100/app/renaissance`** para trabalhar na interface atual do KÔMI (Renaissance, QA com catálogo sintético). A rota `/app` é a interface legada e permanece no build comum até a homologação do produto; não use essa rota como referência de design. A prévia tem perfil, endereços e cartões fictícios, sem cadastro de cartão real ou cobrança. No Expo, use `npm run start --workspace=@koma-b2c/mobile`. Configure `NEXT_PUBLIC_B2C_API_URL` ou `EXPO_PUBLIC_B2C_API_URL` quando a API estiver em outro endereço. Em aparelho físico, use o IP local do host e inicie o FastAPI com `--host 0.0.0.0` na rede de testes. O emulador Android usa `10.0.2.2:8000` por padrão.

A rota de pedido é `POST /api/prototype/orders/simulate`, com chave de idempotência e validação antes de gravar a simulação. O status financeiro é simulado, e o operacional fica aguardando aceite. A rota de simulação fica indisponível com `KOMA_ENV=production`. Para o fluxo visual, Brasa e Marmitaria aceitam pedidos de demonstração. A Marmitaria exige acompanhamento. Em Russas há uma loja fechada para testar o bloqueio.
