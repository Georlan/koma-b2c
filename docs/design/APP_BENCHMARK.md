# KÔMI · Treze referências para o caderno de sabores

**17/12/2026 · F00.02 · Revisão de produto sobre a base `2492f01`**

A mudança mais importante é **deixar a ação no lugar em que faz sentido**. O marcador guarda a casa na hora da descoberta. O lápis abre o registro privado. Um pedido em andamento ocupa uma linha no Início até ser encerrado. O sino reúne avisos locais e leva ao histórico. A proposta ainda precisa de revisão do fundador e de teste de uso em aparelho.

## Como ler a evidência

A rodada usou páginas públicas em Chromium, em janelas de 390 × 844, sem autenticação. As gravações, os destinos registrados e as capturas permitem distinguir o que aconteceu depois de um clique do que só apareceu em uma apresentação. **Web** indica uma interação observada. **Demonstração** identifica telas de exemplo ou materiais do produto. **Documentação** indica leitura. **Barreira** marca onde a verificação parou. **Acervo** remete a testes anteriores, inclusive os dois registros em Android descritos adiante.

A última coluna descreve decisões para a [prévia Web de QA](../../apps/web/src/app/app/renaissance/) e os respectivos custos de uso. As diferenças da implementação em [Expo](EXPO_RENAISSANCE.md) estão registradas separadamente.

### Comércio, cobertura e descoberta local

