# Guia Visual KÔMA Local (`C8`) — Direção Editorial Gastronômica

> **Conceito:** Gastronomia local com experiência editorial, premium e acessível — unindo clareza comercial (**Plateo**), áreas orgânicas de destaque (**Starbucks**), barra inferior dinâmica (**KomaTabBar**), identidade gastronômica (**Letterboxd**) e personalização (**Spotify**), sobre a paleta oficial do **KÔMA**.

## 1. Tradução das 3 Referências para a Identidade Original KÔMA
1. **Da Referência 1 (Plateo — Organização Comercial):**
   - Cabeçalho compacto com **cidade selecionável + notificações + busca rápida**.
   - **Categorias horizontais**, cards com **fotografia ampla do alimento**, preço normal + preço do Clube (`tabular-nums`), avaliação verificada e detalhe do prato com **tamanho/variações, complementos, stepper de quantidade e botão fixo no rodapé**.
   - *O que NÃO copiar:* laranja genérico ou marca Plateo.
2. **Da Referência 2 (Starbucks — Áreas de Destaque Orgânicas):**
   - Aplicado **exclusivamente** em **banners de destaque, KÔMA Clube, campanhas e cards compartilháveis**: curvas orgânicas assimétricas, alto contraste entre fundo e prato, poucas palavras e CTA forte.
   - *O que NÃO copiar:* verde Starbucks ou formas orgânicas em telas operacionais/listas.
3. **Da Referência 3 (Navegação Inferior Dinâmica — `KomaTabBar`):**
   - 5 abas fixas: **Início**, **Explorar**, **Registrar**, **Pedidos**, **Perfil**.
   - Superfície sólida (`--koma-surface-panel`), ícone ativo elevado em círculo (`--koma-action-bg`), recorte curvo SVG acompanhando a posição ativa com mola suave (`Reanimated` no mobile / CSS cubic-bezier na web), respeito a `safe-area` e `prefers-reduced-motion`, **sem Lottie/vídeo**.
   - *O que NÃO copiar:* roxo da referência.

## 2. Paleta, Tipografia e Movimento
- **Marca & Ação:** `#05c49d` (Dark) / `#00745f` (Light); **Acento Gastronômico Auxiliar:** âmbar quente `#f59e0b` (Dark) / `#d97706` (Light) apenas para estrelas verificadas e selos de destaque.
- **Tipografia:** `Space Grotesk` (display/títulos/números) + `Inter` (leitura/controles), `tabular-nums` obrigatório em preços e contadores.
- **Movimento:** `fast: 120ms`, `normal: 200ms`, `spring: { damping: 18, stiffness: 220 }`. Animações curtas que não bloqueiam toque e desligam sob `reducedMotion`.
