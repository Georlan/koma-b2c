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

## 5. Etapa 03.1 — regressões e continuidade

- `203578.mp4` (390 × 844, 7,2 s): a bancada isolada usava a variável de acento do KÔMA PDV porque o seletor da Home exige a raiz `.komi-shell`. O seletor de tema do Lab não podia trocar essa raiz. Agora o cartão isolado lê `KOMI_TOKENS[theme]`: acento `#9e3709` no claro e `#ffae7e` no escuro, conferidos contra a Home a 320, 360, 390 e 430 px. Os componentes existentes e suas curvas foram preservados.
- `203579.mp4` (390 × 844, 9,33 s), quadro em 6,2 s: o painel mostrava apenas “Fech”. A origem era o trilho de ofertas na Home: os rótulos de preço para leitor de tela usavam posição absoluta sem um ancestral posicionado no trilho rolável. A largura útil reproduzida passou indevidamente de 390 a 421 px, deslocando também a dock. O trilho agora ancora seus rótulos sem ocultar overflow do documento nem retirar os textos acessíveis.
- O cabeçalho do cardápio agora mantém marca e cidade na mesma linha e posição horizontal no celular, sem reservar uma fileira de endereço vazia. Busca, avisos, perfil e retorno à lista com foco são preservados; a dock não muda. Não adotar shared element experimental só para animar o cabeçalho.
- No marcador Quero Provar, desativar explicitamente a transição CSS em movimento reduzido. O reset global de 0,01 ms preservava a resposta visual, mas às vezes ainda criava um objeto de transição de cor. Isso não era uma falha de persistência nem uma reprodução de movimento de posição.
- Faixa do Clube explica acesso, cobertura e estado; ofertas mostram condições por item. A faixa não repete os preços dos itens e os botões levam a destinos diferentes. Manter as duas quando houver conteúdo, respeitando os casos vazios e os rótulos de demonstração.
- **CI do PR empilhado:** a base atual é `feat/komi-jornada-consumidor`, ausente do filtro de `pull_request.branches`. Proposta: PR separado para acrescentar essa base, preservando todos os jobs e permissões; depois verificar os checks do SHA do PR #8. Enquanto isso, executar as verificações existentes em ambiente isolado e, onde o workflow estiver disponível na branch padrão, validar um dispatch no ref exato como evidência adicional, sem alegar que substitui o gate de PR. Não usar `pull_request_target` como atalho nem afrouxar a proteção. [Filtro de branch base](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow#using-filters-to-target-specific-branches-for-pull-request-events).

## 6. Primeira rodada artística da Etapa 03.2

- **Estudos do Clube, somente no Lab:** Ô à Mesa (marca aprovada com a mesma geometria e vapor separado), Vale Dobrável (abas articuladas) e Encaixe de Mesa (arcos por trajetórias distintas e o miolo encaixando). Todos duram 680 ms, com doze camadas editáveis ao todo e controles conjuntos de reprodução, interrupção, velocidade, tamanho e quadro. Encaixe de Mesa é a recomendação para revisão por manter arcos e centro legíveis a 32 px. Nenhum símbolo novo foi ativado no consumidor; o Clube sem disponibilidade continua estático.
- **Campanhas:** depois do assentamento da fotografia, o Guia encaixa as marcas de enquadramento; o cartão do Clube recebe um selo breve. O hambúrguer mantém a animação aprovada. CTA, fase de leitura, pausa, camada de fotografia sem filtro e altura estável não mudam. Essas posições são dados compartilhados com Expo; não foi adicionada uma segunda rotação ambiental.
- O mesmo marcador assinala salvar e remover depois da confirmação. A vitrine de descoberta não dispara mais uma segunda animação antes da escrita. O aviso mantém o gatilho de recibo relevante. Pedir agora, filtros e painéis mantêm seus comportamentos testados; não recebem uma nova animação puramente decorativa.
- **Medição local, não física:** primeiro JS de `/app` continuou arredondado em 152 kB em build de produção. O comparador fica no chunk da rota privada, que respondeu 404 sem habilitação; amostra do Chromium em 390 × 844 na troca do banner: primeira animação observável em 9 ms, 46 intervalos em 750 ms, maior intervalo de 17 ms, nenhum maior que 25 ms. Não substitui bateria/FPS/rolagem em aparelhos modestos nem medição do Expo em campo.

