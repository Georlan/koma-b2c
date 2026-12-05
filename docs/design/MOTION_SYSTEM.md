# KÔMA Local — Motion Design System (`C8`)

**Versão:** 1.0 | **Escopo:** Web (Next.js CSS) e Mobile (React Native Reanimated + Expo Haptics)

## 1. Tokens Centrais de Movimento

| Token | Valor Inicial | Uso Principal |
|---|---|---|
| `--koma-motion-tap` | `120ms` (`100–160ms`) | Feedback imediato de toque em botões, chips e steppers |
| `--koma-motion-micro` | `200ms` (`180–240ms`) | Microinterações, favoritos, tags e troca de densidade |
| `--koma-motion-tab` | `300ms` (`280–350ms`) | Deslizamento da `KomaTabBar` e recorte SVG |
| `--koma-motion-expand` | `340ms` (`300–400ms`) | Abertura/fechamento de produto expandido (`DishDetail`) |
| `--koma-motion-cart` | `380ms` (`350–450ms`) | Entrada e pulso de confirmação do `FloatingCart` |
| `--koma-ease-standard` | `cubic-bezier(0.22, 1, 0.36, 1)` | Saída orgânica sem quique artificial |
| `spring` (RN Reanimated) | `{ damping: 18, stiffness: 220, mass: 0.9 }` | Mola física para `KomaTabBar` e gestos nativos |
| `scale.press` | `0.97` | Compressão sutil no toque |
| `opacity.disabled` | `0.5` | Estados indisponíveis ou aguardando confirmação |
| `translateY.sheet` | `24px` | Deslocamento de entrada de painéis/detalhes |

## 2. Regras de Engenharia e Performance

1. **Somente `transform` e `opacity`:** animar apenas propriedades compostas na GPU; proibido animar `width`, `height`, `top`/`left` em loops ou recalcular listas inteiras durante interações.
2. **Feedback tátil (Mobile):** `Haptics.impactAsync(Light)` na troca de aba e `Success` após confirmação real no estado do carrinho (nunca antes da validação).
3. **Redução de movimento (`prefers-reduced-motion` / `useReducedMotion`):** quando ativo, todas as durações caem para `0.01ms` na web e `withTiming(..., { duration: 0 })` no mobile, preservando funcionalidade integral.
4. **Consequência de estado:** a animação do `FloatingCart` dispara somente após a inclusão confirmada no estado do carrinho; produtos com complementos obrigatórios abrem `DishDetail` antes da inclusão.
5. **Proteção contra toque duplo:** controles de adição e checkout aplicam bloqueio curto contra duplicação acidental.

## 3. Padrões da Home KÔMI

- **Campanha editorial:** a geometria, o alimento, a tipografia e a ação têm camadas independentes em `HomeEditorialBanner`. A caixa conserva altura ao mudar de campanha, e a rotação pausa com painel, gesto, perda de foco ou baixa visibilidade. A tecla de direção acompanha o controle de página em foco.
- **Nitidez de peças animadas:** manter o recorte WebP com transparência bem acabada e resolução suficiente para o maior tamanho exibido. Renderizar fotos com amostragem normal, sem `image-rendering: pixelated`, `filter` ou sombra na camada que escala e gira. Apoiar a foto com uma sombra estática separada (gradiente CSS ou SVG no Expo). Pixel art intencional continua restrita ao ativo que a requer. Antes de publicar uma campanha nova, conferir quadros da entrada, meio, repouso e troca em tela móvel com DPR alto, nos temas claro e escuro. Avaliar PNG direto do navegador antes de atribuir blocos de um vídeo comprimido ao aplicativo. O teste `komi-editorial-motion.spec.ts` protege a separação das camadas e confirma que a foto continua animada.
- **Movimento funcional:** o círculo e o recorte da dock compartilham posição e seguem o último destino selecionado. A abertura de um painel mantém a ação de origem e a volta do cardápio recupera o ponto da lista. Em movimento reduzido, os destinos e os estados ficam disponíveis sem animação.
- **Imagens:** a vitrine ilustrada sustenta o estado de carregamento das fachadas de prévia. Fotos de demonstração dependem de escolha explícita em desenvolvimento. A abertura animada continua uma prévia separada.

## 4. KÔMI Motion Lab · Etapas 02.1 e 03

- Laboratório: `/dev/motion`, protegido pela mesma regra do Dev Hub e sem link no consumidor. O laboratório testa Dobra (escolhida), Carimbo, salvar/remover, cardápio, sino e toque. Estados ativo/inativo/sucesso/erro são sintéticos. Os controles alternam tema, largura, velocidade, repetição, redução e interrupção.
- Fonte editável: `packages/design-tokens/komi-motion.ts`. Dobra usa a dobra de uma comanda e dois traços de calor; não usa o diamante do iFood e não altera o lettering nem o mascote. A antecipação e a aterrissagem da Dobra são mais legíveis que a entrada invertida do Carimbo. Web anima a fumaça separadamente. Expo anima o símbolo no toque do Clube quando existe benefício no estado de membro. Em cobertura ausente, bloqueio e erro: estático.
- Web usa Web Animations API; Expo usa Reanimated/SVG. Em Quero Provar, confirmar escrita antes de alterar o ícone ou emitir feedback. Salvar comprime e expande; remover recolhe e perde opacidade brevemente. Expo vibra levemente apenas após salvar com sucesso. Em falha, marcador e lista mantêm o último estado e há mensagem. Sino só reage uma vez a recibo novo, e não a ofertas de demonstração. Nada depende da animação para comunicar estado.
- Cardápio Web anima só a entrada do conteúdo, sem adiar a navegação; Expo mantém o modal nativo que respeita movimento reduzido. A recuperação da âncora e do foco não depende da animação. Shared element coordenado foi adiado: não há ganho comprovado que justifique tocar em navegação, imagem e medição de layout. Dock e gestos dos painéis foram preservados.
- Campanhas mantêm os movimentos distintos já existentes por fundo, geometria, alimento, apoio, título, CTA e progresso. Alteração aqui: faixa real de 3–4 px entre texto e arte nos tamanhos móveis testados, sem aumentar altura ou afetar pausa e gesto. CTA e ícones oferecem resposta discreta sem animar a lista.
- Rive e Lottie revisados como alternativas documentais; sem requisito de rig externo para este recorte. Não foram instalados. Sem Remotion no runtime: os MP4s são evidência, não parte da aplicação. Sem ativos externos novos ou novas licenças.
- A captura do fundador `203571.mp4` (idêntica ao vídeo da Etapa 02) tem primeiro quadro totalmente branco e o segundo já parcialmente renderizado. Da primeira captura a 30 fps ao primeiro quadro com Home decorrem aproximadamente 67 ms. É evidência de captura iniciada antes da primeira pintura Web, não de segunda splash ou demora nativa. Gravação desta etapa corta o pré-roll e começa com o conteúdo pronto.
- Uma janela de 270 ms em Chromium local após salvar em 390 px: animação observável em 13 ms, 18 amostras de rAF, nenhuma lacuna acima de 25 ms, máximo de 17 ms. Não extrapolar para 60 FPS, bateria ou aparelhos modestos. Cancelamento fora de foco, CSS de movimento reduzido, ausência de animação de altura e comportamento dos estados foram conferidos separadamente.
