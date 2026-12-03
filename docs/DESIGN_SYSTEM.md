# Design System & Diretrizes UI/UX — KÔMA Local (`C8`)

> **Fontes de referência:** `UI_IDENTITY_CONTRACT.md` (KÔMA PDV), `frontend-ux-engineering`, `frontend-design`.

## 1. Regras Obrigatórias (Anti-"Cara de IA")
1. **Iconografia vetorial:** usar a família autoral de `packages/design-tokens/icons` na experiência do consumidor Web e Expo. Títulos, botões, selos, estados vazios e rótulos usam texto e ícones vetoriais.
2. **Sem efeitos decorativos gratuitos:** proibido `backdrop-filter: blur(...)`, brilhos neon, gradientes arco-íris ou bordas luminosas.
3. **Sem cores hardcoded:** nunca usar `#ffffff`, `#000000` ou `text-white` direto em componentes; usar sempre os tokens `--koma-*` (`packages/design-tokens`).
4. **Números tabulares:** aplicar `font-variant-numeric: tabular-nums` em preços, notas, contadores e horários.

## 2. Tipografia e Temas (Claro & Escuro)
- **Corpo/Controles:** `Inter` (`--koma-font-body`), pesos `400` / `500` / `600`.
- **Títulos/Display:** `Space Grotesk` (`--koma-font-display`), pesos `600` / `700`, `letter-spacing: -0.025em`.
- **Temas:** suporte nativo a Claro (`#eef3f4` / `#ffffff` / `#00745f`) e Escuro (`#0a0d0c` / `#171d1a` / `#05c49d`) seguindo preferência do aparelho e seletor explícito `[data-koma-theme]`.

## 3. Acessibilidade (WCAG 2.1 AA) & Mobile-First
- **Alvos de toque:** mínimo **44x44px** (`min-height: 44px`) em todo botão, aba e link interativo.
- **Foco visível:** `:focus-visible` com `outline: 2px solid var(--koma-focus-ring); outline-offset: 2px;`.
- **Semântica:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `aria-label` em botões só-ícone e `aspect-ratio` explícito em imagens para evitar CLS.
- **Ativos oficiais:** wordmark e símbolo em `apps/web/public/brand/koma-*.svg` (`on-dark` para fundo escuro, `on-light` para fundo claro).
