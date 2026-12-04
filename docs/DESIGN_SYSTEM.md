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


## Marketplace: primeiro a loja, depois o prato

A Home mantém cidade, busca de restaurante, categorias de estabelecimentos e lista compacta de lojas. A fotografia no banner editorial é a única exceção visual à regra “primeiro a loja”: é ilustração do tema gastronômico, sem preço, oferta, vínculo a parceiro, disponibilidade ou compra. A ação “Explorar lojas” continua para o Guia. Nos resultados, não mostrar itens, imagens de pratos, preço ou sugestões avulsas. A busca considera loja, tipo e bairro. O banner some durante busca ou filtro ativo. Receber pedido e mostrar prato só dentro da loja. Só no guia não significa fechado.

O menu complementar abre pela direita, junto ao avatar. Cabeçalho de visitante até haver uma identidade real; atalhos compactos apenas com destino funcional. “Todas” em categorias é um filtro de tipo; os filtros de modalidade e status têm “Limpar” só quando há seleção. Curadoria do banner é declarativa por cidade, tipo de estabelecimento e janela em hora local. A versão atual tem um destaque sem carrossel. Se houver variantes, a troca pode usar só opacidade em 150 ms, respeitando redução de movimento.


Em Explorar, use a lógica visual de coleções do Pinterest sobre **restaurantes**, nunca pratos. A galeria tem capa da loja, título, informações curtas e ação de guardar em Quero Provar. Sem capa, use ilustração de vitrine, sem atribuir foto de comida a parceiro errado. Coleções derivam do recorte real: Todas, Aceita pedidos agora, Só no guia e Quero Provar quando úteis. Não duplicar galeria em uma subaba de lojas.

O mesmo favorito aparece na Home, no guia e no Perfil enquanto durar a sessão de demonstração. A compra só começa no cardápio de um restaurante. Se outra loja já estiver na sacola, o fluxo de confirmação de substituição continua intacto. Não há pedido, pagamento ou carrinho multi-loja. Clube, Diário e informações do Perfil continuam fora da descoberta do marketplace.

Categorias são tipos de estabelecimento, não pratos ou ações. Vitrines 2.5D continuam como atalhos somente quando há lojas do tipo na cidade. Navegação fixa; densidade da Home prioriza decisão rápida, enquanto Explorar dá mais espaço à imagem da loja.