| Referência | Alcance da observação | Aplicação no KÔMI e limite |
|---|---|---|
| [aiqfome](https://aiqfome.com/) | **Web.** O caminho sobre cidades abriu o [licenciamento](https://licenciamento.aiqfome.com/). O recorte comercial do consumidor vem do [acervo no Galaxy A17](AIQFOME_FECHAMENTO.md), com duas lojas fechadas, consulta de cardápio e busca. | A linha da casa abre a ficha em um toque. O estado indica se aceita pedidos ou aparece só no Guia. As categorias saem da primeira dobra e passam a exigir a abertura dos filtros. |
| [iFood](https://www.ifood.com.br/) | **Barreira.** A verificação do site impediu o acesso ao checkout. **Acervo.** Campanha com altura estável, seleção de filtros e recuperação de lista vazia no Android. **Documentação.** [Confirmação de entrega](https://blog-parceiros.ifood.com.br/wp-content/uploads/2022/08/confirmacao-de-entrega.pdf). | O cartaz troca por gesto, toque ou teclado. O total fica com a confirmação, mesmo quando o servidor muda o preço. A faixa ocupa parte da altura disponível para os itens. O andamento da simulação permanece separado de pagamento e quitação. |
| [Duo Gourmet](https://www.duogourmet.com.br/) | **Demonstração.** A capa separou restaurantes e planos. A tentativa de selecionar a lista expirou. A seleção de cidade consta na rodada anterior e o uso presencial aparece no [guia do aplicativo](https://www.duogourmet.com.br/aplicativo). | O bilhete do Clube informa a cobertura da cidade. Preço de referência e economia aparecem sob demanda. O custo de consultar planos aumenta em um toque. Sem parceiros e cobrança homologada, o usuário vê a condição antes de procurar uma oferta. |
| [Airbnb](https://www.airbnb.com.br/) | **Web.** A aba de [Experiências](https://www.airbnb.com.br/experiences) mudou o endereço. O aviso de cookies continuou sobre a página. Busca, categorias e navegação inferior ficaram visíveis. Reserva e persistência de favoritos ficaram fora do teste. | A vitrine contextual usa cidade, horário e preferências declaradas. A busca continua acessível quando faltam sugestões. O título editorial cede lugar à identificação objetiva do prato no cardápio. |
| [Google Maps](https://www.google.com/maps/place/Limoeiro+do+Norte,+CE/) | **Web.** Na ficha de Limoeiro do Norte, Rotas abriu os campos de origem e destino. Nenhuma posição pessoal foi fornecida. **Documentação.** [Listas de lugares](https://support.google.com/maps/answer/7280933?hl=pt-BR). | O mapa de teste vincula marcadores à sequência das paradas e oferece a mesma seleção em lista. A projeção só usa coordenadas sintéticas disponíveis. Não calcula trajeto viário nem tempo de deslocamento. |

### Conteúdo, autoria e coleções

| Referência | Alcance da observação | Aplicação no KÔMI e limite |
|---|---|---|
| [TikTok](https://www.tiktok.com/explore) | **Demonstração parcial.** Grade pública, sem comprovação de troca de vídeo por gesto. **Documentação.** [Recomendações do Para você](https://support.tiktok.com/pt_BR/using-tiktok/exploring-videos/how-tiktok-recommends-content). | O feed local prioriza a cidade e mantém um só reprodutor. O contador clicável complementa o gesto vertical. Um arrasto curto chegou a voltar ao mesmo vídeo durante o ensaio do KÔMI. O tempo assistido fica fora da personalização. |
| [Instagram](https://www.instagram.com/reels/) | **Demonstração parcial.** Autoria e ações laterais sobre a mídia. Sem sequência confirmada de seguir, publicar ou compartilhar em uma conta. | Tocar a autoria abre o perfil e tocar o título abre o prato. O marcador fica à vista. O menu agrupa seguir, denunciar, bloquear, registrar e incluir em coleção. Há um passo extra para ações menos frequentes. Denúncias continuam locais. |
| [Spotify](https://open.spotify.com/) | **Web e barreira.** A biblioteca ofereceu criar a primeira playlist. Acionar a criação levou ao convite para entrar. **Documentação.** [Biblioteca](https://support.spotify.com/us/article/your-library/) e [retrospectiva](https://www.spotify.com/br/wrapped/). | Roteiros editoriais e listas pessoais ocupam seções separadas. A primeira coleção pode nascer no próprio vídeo. O perfil de visitante evita a barreira inicial, com a limitação de guardar dados no dispositivo. |
| [Pinterest](https://www.pinterest.com/ideas/food-and-drink/918530398158/) | **Barreira.** A área de gastronomia pediu login. **Documentação.** [Criação de pastas](https://help.pinterest.com/pt-br/article/create-a-board). O salvamento real ficou sem validação direta. | Salvar em Quero Provar exige um toque. Organizar uma coleção exige escolher o roteiro. A distinção dá controle sobre a intenção e evita incluir uma parada em duas listas sem escolha explícita. |

### Identidade, progresso e personalidade

| Referência | Alcance da observação | Aplicação no KÔMI e limite |
|---|---|---|
| [Letterboxd](https://letterboxd.com/welcome/) | **Barreira** na navegação desta rodada. O acervo anterior registra listas públicas. A [ajuda sobre diário e histórico](https://support.letterboxd.com/hc/en-us/articles/15178778774543-What-s-the-difference-between-marking-a-film-watched-and-logging-it) informa a separação das ações. | Quero Provar, favoritos e registro datado são independentes. A nota é opcional. A prévia pública omite a experiência privada. O lápis abre o formulário e o menu de cada anotação concentra as ações secundárias. |
| [Beli](https://beliapp.com/) | **Web.** Abrimos e fechamos o menu e percorremos a apresentação. **Demonstração.** Mapa e atividade em imagens. Perfil de gosto e afinidade constam na [ficha do desenvolvedor](https://apps.apple.com/us/app/beli/id1478375386). Sem acesso a contas. | O DNA explicita sabores declarados e só mostra a paleta completa com três registros marcados. Até lá, informa o que falta. O duelo compara escolhas voluntárias no aparelho, sem pontuação pública. |
| [Strava](https://www.strava.com/challenges) | **Web e barreira.** A galeria mostrou modalidade, prazo e critério. O detalhe de 5 km respondeu HTTP 403. **Documentação.** [Desafios e progresso](https://support.strava.com/en-us/articles/15401916-strava-challenges). | A série permanente Feira do Sol revela o critério e o progresso de cada peça. O perfil destaca até três. A descoberta e a diversidade contam para as conquistas pessoais. Não há premiação por gasto, ranking ou resgate com base no Diário. |
| [Duolingo](https://pt.duolingo.com/) | **Web.** A ação principal levou à [escolha de aprendizado](https://pt.duolingo.com/register) em um toque. O mascote, o título curto e a alternativa para quem já tem conta aparecem antes da grade. **Documentação.** [Animação de marcos](https://blog.duolingo.com/streak-milestone-design-animation/). | O Komandinha recebe o visitante. A ação principal escolhe a cidade. O registro comum recebe um aviso breve e uma nova conquista ganha uma celebração. A confirmação permanece legível com áudio desligado e movimento reduzido. |

## Decisões comparadas antes da integração

| Ensaio | Alternativas | Escolha e ponto a observar |
|---|---|---|
| Quarta posição da dock | Pedidos, Criar ou Diário, sempre com Clube no centro | Diário atende quem só registra uma experiência. Pedidos continua no sino, no menu do Perfil e no aviso de pedido ativo. Medir se uma pessoa encontra o histórico quando não há pedido aberto. |
| Capa do Clube | Preço em primeiro plano ou cobertura da cidade | Cobertura primeiro. Verificar se o visitante distingue a prévia de uma assinatura disponível antes de abrir os detalhes. |
| Marcador do vídeo em 320 e 390 px | Na linha do prato ou sobre o vídeo | Sobre a mídia, liberando a linha da casa. Testar se o marcador e o menu são distinguíveis sobre uma imagem clara. |
| Perfil em 360 px | Segunda linha do tempo ou vitrine de insígnias | A vitrine preserva o Diário como destino próprio. O registro fica ao alcance do polegar em uma faixa reservada. Conferir se o lápis permanece alcançável com fonte ampliada. |
| Insígnias em 76 e 150 px | Medalha hexagonal ou gravura recortada | O recorte diferencia livro, vapor e lombada mesmo em miniatura. Avaliar reconhecimento sem depender da cor. |

**Tipografia e espaço.** As três funções foram separadas. A letra desenhada identifica a campanha. A Fraunces dá hierarquia às seções. A Inter mantém rótulos e valores legíveis nos controles compactos. A revisão deixa o nome da casa, a situação de pedido e a ação principal com espaço próprio. A navegação continua com rótulos. As proporções e os desenhos pertencem ao KÔMI.

**Limites da comparação.** As sessões de referência não mediram quadros por segundo, latência de rede, conversão, retenção, economia real ou desempenho comercial. A observação de uma chamada para assinar ou compartilhar não comprova a conclusão da ação. A equipe deve testar descoberta do histórico, retorno ao ponto de origem, leitura da mudança de preço e compreensão de privacidade em aparelho físico antes de fixar a navegação.

**Como reproduzir no KÔMI.** A [jornada comercial](../../apps/web/tests/e2e/renaissance-commerce.spec.ts) cobre sacola e recuperação de erro. A [jornada de descoberta](../../apps/web/tests/e2e/renaissance-explore.spec.ts) cobre espera, falha de mídia, bloqueio e coleções. A [jornada de identidade](../../apps/web/tests/e2e/renaissance-identity.spec.ts) separa anotações, vitrine e exclusão. Os relatos de [Explorar](EXPLORAR_QA.md) e [Identidade](IDENTIDADE_QA.md) detalham o alcance dos ensaios.

---

## Acervo anterior · Auditoria interativa da Home

As referências a cliques, faixas, atalhos e testes físicos a seguir pertencem às versões indicadas em cada etapa. O quadro de 17/12 acima registra as escolhas para a prévia atual.

**04/12/2026 · Desenvolvimento local · Dados sintéticos no KÔMI**

A Home funciona como porta de entrada do comércio local. O Guia amplia a descoberta e Quero Provar leva a mesma seleção ao Perfil. O diário parte da experiência gastronômica e o Clube depende de benefícios válidos na cidade. A passagem entre esses momentos orienta a evolução das cinco abas.

## Ambiente e evidências

- **Prévia examinada.** `127.0.0.1:3100` estava ativa no notebook, com `/app` e `/app?fotos=reais`. O processo apontava para `/home/testuser/koma-b2c-preview-r11/apps/web`, branch local `work/koma-local-r11-preview`, HEAD `8ebc4fa`, com alterações rastreadas e arquivos de marca, Home e testes ainda locais. `origin/main` estava em `d95f18c`. Havia 40 commits no ancestral remoto da prévia depois da main, além do conteúdo local. PRs #2, #3 e #4 abertos, com #4 em `feat/koma-local-iconografia-pixel` no mesmo HEAD. A revisão parte da cópia isolada da R11. O PR usa #4 como base e identifica a prévia recebida em um commit próprio.
- **Governança.** Comparação com os sete documentos da main e com o contrato B2C `2026-12-b2c-v1.0`. Verificado também o contrato do PDV `2026-11-business-v4` em `3c002a8ed62767d161215ad485f42d31e0500648`. A marca de interface é KÔMI. Aplicativo gratuito, 9%/4% de comissão marketplace, 0% no canal próprio, taxa de serviço zero e Clube R$ 19,90/R$ 189,90 permanecem com as condições canônicas, incluindo quem absorve tarifas e financia benefícios. Sem contratação adicional. [Escopo](../ESCOPO_MVP.md) · [Clube](../CLUBE.md) · [Anti-canibalização](../ANTI_CANIBALIZACAO.md) · [Contrato B2C](../../contracts/b2c-commercial-contract.json) · [Contrato PDV](https://github.com/Georlan/sistema-gourmet-bistro/blob/3c002a8ed62767d161215ad485f42d31e0500648/product-contract.json)
- **Método.** Chromium com perfil móvel e viewport de 390 × 844, sessões limpas, em português quando disponível. A contagem usa ações da interface após a entrada indicada, exclui rolagem e separa tentativas sem mudança observável. As transições, hierarquia e contraste foram avaliados qualitativamente nas referências. No KÔMI houve também verificações automatizadas. T = testado diretamente. D = documentado pela fonte oficial. M = observado em demonstração. H = hipótese ou proposta. O pacote de evidências contém capturas e registros sintéticos das ações efetivas ou da barreira encontrada.
- **Vídeo do fundador (M).** O arquivo recebido é `KOMI-Home-Interacoes.mp4`, 390 × 844, 19,64 s. Na abertura aparece uma tela clara e depois o conteúdo. Entre ~0–6 s é possível seguir navegação, dock e Home. Entre ~6–14 s aparecem Clube em preparação e oferta demonstrativa, inclusive a troca de tema. Entre ~14–19,6 s, preferências, estado de cidade sem catálogo e formulário de interesse. O clipe termina no formulário. A sessão local e a API de teste são as fontes da confirmação de captação.

## Inventário das referências

| Referência | Interação observada e passos | Inventário por evidência e contribuição |
|---|---|---|
| **iFood** | **T acesso:** o domínio oficial respondeu com verificação de segurança (403). Revisão do pedido indisponível. A página do Google Play abriu. | **M/D** página do desenvolvedor e materiais oficiais mostram/promovem pedidos, ofertas e a jornada de delivery. O material público de interface identifica busca, endereços, cupons e pedidos. Localização, busca por prato/loja, categorias/filtros, campanhas, cardápio, personalização, sacola, favoritos, recompra, rastreio, notificações, vazios e ajuda foram verificados apenas no limite das fontes: o comportamento, a contagem de cliques e a animação desses fluxos ficaram pendentes. **H** mostrar modalidade, disponibilidade e dados financeiros onde mudam a decisão, com revisão em uma loja por vez. [Site](https://www.ifood.com.br/) · [Google Play](https://play.google.com/store/apps/details?id=br.com.brainweb.ifood&hl=pt-BR) |
| **Letterboxd** | **T** um clique da Home abriu uma lista editorial. Um clique trocou grade por lista detalhada. Um perfil público abriu por endereço direto e um clique levou às suas listas. O perfil permite ler cabeçalho, bio e atalhos antes do histórico. | **T/M** perfil público, quatro favoritos e listas públicas são legíveis na navegação. **D** watched é estado, diary registra data e repetição, rating é nota, like sinaliza gosto e watchlist guarda intenção. Tags, avaliações, listas, compartilhamento, privacidade e estatísticas têm papéis distintos. As tentativas diretas de diário, avaliações e watchlist desse perfil receberam 403. A escrita no diário, edição de favoritos, salvamento e estatísticas privadas exigem acesso autenticado. **H** separar Quero Provar, favoritos do Perfil, registro e avaliação em entidades distintas. [Apresentação](https://letterboxd.com/welcome/) · [FAQ](https://letterboxd.com/faq/) |
| **Beli** | **T** um toque abriu o menu do site, outro fechou. Rolagem até a demonstração de listas, mapa, recomendações e atividade. | **M/D** lista ordenada de visitados e de lugares para provar, mapas, recomendações, listas públicas, notas, tags, pratos favoritos, Taste Profile e Match Score. Onboarding e preenchimento do ranking ficaram fora do acesso web público. **H** mostrar sugestões pelo contexto local e por preferência declarada, com motivo curto. A cidade pequena pode ter uma única sugestão relevante. [Site](https://beliapp.com/) · [Ficha do desenvolvedor](https://apps.apple.com/gb/app/beli/id1478375386) |
| **Pinterest** | **T** um toque em “Ver mais pastas” abriu o destino com barreira de conta. **M** a página pública mostrou composição visual, seções de descoberta e exemplos de curadoria. | **D** busca visual, Pins agrupados em pastas, salvamento e compartilhamento. Busca interna, filtros, envio, transição do Pin e carregamento do mosaico ficaram sem confirmação interativa. **H** coleções de restaurantes com fotos proporcionais e curadoria para o Guia. [Site](https://br.pinterest.com/) · [Ajuda](https://help.pinterest.com/pt-br/guide/all-about-pinterest) |
| **Spotify** | **T** player público, controles de menu visíveis e um clique levou da Home a “Músicas em alta”. A página Wrapped pôde ser rolada. | **T/M** prateleiras por tema e imagem, leitura rápida de títulos e retrospectiva pública. **D** a retrospectiva pessoal abre no app. Filtros e personalização de usuário logado, animações internas e exportação de cartões ficaram sem teste. **H** preservar a ordem por relevância e registrar eventos úteis para estatísticas futuras. [Player](https://open.spotify.com/) · [Retrospectiva](https://www.spotify.com/br/wrapped/) |
| **Strava** | **T** dispensou-se a faixa do app em um toque na página pública. O material descreve o registro, o histórico e a leitura do esforço. | **D/M** atividade, progresso, desafios, estatísticas, histórico, compartilhamento e privacidade por atividade. A Central de Ajuda distinguiu configurações de visibilidade pessoal e de atividade. Registro, selos e Year in Sport de uma conta ficaram sem teste. **H** conquistas por diversidade ou descoberta, com privacidade configurável e sem incentivo a frequência de compra. [Site](https://www.strava.com/) · [Estatísticas e desafios](https://support.strava.com/) · [Privacidade](https://support.strava.com/en-us/articles/15401951-privacy-controls) |
| **Duo Gourmet** | **T** Home → “Ver restaurantes” em um toque. Na listagem de Fortaleza, menu e cidade abriram o seletor em dois toques, com campo de busca e lista de cidades. | **T/M** oferta, catálogo por cidade, seção de planos, apresentação de regras. **D** exemplo oficial filtra restaurante, verifica regra, ativa benefício e mostra código ao garçom. Assinatura, validação presencial e economia do assinante ficaram sem acesso. **H** consultar cobertura e condição em um painel desde a Home. O Clube KÔMI usa percentuais em pratos elegíveis. [Site](https://www.duogourmet.com.br/) · [Demonstração oficial](https://www.duogourmet.com.br/aplicativo) |
| **Airbnb** | **T** recusou-se o uso de cookies opcionais e, da Home, um toque em Explorar abriu o painel de busca com sugestões de destinos e abas de tipo. A Home carregada mostrou prateleiras fotográficas por região. | **T/D** agrupamento por destino/ocasião, busca, sugestões, filtros, detalhes, experiências, mapa e favoritos. Reserva, persistência de favoritos, alternância mapa/lista e detalhes ficaram sem teste direto nesta rodada. **H** ocasiões têm sentido quando há opções suficientes na cidade e a coleção leva ao mesmo cardápio. [Site](https://www.airbnb.com.br/) · [Busca e mapas](https://www.airbnb.com.br/help/article/39) · [Favoritos](https://www.airbnb.com.br/help/article/252) |
| **Google Maps** | **T** em Limoeiro, um toque para continuar no navegador e outro para “Ver lista” expuseram o mesmo recorte com nomes e horários. Um toque em resultado abriu seus detalhes mantendo o contexto dos demais. | **T/D** região, mapa, marcadores, alternância de lista, painel de detalhe, exploração por localização e lugares salvos documentados. Listas pessoais e permissões de localização ficaram sem teste. **H** manter mapa/lista no mesmo recorte e representar lugares sem coordenadas apenas na lista. Usar MapLibre/Protomaps e dados próprios/autorizados. [Maps](https://www.google.com/maps/) · [Explorar](https://support.google.com/maps/answer/10014587?hl=pt-BR) · [Listas](https://support.google.com/maps/answer/7280933?hl=pt-BR) |

**Leitura de interface.** O Letterboxd usa contraste escuro, cabeçalho compacto e destaque espacial para a identidade. Na lista detalhada, a mudança de densidade reorganiza o mesmo conteúdo. Airbnb e Spotify agrupam conteúdo por intenção, com títulos curtos e imagem como ponto de entrada. O Maps oferece texto equivalente ao contexto visual de marcadores. O pequeno catálogo do KÔMI pede menos seções e uma saída clara quando busca, filtro ou cobertura esvazia a lista. Menus de instalação que interceptam a navegação, observados em três referências, acrescentam uma ação antes da tarefa. A latência de iFood e as animações nativas das referências ficaram sem medição. As capturas de campanha do iFood e os arquivos específicos de In-N-Out, Starbucks, Plateo e Mobile Menu Styles não estavam identificados entre os materiais fornecidos nesta conversa. O Guia de Bairro, o arquivo de interação e a especificação de motion do repositório foram as evidências visuais internas deste recorte. Steam, Untappd, Duolingo e Splitwise entram apenas como hipóteses para alertas, registro, feedback e divisão futura.

## Comparação e matriz de aplicação

| Página ou momento | Referência principal → complemento | Estado do KÔMI e adaptação |
|---|---|---|
| Início: cidade, busca e filtros | iFood → Airbnb, Beli | Escolha de cidade em painel; busca por estabelecimento, categoria ou bairro. Os filtros só recortam a lista. A Home conserva sua função de entrada por loja; a busca por prato no app é uma oportunidade posterior, dentro do contexto do catálogo. |
| Início: capas, campanha e sugestões | Airbnb → Beli, Spotify, iFood | Campanhas da própria marca com camadas independentes e pausa, com no máximo uma prévia de Clube. Sugestões explicáveis por horário/categoria e com contexto de comida e cidade. |
| Explorar: Guia, mapa e coleções | Pinterest → Google Maps, Airbnb, Beli | Guia visual já navegável em dados sintéticos. Evoluir recortes editoriais para ocasiões, seleção em mapa/lista e descoberta relacionada. |
| Registrar: visita ou pedido concluído | Letterboxd → Strava, Untappd (H) | A aba atual demonstra um diário. Evolução deve usar registros com data, contexto, restaurante e prato, distinguindo autoria e verificação do consumo. |
| Pedidos: sacola, revisão e acompanhamento | iFood | Sacola de loja única no protótipo. Revisão local com validação do servidor de teste. Aceite operacional, acompanhamento do restaurante, recompra e notificações precisam da integração própria. |
| Perfil: identidade, diário e destaques | Letterboxd → Beli, Strava, Spotify | Quero Provar compartilha o estado da Home e do Guia. Quatro pratos e quatro casas favoritas serão escolhas explícitas do perfil. Dados de gastos permanecem privados. |
| Clube: oferta, regras e cobertura | Duo Gourmet | Prévia acessível na Home. Elegibilidade, percentual, condições e economia por resgate dependem da fonte autoritativa; cobertura e homologação liberam o produto. |
| Quero Provar e retrospectiva | Letterboxd, Beli → Steam (H), Spotify, Strava | Lista de intenção em armazenamento web local. A retrospectiva futura deriva de eventos reais confirmados e nunca soma promessa de economia ou compensação. |

## Achados da Home

| Grau | Evidência no antes | Resultado deste recorte |
|---|---|---|
| Alta | Ao aplicar Entrega, categorias foram de y=326,5 para y=118 px no mesmo viewport. O banner inteiro desmontava. | Banner, categorias e Clube mantêm a estrutura durante filtros de modalidade/status e categoria. Busca textual e Quero Provar continuam com uma visualização focada. Seleção combinada segue por interseção e vazios oferecem retorno à lista. |
| Alta | Cidade voltava a Limoeiro após recarregar. Marcação de Quero Provar voltava à seleção inicial do protótipo. | Escolha de cidade e restaurantes salvos persistem no navegador e alimentam Home, Guia e Perfil. A troca deliberada de cidade limpa a seleção transitória e a busca para evitar vazios do recorte anterior. Expo ainda mantém cidade e salvos apenas na sessão. |
| Alta | Captação deduplica o mesmo contato em cidades distintas. Um novo interesse pode não entrar na contagem da segunda cidade. | A interface diferencia sucesso, duplicata e erro de confirmação. A granularidade do backend segue pendente antes de usar o funil para escolher cidade. |
| Média | O botão de voltar do cardápio retornava ao recorte. O navegador não tinha uma entrada para o cardápio e a dock zerava a rolagem. | Voltar/avançar no navegador e o botão do cardápio voltam ao recorte de origem. A dock restaura a posição das abas em sessão, com foco restaurado ao acionador quando identificável. |
| Média | Fotos de fachada quebradas deixavam uma imagem vazia. O vídeo mostra mudanças rápidas entre avatares. | Vitrine ilustrada padrão. A prévia explícita `?fotos=reais`/ `?fotos=ia` usa o círculo da mesma dimensão, tem tratamento de carregamento e volta para o ícone após erro. O mesmo princípio é usado na capa de descoberta. |
| Média | O banner usava o slide selecionado como base da tecla de direção, mesmo com outro controle focado. | Setas partem do controle focado. Pausa, camadas independentes e redução de movimento foram preservadas. A faixa do Clube entra por deslocamento curto e mantém o contraste do texto durante a animação. O indicador compartilhado da dock já existia na R11 e foi verificado em trocas rápidas. |
| Média | A marca e o tema eram escolhidos depois da montagem da página, criando uma janela de desencontro visual durante a partida. | A Web aplica a preferência ao primeiro desenho do shell, que usa o ativo de marca aprovado do tema correto. A tela inicial branca do vídeo não foi isolada como falha persistente do navegador. O splash do sistema no Expo ainda precisa de aparelho físico. |
| Média | A captação perdia o foco ao remover o formulário após sucesso, e preferências tinham fechamento por gesto/botão/Escape. | O foco vai para Fechar após a confirmação, volta ao acionador ao sair e preferências também fecham ao tocar no fundo. |
| Média | Compartilhamento direto de uma loja, sincronização de perfil, leitura de consumo verificado e Clube elegível dependem de contratos e integração. | Mantidos como pendências. O link público da Home e as landings locais foram verificados separadamente do estado de navegação interno do cardápio. |

## Componentes reutilizáveis

- `KomaHeader` e `KomiCitySelector` / `NativeCityPicker` fornecem marca, seleção explícita e contexto da cidade. `KomaTabBarWeb` / `KomaTabBar` compartilham a geometria em `prototype-dock-motion`; cada plataforma controla foco, toque, movimento reduzido e área segura.
- `HomeEditorialBanner` usa área fixa, controles de página, pausa e camadas para fundo, geometria, alimento, título e CTA. Movimento funcional da dock e dos painéis usa duração própria e pode ser interrompido. O produto carrega imagens e código de animação, sem vídeo de campanha obrigatório.
- `LocalDialog` e `LocalSheetHandle` atendem cidade, Clube, preferências e interesse. `CityInterest` e `NativeCityInterest` são o fluxo consentido de cidade vazia, com confirmação após o retorno da API.
- `HomeRestaurantCard`, `RestaurantAvatar`, `EditorialCollection` e `HomeDiscovery` compartilham disponibilidade, propriedade do ativo e Quero Provar. `ClubStrip`, `ClubHomePreview` e `ClubBenefitCard` separam faixa, estado e preço. `DishDetail` e `FloatingCart` são a entrada comercial existente.
- `prototype-home-filters` e `prototype-home-discovery` permitem regras previsíveis entre Web e Expo, sem IA na jornada crítica.

## Próximo recorte de Explorar

1. **Coleções editoriais sobre o Guia atual.** Começar com uma coleção por ocasião que tenha oferta real, por exemplo almoço ou cozinha regional. Cada entrada aponta para o restaurante já existente, usa capa autorizada, mantém status “Só no guia” ou status de pedido e compartilha Quero Provar com a Home. Aceite: conteúdo provisório identificado, sem coleções vazias, estado de busca recuperável e posição preservada no retorno.
2. **Mapa sob demanda.** Introduzir a alternância lista/mapa com a mesma busca, cidade e filtros. Posicionar somente locais com coordenadas autorizadas. Seleção destaca o item na lista e abre o mesmo detalhe. Provar estados sem coordenadas/rede, movimento reduzido, foco e desempenho em Android de entrada antes da ativação. Stack aprovada MapLibre/Protomaps.
3. **Conexão futura ao registro.** Um restaurante salvo pode ser visitado ou receber um pedido. Quando houver uma experiência, ela mantém vínculo a prato/restaurante, data, visibilidade e estado de verificação. Escolha de favorito no Perfil e avaliações continuam ações explícitas. Coleções, perfis públicos, rankings, social e retrospectiva só consomem dados autorizados e entram por entregas próprias.

### Entidades e sinais para evolução

- `restaurant`, `menu_item`, `order`, `experience`, `review`, `profile_favorite`, `want_to_try`, `club_redemption` e `subscription` usam IDs próprios. Uma experiência manual pode existir sem pedido, e apenas uma avaliação ligada a consumo comprovado poderá entrar nos rankings oficiais. Estado de assinatura e resgate devem vir do backend com trilha de auditoria.
- **Proposta de instrumentação**, sujeita à revisão de privacidade antes de ligar coleta: `catalog_searched` (cidade, tipo de consulta, quantidade de resultados, sem termo livre), `collection_opened`, `restaurant_viewed`, `want_to_try_changed`, `experience_recorded`, `review_submitted`, `order_fulfilled` e `club_savings_confirmed`. Carga mínima: versão do evento, ID idempotente, data, cidade e IDs de catálogo. Eventos de consumo e economia confirmados no servidor. Gastos pessoais e contatos ficam fora da retrospectiva pública; exportação e revogação entram com identidade persistente.
- **C6/C7.** Preferências, janela local e cobertura bastam para a primeira versão. O teto permanece R$ 50/mês de IA dentro da operação incremental de R$ 500/mês. Feeds sociais, recomendações opacas, novos planos e promoção financiada pela plataforma estão fora deste recorte.

## Validação e pendências

Ver [Guia Mestre](../GUIA_MESTRE_B2C.md), [Design System](../DESIGN_SYSTEM.md), [tasklist](../B2C_TASKLIST.md), [motion](MOTION_SYSTEM.md) e [plano de homologação](../PLANO_HOMOLOGACAO.md). A auditoria distingue série visual, integração local da API e homologação. A decisão sobre a Home antecede a implantação de Explorar. A cobertura de lançamento, Clube, jornada nativa e desempenho em aparelhos reais continuam abertos.

## Refinamento incremental da entrada do marketplace (PR #8)

| Origem | Problema observado e decisão KÔMI | Destino | Prioridade / tasklist | Estado |
| --- | --- | --- | --- | --- |
| Spotify: capturas do fundador (filtros e atalhos compactos) + auditoria da Home | Quatro cards acima dos restaurantes, um com preenchimento forte, concorriam com a vitrine. Os mesmos quatro destinos ficam em uma faixa compacta, com área mínima de toque de 44, foco visível e destaque discreto. Pedir agora continua abrindo o Guia com Aceita pedidos agora aplicado. | Início → Guia ou ação existente | Alta · C8 / C12.02 / C12.03 / C12.07 | Implementado nesta revisão, sem substituir filtros ou remover ações. |
| Spotify: prateleiras contextuais + catálogo sintético KÔMI | Priorizar relevância sobre volume. Se uma loja reaparecer, deve haver motivo diferente e claro. Testar Vistos recentemente e uma ocasião útil segundo cidade e cobertura, sem preencher espaços vazios. | Início como prévia; Guia como destino completo | Média · C6 / C12.03 / C12.07 | Proposta; não mudamos ordem nem removemos seções. |
| Spotify: biblioteca e menu pessoal; Letterboxd: watchlist e diário | Os três acessos a Quero Provar têm recortes distintos: filtro da Home, Guia da cidade e salvos globais do Perfil. Antes de unificar, provar o fluxo entre duas cidades e a volta à vitrine. Usar Perfil como candidato a destino global, sem alterar a regra de registro de visita. | Perfil, com acessos a partir de Início e Guia | Alta · C3 / C12.03 / C12.13 | Decisão estrutural a apresentar antes de mudar. |
| iFood: cardápio após toque e campanhas; Spotify: feedback e continuidade | Preservar uma entrada direta no cardápio e a volta ao ponto anterior. Dar retorno curto ao toque nos atalhos sem deslocar a barra; no Expo utilizar feedback de pressionado. Campanhas, dock e estado reduzido permanecem. Avaliar transições mais expressivas em aparelho antes de adotar novos efeitos. | Início → cardápio | Média · C8 / C12.02 / C12.03 / C12.21 | Feedback dos atalhos implementado; desempenho em aparelho e movimento de outras telas não homologados. |

### Etapa 02: principais destinos, sem perder a vitrine

| Origem | Decisão | Destino / prioridade / tasklist |
| --- | --- | --- |
| [Spotify: Biblioteca](https://support.spotify.com/us/article/your-library/), [Letterboxd: Watchlist](https://letterboxd.com/welcome/), [Beli](https://beliapp.com/) | A lista pessoal é global e mantém a cidade de cada loja. Home, Guia e avatar apontam para o mesmo trecho do Perfil. Salvar segue contextual e usa os IDs já persistidos. Não alterar favoritos, visitas ou critérios de avaliação. | Perfil, alta · C3 / C12.03 / C12.13 |
| iFood: jornada de loja e cardápio; Airbnb: coleções por ocasião | Pedir agora mantém o recorte de lojas aptas. Por ocasião leva à prévia na própria Home, e cada coleção aplica um recorte real no Guia. Vistos recentemente só aparece com visitas de navegação, como atalho de reabertura, não como Diário. | Home e Guia, alta · C8 / C12.03 / C12.07 |
| Spotify: atalhos compactos; Duo Gourmet: condições depois do toque | Três atalhos na Home; Registrar continua a um toque na dock. Sem painel Seu KÔMI duplicando destinos. Clube mantém a faixa e os exemplos continuam marcados como demonstração. Recibo só ganha atalho contextual quando existe e a sacola está vazia. | Home e destinos atuais, alta · C8 / C12.02 / C12.03 / C12.11 |

### Motion: fontes e grau de observação (Etapa 03)

| Fonte | O que foi observado/documentado | Aplicação / destino / tasklist |
| --- | --- | --- |
| [iFood](https://www.ifood.com.br/) | Acesso web da rodada não disponibilizou o aplicativo. Diamante é relato do fundador, não navegação homologada. | Expressividade do benefício sem copiar forma: Dobra, Clube, alta · C8 / C12.02 / C12.03. |
| [Duolingo](https://blog.duolingo.com/), [Rive](https://rive.app/) | Referências públicas de personagem e estados; não testados login ou experiências no aparelho. | Antecipação, compressão e retorno, no Lab, média · C8. |
| [Airbnb](https://www.airbnb.com/), [Pinterest](https://br.pinterest.com/) | Páginas públicas/benchmark anterior; nenhuma medição de transição nativa. | Continuidade cardápio → lista; animação sem reorganizar layout, alta · C12.03 / C12.21. |
| [Spotify](https://support.spotify.com/us/article/your-library/), [Letterboxd](https://letterboxd.com/welcome/), [Beli](https://beliapp.com/) | Biblioteca, lista de intenção e diário documentados; player público previamente navegado, apps autenticados não medidos. | Feedback distinto ao salvar/remover, sem confundir favorito e visita. Home/Perfil, alta · C3 / C12.03 / C12.13. |
| [Apple](https://developer.apple.com/design/human-interface-guidelines/motion), [Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/), [redução](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/), [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/), [Lottie](https://airbnb.io/lottie/) | Diretrizes oficiais, sem adotar motores adicionais. | Transform e opacidade, resposta imediata, redução e cancelamento, C12.02 / C12.21. |

### Etapas 03.1 e 03.2: camadas narrativas, não cópias

| Fonte primária | Evidência revisada | Decisão KÔMI |
| --- | --- | --- |
| [iFood: cupons](https://www.ifood.com.br/cupons/) | Documentação pública de condições e comunicação de vantagem. Sem acesso ao fluxo nativo autenticado; a cadência do diamante é relato do fundador. | O símbolo pode destacar um benefício já disponível, nunca substitui texto, verificação ou condição. |
| [Duolingo: estados expressivos](https://blog.duolingo.com/world-character-visemes/) | Demonstração/documentação de partes e estados separados; não testado em aparelho. | Preparação, reação e aterrissagem em camadas independentes. Evitar que todas as peças se movam juntas. |
| [Spotify Design: Wrapped](https://medium.com/spotify-design/how-we-brought-2020-wrapped-to-life-in-the-mobile-app-4ed1b839ed23) | Documentação de máscaras, imagens defasadas e easing coordenado; não testado no app autenticado. | Uma janela de movimento breve e legível, com detalhes tardios que não deslocam conteúdo. |
| [Airbnb: Host Passport](https://airbnb.tech/mobile/animations-bringing-the-host-passport-to-life-on-ios/) | Demonstração pública e relato técnico em iOS, não homologação em Android. | Manter o cabeçalho ancorado e salvar a origem do cardápio; não clonar a tela nem atrasar navegação. |
| [Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion) e [Reanimated: desempenho](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/) | Diretrizes oficiais. | Movimento opcional e cancelável. Medições do Chromium são locais e não comprovam FPS físico. |
| [Rive](https://rive.app/features), [Lottie](https://github.com/airbnb/lottie-android) e [Remotion](https://www.remotion.dev/docs/troubleshooting/css-animations) | Documentação das ferramentas; nenhum pacote novo instalado. | SVG editável e WAAPI/Reanimated resolvem as camadas deste recorte. Remotion seria útil para exportação determinística, não para reprodução obrigatória no app. |

### iFood no Android físico: campanhas, decisões e recuperação

Observação em Samsung A17 conectado por USB, sem compra, resgate, perfil ou dados privados nos recortes. A evidência foi capturada durante a navegação no app instalado, não em protótipo nem em emulador. Não foi medido FPS.

| Observado no iFood | Hipótese de produto | Aplicação no KÔMI |
| --- | --- | --- |
| A Home usa campanha de largura cheia e progresso discreto; em Restaurantes aparece parte do próximo cartão. As peças mudam sem mudar a altura. | O próximo item fica descobrível sem competir com a lista de lojas. | Manter altura e geometria do KÔMI, com gesto horizontal no cartão inteiro e indicadores discretos. Sem autoplay ou pausa na interface pública do protótipo; manter a bancada. |
| “Abertos agora” responde imediatamente com contorno, antes de atualizar a lista. Se não houver resultados, o estado vazio indica como voltar. | Deixar o efeito do toque inequívoco e a recuperação a um toque. | Manter o visual laranja já aprovado. Na ausência de resultados, mostrar uma única ação no próprio estado vazio: limpar filtros, busca ou ambos, conforme o que foi aplicado. |
| Ordenação abre em painel com alça, opção selecionada clara e retorno à lista ao puxar para baixo. | Escolhas secundárias funcionam melhor sem tirar a referência visual da loja. | Reaproveitar o seletor existente: localização e seleção manual juntas. Não criar menu de ordenação por avaliação, frete ou tempo sem dados válidos. |
| Título da loja domina; avaliação/tempo aparecem abaixo, com ação de salvar à parte. | Entender a loja e decidir se vale abrir antes de ler pormenores. | Preservar restaurantes em primeiro plano e cardápio em um toque. Não importar ícone, paleta, selos nem inserir uma vitrine de pratos. |

Não foram transferidos ativos do iFood. A lógica de uma campanha clara por vez não exige reproduzir barras de progresso nem gestos obrigatórios para ações comuns.

### aiqfome no Android físico: loja fechada não é um beco sem saída

O benchmark observou duas lojas fechadas na sessão; não é amostra de todos os estados. Aplicamos horário de reabertura apenas quando confirmado, sem reduzir a legibilidade, mantendo cardápio a um toque. O Clube mantém a faixa animada depois da primeira lista; banners, três atalhos e dock foram preservados. [Etapa 01 e evidências](HOME_AIQFOME_ETAPA_01.md). Catálogo comercial, horários reais e subtela completa não homologados.

**Etapas 01.1 e 02.** [Estados e subtela do restaurante](RESTAURANTE_AIQFOME_ETAPA_02.md) documenta a comparação de ponto/cápsula, decisões de navegação e origem esperada dos dados. Nenhum ativo de referência foi copiado.

### aiqfome · Etapa 03
[Clipes 05/06, adaptação e limites da evidência](RESTAURANTE_AIQFOME_ETAPA_03.md): antecipar a estrutura quando houver espera e preservar o ponto de retorno. O vídeo da referência não comprova foco, filtros escolhidos ou lista longa.

### aiqfome · Etapas 03.1 e 04
[Decupagem e busca de restaurantes e pratos](BUSCA_AIQFOME_ETAPA_04.md). Transferimos a troca de modo sem perder o termo, a clareza do vazio e a relação prato–loja. A Home permanece de restaurantes; o Guia e o cardápio usam a mesma normalização, com recortes diferentes. Nada de duplicar filtros avançados ou iniciar Rappi.

### aiqfome · Etapas 04.1 e 05
[Acabamento de busca e filtros do Guia](FILTROS_AIQFOME_ETAPA_05.md). Linhas de largura integral só na busca, preço e estado no resultado de prato, seleção de categoria reversível na Home e painel do Guia com rascunho e contagem. Observação de referência separada de hipóteses e de validação do KÔMI. Nenhuma mudança em compra ou em dados reais.

### aiqfome · Referência 09 / Etapa 06
[Composição, recortes e movimento](CAMPANHAS_AIQFOME_ETAPA_06.md). A prévia de 20 px aumentou a indicação de continuidade na bancada, mas reduziu espaço de leitura em 320 px. Mantemos largura integral e indicadores no produto. O benchmark informa o mecanismo, não a arte nem a duração de todas as peças.

### aiqfome · Referências 10/11 e revisão dos clipes KÔMI (06.1/07)

| Fonte observada | Mecanismo útil | Decisão / destino |
| --- | --- | --- |
| Ref. 10, gravação de 4 s do Android | O contexto da Home se mantém até a entrada do painel (~1,25 s), com a marca d+ expandindo à parte. | Continuidade curta e superfície estável no acesso existente do Clube. Não copiar marca, preços ou ação central, nem mudar a dock · C8/C12.03. |
| Ref. 11, recorte de 8 s do elemento flutuante | Cenário, patas e personagem não começam juntos; antecipação, subida, repouso e recolhimento sob a mesma máscara. | Aplicar o escalonamento a um símbolo gastronômico da faixa, não importar o atalho flutuante · C8/C12.02/C12.21. |
| Três gravações KÔMI 05.1/06 (390 px na Home), versões sem (1), iguais aos MP4s anteriormente entregues por hash | Home mostra Guia/Hambúrguer acima das lojas e Clube abaixo, sem duplicação observada. As três peças aparecem na montagem isolada. Os clipes não expõem o estado interno de pausa, vigência ou elegibilidade. | Conservar a grade integral e as três direções artísticas. Separar validação de conteúdo, gesto, pausa acessível e posição da lista · C12.03/C12.19. |
| iFood (diamante relatado pelo fundador) e Duolingo (estudo público de partes expressivas) | Contraste de fases e camadas; não medimos duração ou fluidez do diamante no app de referência. | Comparar estudos do próprio KÔMI antes de integrar. A animação não afirma disponibilidade, economia ou benefício · C8/C12.02. |

A descrição indica o que os arquivos mostram. A taxa de quadros do vídeo não mede FPS do dispositivo, e a edição não demonstra a cadência completa do autoplay. Nenhum ativo dos concorrentes foi importado.

### aiqfome · Fechamento 07.1/08
[Acompanhe as dez referências, a aplicação no produto e as evidências de navegação](AIQFOME_FECHAMENTO.md). Nenhuma referência nova nem Rappi foram iniciados.

### Spotify: contexto sem duplicar biblioteca
**D** Documentação oficial descreve descoberta por momento e preferência declarada. **H aplicada**
no KÔMI: uma prateleira pequena quando acrescenta um destino fora da vitrine, com motivo legível.
Ocasiões completas ficam no Guia. [Regras, evidência e limites](HOME_CONTEXTUAL.md).

## Retomada da prévia Web · 18/12/2026

- Início oferece **O que comer?** com pratos disponíveis de restaurantes da cidade que aceitam pedidos. A escolha abre o prato; não cria pedido, não muda a sacola e não afirma recomendação personalizada.
- Explorar oferece **Seguindo** no perfil deste aparelho. O filtro não altera a lista de criadores, não sincroniza com outras pessoas e não bloqueia um vídeo aberto por link direto.
- Diário → Mais opções → **Meu ano à mesa** calcula por ano civil local e libera um PNG a partir de dois registros daquele ano. O arquivo só usa contagens e sabores do vocabulário do app; não contém fotos, notas, lugares, nomes de pessoas ou cidades. A produção normal permanece separada pela flag existente.
- Não houve homologação em Android físico nesta rodada. Os testes compartilhados de domínio não equivalem à implementação das telas no Expo.

### Escolha compartilhada · 18/12/2026

A pergunta “o que comer?” agora permite uma segunda pessoa no mesmo aparelho. A hipótese própria do KÔMI é que ver apenas a interseção permita decidir com menos negociação. Observar se duas pessoas entendem quando passar o telefone, se reconhecem a ausência de acordo e se abrem o prato sem pensar que houve compra. A hipótese ainda não foi medida com usuários. [Detalhes e limites](CADERNO_KOMI.md).
