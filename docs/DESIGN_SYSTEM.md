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


## Filosofia da home: cada espaço precisa justificar sua presença

Na primeira tela do celular, dê caminho para encontrar, decidir ou agir. Tire textos, banners e enfeites que não ajudem a realizar uma dessas tarefas. Nunca mantenha um bloco vazio só para preencher a composição.

- A área promocional é opcional e fica depois da primeira lista de restaurantes. Mostra uma oferta apenas se ela estiver vigente, aplicável à cidade/loja e ao produto, com regras e ação claras. Se não houver oferta elegível, os restaurantes sobem.
- Use no máximo uma oferta visível de cada vez. Movimento curto e funcional, sem rotação automática, sem vídeo pesado e respeitando a opção de reduzir movimento. Nunca dependa da animação para explicar o benefício.
- Oferta é um benefício para a pessoa; publicidade é exposição paga. Não as confunda. Posicionamento pago segue seu próprio roadmap e exige identificação explícita.
- A implementação de protótipo é identificada como demonstração e abre o prato existente. Não publica desconto, não altera preço e não substitui a validação comercial no servidor.

### Ordem da descoberta na home mobile

Cidade e busca visíveis, seguidas do banner editorial compacto “Sabores da terra”, das categorias com lojas na praça e da lista de restaurantes. Lojas devem aparecer na primeira dobra web; em tela nativa, validar com aparelho e fontes ampliadas. O banner tem uma ação para Explorar e sai durante buscas, filtros ou quando a praça não tem lojas. Não é anúncio nem oferta; a promoção opcional de um prato continua depois das lojas. Um único botão liga ou desliga “Aceita pedidos agora”. O cartão abre o restaurante, com favorito separado. “Só no guia” não se confunde com “Fechado”. Preço, ranking e lista Quero Provar continuam em Explorar; não replicar tudo na primeira dobra. Evitar pop-ups promocionais, atalhos de verticais fora da gastronomia e notificações que cubram os resultados.

No Expo e na web, claro e escuro usam a mesma estrutura e a mesma imagem editorial (ilustrativa, não é foto de parceiro). O banner usa KÔMA Fachada, carregada no Expo em TTF com texto de reserva enquanto a fonte carrega. A barra permanece fora da rolagem. A cidade selecionada é compartilhada entre Início e Explorar durante a sessão. O Clube não ganha espaço na Home até existir benefício local aplicável.

### Categorias são tipos de estabelecimento

A taxonomia inicial da descoberta distingue Hamburgueria, Marmitaria, Cozinha regional, Cafeteria, Pizzaria e Doceria. Os rótulos curtos da home são Burgers, Marmitas, Regional, Cafés, Pizzas e Doces. A opção “Todas” é um filtro, não uma categoria comercial. A home só mostra o atalho se houver estabelecimentos do tipo no recorte geográfico; fechados e lojas “Só no guia” continuam descobríveis, salvo se o usuário pedir apenas quem aceita pedidos agora. Um tipo novo não vira atalho por ter um ícone: antes verifique se representa uma intenção de busca distinta, sem duplicar nomes e sem criar uma categoria por prato. O catálogo geral continua incluindo estabelecimentos sem atalho específico.

Ofertas, Clube e favoritos são ações ou coleções, não categorias de restaurante. Vitrines 2.5D é a iconografia das categorias e do banner opcional. Abas, busca e controles de ação preservam seus ícones simples e rótulos acessíveis.

### Cartão da loja como porta de entrada

Na home, os restaurantes vêm antes da oferta e de sugestões de pratos. Nome, bairro, estado de disponibilidade e favoritos são prioritários. A nota aparece apenas com sua quantidade de avaliações verificadas. “Prato da casa” é seleção editorial explícita da loja, ligada ao cardápio e com disponibilidade verificável; não é um anúncio, ranking ou palpite da interface. Se o destaque estiver ausente ou indisponível, não montar linha vazia. No protótipo, os vínculos são sintéticos; fluxo de cadastro no painel e validação comercial de dados reais ficam fora desta alteração.

### Descoberta por horário

Abaixo das lojas, a Home pode ter um único cartão de contexto, “Da cozinha local”. A regra inicial usa hora do Ceará (não o fuso do aparelho), a cidade selecionada, as categorias do cardápio e o estado fornecido pelo catálogo. Prioriza categorias compatíveis com café, almoço, tarde e jantar sem inferir gosto ou precisar de IA. Só entra prato com estoque de parceiro aberto, antes do encerramento estruturado da loja e sem duplicar a oferta de demonstração. Sem encerramento no catálogo de teste, o cartão não é servido; não extrair horários do texto exibido. Sem opção elegível, durante busca ou com filtro ativo, o espaço some. Um toque abre a ficha exata do prato. O preço, quando exibido, usa a mesma regra mínima do prato da casa. Catálogo, disponibilidade, fotos e preços da bancada são demonstrativos; produção requer fonte real de disponibilidade.

### Explorar

A aba abre em Pratos: fotos à frente, duas colunas no celular e duas linhas de informação (nome do prato e restaurante). Experiências sem foto usam ilustração do catálogo, não imagem emprestada. Coleções filtram a mesma galeria e aparecem apenas quando úteis para a cidade/busca; Salvos só aparece com um item guardado ou quando é o filtro ativo. Tocar no card abre o prato; o botão separado salva o prato apenas na sessão de demonstração. Não altera Quero Provar, que salva restaurantes. Restaurante fechado pode ser consultado, mas o fluxo canônico impede compra indisponível.

A opção Restaurantes mantém o guia e o filtro de disponibilidade. “Ver todos” da Home leva a essa opção; “Explorar” leva à galeria. Não repetir Clube, ranking ou listas salvas como blocos de texto nessa aba. Não prometer sincronização de favoritos enquanto o protótipo não tiver autenticação/persistência.
