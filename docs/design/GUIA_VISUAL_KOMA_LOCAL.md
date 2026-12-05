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
- **Marca & Ação:** `#05c49d` (Dark) / `#00745f` (Light); **Superfície Clara Quente:** `#faf7f2` (`--koma-surface-page` no tema claro) + `#ffffff` em cards com sombra discreta (`--koma-shadow-card`); **Tema Escuro:** `#0b100e` (`--koma-surface-page`) + `#161f1c` em cards. **Acento Gastronômico Auxiliar:** âmbar quente `#f59e0b` (Dark) / `#b45309` (Light) para estrelas verificadas e selos.
- **Tipografia:** `Space Grotesk` (display/títulos/números) + `Inter` (leitura/controles), `tabular-nums` obrigatório em preços e contadores.
- **Movimento:** `fast: 120ms`, `normal: 220ms`, `spring: { damping: 18, stiffness: 220 }`. Animações curtas que não bloqueiam toque e desligam sob `reducedMotion`.

## 3. Composição Editorial da Home (Referência Principal — Estudo In-N-Out)
- **KomaHeader:** Logo KÔMA Local + notificações/perfil + barra unificada de cidade e busca.
- **HeroBanner:** Fundo esmeralda profundo com curva orgânica sutil, tipografia display expressiva em poucas palavras, CTA em pílula contrastante e fotografia gastronômica em destaque (sem copiar marca, embalagem ou paleta vermelha da referência).
- **CategoryItem:** Ilustrações SVG originais em blocos arredondados com rótulo conciso abaixo.
- **RestaurantCard + DishCard + ClubStrip:** Restaurantes protagonistas na primeira dobra em `360 × 800`, pratos populares com foto ampla e preço claro + botão `+`, Clube em faixa compacta não intrusiva e sacola contextual flutuante quando houver itens.

## 4. Padrão de Fotografia, Ativos e Placeholder
- **Enquadramento e Proporção:** Cards de restaurante em `16:9` / `156px` de altura; cards de prato em `4:3` ou `1:1`; produto expandido em `16:10` (`220px`). Sempre `object-fit: cover` para fotos reais de restaurante e fundo neutro quando recortado.
- **Iluminação e Qualidade:** Priorizar luz natural, cores fiéis da gastronomia brasileira e compressão WebP/JPEG leve para 3G/4G no interior.
- **Carregamento e Cache:** `loading="eager"` no `HeroBanner`; `loading="lazy"` nos cards abaixo da dobra; cache imutável no Cloudflare R2 em produção.
- **Ausência de Fotografia (Fallback Honesto):** Quando um restaurante catalogado não tiver foto própria, exibir superfície neutra `--koma-surface-raised` com ícone gastronômico da categoria — nunca gerar foto enganosa de prato real.

## Descoberta e pedido na demonstração

A Home abre com a identidade do guia, categorias e restaurantes da cidade escolhida. O card de cada restaurante informa se ele aceita pedidos ou aparece somente no guia. A seção **Da cozinha local** é uma seleção editorial curta de itens compráveis, com a loja visível ao lado do preço. Para a estreia, a ordem dessa seção pode vir da curadoria. O rótulo de popularidade depende de pedidos elegíveis em volume suficiente, e o ranking oficial depende de avaliações verificadas.

A seção do Clube fica depois da descoberta. Um benefício de lançamento exige vigência, condições de resgate e parceiro financiador confirmados. O catálogo sintético serve para validar a jornada sem anunciar uma oferta disponível. Posicionamento pago segue em roadmap (C12.37).

A sacola pertence à loja que recebe e prepara o pedido. Ao adicionar de outra loja, o consumidor pode manter a sacola ou substituí-la pelo novo item já configurado. Na simulação, a API confere o vínculo de cada item, horários e disponibilidade do catálogo sintético, complementos, modalidade e valores. O resultado financeiro simulado e o estado operacional de aguardar aceite aparecem como estados distintos. A confirmação permanece em demonstração até a homologação de catálogo operacional, pagamento, atribuição e ledger.

## Iconografia Vitrines de Bairro

Usar as 14 silhuetas preenchidas aprovadas, desenhadas individualmente e compartilhadas por Web e Expo. Categorias mantêm a paleta da cartela sobre fundo editorial claro em ambos os temas. Abas e controles de compra usam os mesmos desenhos em um tom, aproveitando o contraste da interface. Ofertas tem um ícone no kit, sem ativar ofertas nem confundir promoções com o Clube. A metáfora é de rua e bairro: fachada, mapa dobrado, caderno e comanda. Sem pixel art, brilho, efeitos 3D ou fotografia simulada de uma loja real. Ícones funcionais permanecem reconhecíveis e com rótulos acessíveis. Fotos reais continuam como primeira escolha.

A descoberta abre com restaurantes da cidade. Um filtro secundário permite ver quem aceita pedidos agora sem tirar os estabelecimentos do guia na visão padrão. Fechado e Só no guia são estados distintos. Pratos em seleção editorial trazem o estabelecimento de origem. Ao voltar de um cardápio aberto na aba Explorar, preservar os filtros e a aba de origem.

Oferta é um benefício de uma loja, com condições e vigência verificadas; publicidade é exposição paga e não indica qualidade. A demonstração não publica ofertas como ativas. A campanha de divulgação do KÔMA por QR é independente de posicionamento pago no marketplace. Quando o roadmap liberar esse posicionamento, distinguir com o rótulo Patrocinado, separado do ranking orgânico.