### Prévia local: entradas com ritmos próprios

- **Guia local:** o prato sobe e assenta; os cantos convergem para enquadrar a foto. **Hambúrguer:** entrada lateral mais rápida, com ressalto curto e um único brilho discreto. **Clube:** cartão desliza antes da chegada do selo; só aparece no carrossel quando a faixa do Clube não está presente.
- O título reconhece a direção da troca, sem espelhar o produto. Sombra permanece separada da camada que transforma a imagem. A rotação pública troca o destaque após quatro segundos completos de exposição em repouso, sem remover o gesto horizontal nem os indicadores. A barra do indicador ativo enche ao longo do mesmo intervalo. O toque nos indicadores só escolhe campanhas; não há controle público de pausa ou retomada. Interação, foco, baixa visibilidade ou painel suspendem a contagem; ao liberar, começa um intervalo completo. Movimento reduzido desliga a rotação e a entrada animada. No Expo, leitor de tela ativo também mantém a troca manual. Os controles separados de bancada continuam restritos a builds de QA.
- **Ver hamburguerias** abre o Guia com **Hora do lanche** selecionado, sem alterar a cidade ou inventar condições de oferta. O rótulo de exemplo e a separação da prévia do Clube foram mantidos.
- Revisado em Chromium com telas em 320/360/390/430 e desktop, temas claro/escuro, e em Jest Expo. Os quadros em 390 mostram entrada, enquadramento e repouso. A prévia não equivale a atualização de APK, performance nativa medida ou publicação.

### Chamada do Clube no topo (prévia local)

No iFood físico, o acesso ao Clube aparece como um atalho breve; a apresentação em tela separada dá movimento a um conjunto de cupons. No KÔMI, a faixa existente ocupa um único slot perto da busca, apenas em mercados com restaurantes e para a prévia de visitante. Só a comanda dobrada se move: um ciclo de 2,6 s com inclinação e deslocamento pequenos; o texto, o fundo e o botão não pulsam nem saem do lugar. O ciclo só roda com a faixa visível e o app em primeiro plano, se movimento reduzido estiver desligado. Em segundo plano ou fora da tela, a comanda volta à pose neutra. A marca do painel e o Clube sem cobertura continuam estáticos. O painel continua informativo: preço previsto, condições e sem contratação, resgate ou economia prometida. Ausência de cobertura não vira chamada comercial. A faixa não duplica o carrossel.

### Faixa do Clube e segundo movimento do Guia

A faixa da Home passa a apresentar uma proposta em uma linha, selo **Prévia** e **Conhecer**. Preço previsto e disponibilidade permanecem na prévia, sem cobrança ou promessa de economia. A comanda ganha antecipação e um carimbo de 1,32 s, sem loop. No banner do Guia, depois da entrada do alimento e de uma pausa para leitura, o prato sobe, gira suavemente e volta enquanto a moldura o acompanha. A segunda passagem é feita em camadas na arte, não no título, CTA ou altura do carrossel. As duas peças respeitam redução de movimento.

### Vitrine de restaurantes (benchmark aiqfome)

A faixa do Clube mudou para depois da primeira lista; preserva o movimento do símbolo quando visível. Nas linhas, filtros e categorias, a resposta pertence somente ao alvo pressionado, sem animação de todos os resultados. Com redução de movimento, conserva-se o feedback de cor. Nenhum ajuste na dock ou nas campanhas nesta rodada.

### Jornada do restaurante · aiqfome, Etapa 03

[Comparação de entrada lateral, continuidade do avatar, retorno e carregamento](RESTAURANTE_AIQFOME_ETAPA_03.md). A abertura segue o preset lateral sem atrasar os dados em memória; o avatar experimental permanece isolado no Lab. Subtelas preservam a origem e seu estado, sem depender da transição.

