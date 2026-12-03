# Ambiente de Colaboração e Preview (5 Integrantes)

> **Princípio FinOps:** Priorizar 100% recursos gratuitos (Cloudflare Pages Preview, GitHub Codespaces Free, Expo Go/Dev Client). Sem infraestrutura paga permanente.

## 1. Instalação Local Rápida
```bash
git clone https://github.com/Georlan/koma-b2c.git
cd koma-b2c
cp .env.example .env

# 1) Contratos
python3 tests/validate_contracts.py

# 2) Backend FastAPI
uv venv apps/b2c-api/.venv
uv pip install --python apps/b2c-api/.venv/bin/python -r apps/b2c-api/requirements.txt
apps/b2c-api/.venv/bin/python -m pytest apps/b2c-api/tests -v
apps/b2c-api/.venv/bin/uvicorn app.main:app --app-dir apps/b2c-api --port 8000

# 3) Frontend Web + Mobile Typecheck
npm ci
npm run lint
npm run dev:web   # http://localhost:3100
```

## 2. Preview Remoto para os 5 Integrantes (Sem Depender do PC do Fundador)
1. **Web (`apps/web`):** Conectar `Georlan/koma-b2c` ao **Cloudflare Pages (Free)** com root `apps/web`. Todo PR gera automaticamente uma URL `https://<branch>.koma-b2c.pages.dev` acessível pelo celular dos 5 integrantes.
2. **API (`apps/b2c-api`):** Para testes de equipe antes de subir no Railway, usar **GitHub Codespaces (60h/mês grátis)** com porta `8000` encaminhada ou túnel gratuito (`cloudflared tunnel --url http://127.0.0.1:8000`).
3. **Mobile (`apps/mobile`):** **Expo Go / Development Build** apontando para `npx expo start --tunnel`.

## 3. Fluxo de Trabalho Git
- `main` protegida (sem push direto após bootstrap).
- Toda alteração entra via branch (`feat/...`, `fix/...`) + PR com 4 checks obrigatórios verdes (`contracts-and-docs`, `backend-api`, `web-typecheck-build`, `mobile-typecheck`).