### Busca do Guia · aiqfome, Etapa 04

[Busca e acabamento das transições](BUSCA_AIQFOME_ETAPA_04.md): mudança de modo imediata, sem desmontar a entrada nem mover todo o conjunto de resultados. O seletor Web usa a duração curta de toque e desliga a transição em movimento reduzido. Nada de animar linhas ou mostrar espera artificial na busca local.

### aiqfome, Etapa 06 · direção de campanhas

[Decupagem, duas geometrias e evidências](CAMPANHAS_AIQFOME_ETAPA_06.md). O Lab mantém os dois estudos; a Home usa largura integral. A moldura Brasa, o álbum do Guia e o cartão do Clube compartilham slots e controles, não a mesma grade ou trajetória. As poses são editáveis e as imagens não têm filtro na camada animada. Não criar outra engine ou componente de carrossel para cada campanha.

### Símbolos por evento · aiqfome, Etapa 07

[Estudos, gatilhos e provas de movimento](SIMBOLOS_AIQFOME_ETAPA_07.md). Servir à mesa usa três camadas independentes e um recorte angular da identidade KÔMI. A prévia do Clube fica em pose estática, sem loop; o movimento de membro exige benefício elegível. Guardar e remover em Quero Provar respondem somente à escrita confirmada na representação acionada. O sino não é disparado por ofertas em demonstração. A lupa gastronômica reage uma vez à descoberta sem resultado. Formas e poses continuam editáveis e usadas com WAAPI/Reanimated; o material de demonstração não faz parte do runtime.

### Abertura animada V1 (QA)

A direção aprovada usa as seis poses reais do GIF. [Origem, temporização, reprodução e validação](KOMI_ENTRY_V1.md). Remotion é ferramenta de autoria e evidência; Web e Expo usam ativos estáticos sem engine adicional. Mantenha a prévia fora da entrada comum e não bloqueie a Home se a arte não estiver pronta.

### Abertura contínua V2 (QA)

[V2: decomposição e continuidade com a Home real](KOMI_ENTRY_V2.md). A V1 permanece como comparação. Movimento contínuo da arte e encaixe no alvo medido substituem a sequência de poses.

### Abertura V2.1 (QA)

[Transição clara, destinos futuros e controles de edição](KOMI_ENTRY_V21.md). O relógio compartilhado mantém o fundo escuro até a marca se aproximar do cabeçalho; sem alvo válido só revela a tela.

### Abertura padrão e campanhas na mesma base
- A V2.1 aprovada é usada no lançamento normal do consumidor: documento novo em `/app` na Web e abertura fria no Expo. Não reinicia ao trocar abas ou voltar do segundo plano. A Home permanece montada; o efeito não bloqueia QR, links diretos ou redução de movimento.
- `NEXT_PUBLIC_KOMI_ENTRY_DEFAULT=0` e `EXPO_PUBLIC_KOMI_ENTRY_DEFAULT=0` desativam só a abertura padrão em um novo build. As versões de estudo e suas flags QA continuam isoladas.
- A prévia local `/app?qa-campanhas=varias` requer servidor de desenvolvimento e flag QA. Mostra seis exemplos sem publicar promoções ou alterar o manifesto operacional.

### Carimbo de Quero Provar

Guardar comprime, encaixa e solta um pequeno recorte diagonal inspirado no lettering (340 ms). Remover recolhe só o preenchimento, sem selo (205 ms). A pose final continua estática. A mesma configuração atende Web, Expo e laboratório; só a interação com gravação confirmada dispara o gesto. Mantém a resposta de cor/estado sem movimento quando solicitado.

### Cidade sem catálogo · Carimbo de chegada

O rosto e a fumaça são as camadas oficiais da abertura V2, reaproveitadas num selo editorial. O rosto chega primeiro e a fumaça responde uma vez; o texto e a ação ficam disponíveis o tempo todo. Movimento reduzido mostra a pose final imediatamente. O registro de interesse continua no fluxo existente, sem promessa de data.
