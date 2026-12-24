# KÔMI Renaissance · checkpoint da Home

**18/12/2026 · QA local.** Base `a84a8b34` (PR #24). A versão desta fatia é o HEAD da branch `feat/renaissance-home-restaurantes`; obtenha o SHA exato com `git rev-parse HEAD`.

## O que está disponível

- Web e Expo: Início de restaurantes, não de pratos. A busca encontra estabelecimentos por nome/cozinha. A compra começa no cardápio de uma loja. Trocar de restaurante por navegação não limpa a sacola; substituir itens continua exigindo confirmação.
- Cartazes sem vídeo nem áudio, com destino para o cardápio. Mais de um cartaz alterna automaticamente; há gesto e posição, sem botão de pausa ou play na Home. Redução de movimento, foco, perda de visibilidade e diálogo aberto suspendem a rotação. Para desativar permanentemente no perfil local, use Configurações → Banners estáticos.
- Abertos agora, Peça de novo quando houver pedido concluído e Guia sem falsa disponibilidade. Mesa a dois e sugestões de pratos: **Explorar → Guia → O que comer?**.
- Catálogo, avaliações já existentes e cinco fichas novas são apenas dados sintéticos de laboratório. As fichas novas não oferecem pedidos, avaliações, geocodificação ou horário inferido. Sem publicação.

## Como abrir e medir

- No checkout, com o lockfile instalado, execute `KOMI_RENAISSANCE_QA=1 npm run dev --workspace=@koma-b2c/web -- --hostname 127.0.0.1 --port 3263`. Abra `http://127.0.0.1:3263/app/renaissance#home`.
- Para simular pedidos, o backend B2C de desenvolvimento precisa usar exclusivamente um SQLite descartável: `KOMA_ENV=development B2C_DATABASE_URL=sqlite:////tmp/komi-home-qa.sqlite3 python -m uvicorn app.main:app --app-dir apps/b2c-api --host 127.0.0.1 --port 8000`. Use dependências da API já instaladas; não aponte para o PDV nem para o banco de produção.
- No Web, rode `KOMI_RENAISSANCE_QA=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3263 npx playwright test 'tests/e2e/renaissance-.*\.spec\.ts'` a partir de `apps/web`, com o dev server da prévia já rodando. Rode também `npm run lint` e `npm test --workspace=@koma-b2c/mobile -- --runInBand` na raiz.
- Referências e decisões: [RENAISSANCE_REFERENCIAS.md](RENAISSANCE_REFERENCIAS.md). Os cartazes ativos retomam os recortes `koma-campanha-burger.webp` e `sabores-da-terra-recorte.webp`, a geometria e as trilhas anteriores de Brasa e Território, documentadas no [PR #15](https://github.com/Georlan/koma-b2c/pull/15). `renaissance-poster-art.ts` mapeia cada peça para a loja do laboratório. Web reutiliza `playCampaignTracks`; Expo, `CampaignMotionLayer`. A foto, sombra, formas e texto não são achatados numa imagem única. As gravuras do experimento anterior permanecem preservadas, fora dos banners ativos. A lógica da lista está em `packages/domain/restaurant-home.ts`.

## Aceite e próxima etapa

Valide o recorte dos cartazes, a ordem das seções e o retorno da loja em 320/390 e 1366 px, em claro/escuro. Exercite a troca de sacola, noite/cidade sem cobertura, movimento reduzido e falha de arte. Expo em aparelho físico permanece não homologado. Preserve a prévia isolada; após o feedback da Home, a próxima entrega é integrar **Explorar → Guia → loja**, sem mexer nos contratos de compra ou reabrir a Home normal.

Evidência local da retomada: 155 cenários Playwright Renaissance aprovados, nos cinco perfis de 320/360/390/430/1366 px. Após o ajuste de pausa por foco, a bateria focal da Home passou 25/25 nos mesmos perfis. TypeScript Web/Expo passou; Jest passou 210/210 (42 suítes). Isso é teste da prévia com dados sintéticos, não prova de pedido, cobrança ou dispositivo em produção.

Retomada visual: 30 testes focais Web nas cinco larguras, incluindo comprovação de movimento em trilhas independentes e ausência de animação com movimento reduzido; 210 testes Expo e TypeScript Web/Expo. Nenhum aparelho Android físico homologado.

### Cabeçalho, endereços e cozinhas

- No Início, localização e apelido ganham o lado esquerdo; sino e a Marmitinha oficial ficam à direita. O mascote faz um salto breve e abre o Clube, sem mudar sua disponibilidade.
- GPS é opt-in. Após autorização, a prévia confere a posição em primeiro plano usando os limites locais do catálogo. Se detectar outra cidade ou um deslocamento desde o último ponto GPS da sessão, oferece uma troca explícita. Não grava latitude/longitude, não consulta geocodificador externo, não altera endereço da sacola e não deduz rua/número do GPS. Com sinal insuficiente ou permissão negada, a edição manual continua disponível.
- Apelidos e endereços fictícios são gravados no perfil/dispositivo de QA, não em servidor. O checkout só oferece os endereços salvos compatíveis com a cidade da loja. Web e Expo reaproveitam as regras de validação dos endereços.
- A faixa de cozinhas usa pictogramas KÔMI e estilos tipográficos compartilhados. Açaí e Sushi podem aparecer como filtros mesmo sem oferta; nesse caso mostram estado vazio, sem lojas inventadas.

- A faixa editorial tem fonte própria em `renaissance-home-campaigns.ts`; busca, cozinha e filtros não trocam nem escondem campanhas. As duas peças ativas são marketing de QA, não descontos; futuras promoções, peças sazonais e avisos devem vir do manifesto próprio, com agenda e regras independentes da lista de restaurantes. A Marmitinha usa os PNGs transparentes de rosto e vapor, sem placa de fundo.

### Home compacta e confirmação de entrega (18/12)

- Home: endereço da última entrega aceita, com fallback para endereço selecionado ou cidade. A cidade da vitrine continua separada do destino da sacola. Sem monitor de GPS ou aviso de mudança no topo da Home desta prévia.
- Na ação de finalizar, só uma entrega com permissão de localização já concedida dispara uma consulta breve. Distância é comparada apenas com endereço sintético de coordenadas conhecidas (350 m descontada a incerteza do GPS). Endereço sem coordenada permite confirmar somente cidade diferente, com leitura confiável. Nenhuma coordenada é armazenada ou enviada. Manter endereço confirma o destino selecionado; trocar volta ao seletor sem enviar o pedido.
- A Home mantém a rotação editorial separada dos filtros de restaurantes. O banner panorâmico admite arte oficial pronta e leve, mas os recortes históricos continuam como exemplo QA animado. Nenhum cupom ou campanha real ativada.
- Cards exibem prazo/taxa apenas se os campos verificados existirem no catálogo. Nenhuma estimativa nem gratuidade inferida.

### Convite persistente do Clube

- Sino e Marmitinha ocupam círculos alinhados de 44 px. Rosto e vapor continuam PNGs independentes da marca. A animação mexe no símbolo, não nos botões, na busca ou no cabeçalho.
- “Conheça o Clube” fica até o visitante abrir o Clube pelo balão/mascote. A preferência de abertura é local ao perfil. Sem mexer na contagem de avisos, sem compra. Enquanto o convite está pendente, há dois saltos breves em cada ciclo, com repouso. O modo de movimento reduzido mantém o balão, sem salto.
- Correção: a versão anterior pulava só uma vez ao exibir o aviso; não se deve validar a melhoria com captura estática. Testar pelo menos dois ciclos, o clique, recarga e movimento reduzido. A referência animada é de QA local, não um app publicado.

### Busca e cozinhas presas na rolagem (referência Android iFood)

- A busca e a faixa horizontal de cozinhas são um único conjunto, antes da campanha. Ficam logo abaixo do cabeçalho enquanto os restaurantes rolam. A mesma lógica funciona no scroll interno quando há sacola; não há filtros duplicados nem banner preso.
- O convite do Clube não tem faixa reservada: fica na linha da localização, entre o sino e a Marmitinha, só enquanto pendente. A busca não fica atrás do balão. As margens transparentes do PNG são recortadas no próprio botão para não expandirem a largura do documento no celular.
- O Web mostra o skeleton estrutural enquanto o perfil local hidrata e durante a transição de renderização da cidade, sem temporizador para fingir rede. Se a troca resolve imediatamente, não há espera. Expo mantém a troca local síncrona. Tema claro/escuro e movimento reduzido são respeitados.
- A rotação de campanhas considera a área efetivamente visível abaixo dos filtros fixos. Todas as artes e regras comerciais da prévia permanecem separadas do catálogo.

### Acabamento da Home · faixa do Clube e hierarquia

- O convite do Clube é um balão compacto encaixado antes da Marmitinha, com alvo de pelo menos 44 px/dp. Mostra “Clube” em telas estreitas e “Benefícios do Clube” quando cabe; o nome acessível é sempre completo. A luz atravessa o balão em sincronia com o salto, sem mover o texto, o alvo ou o sino. Movimento reduzido mantém o balão estático; sem bolinha ou pontuação. Usa a revisão local do convite: some ao abrir o Clube, inclusive após recarga. Não aparece onde o catálogo de QA não tem parceiro daquela cidade, mas o ícone abre o Clube informativo. Isso não atesta cobertura ou benefícios em produção.
- “Para o almoço” usa uma superfície editorial discreta para diferenciar “Só no Guia”. Não mudou nota, disponibilidade, ordem de dados nem condições comerciais. “Abertos agora” preserva a superfície transacional.
- O indicador da aba ativa ganhou respiro acima da área de gestos. Mantidos os cinco destinos e o Clube central; sem navegação duplicada. No Web não houve validação em aparelhos com todos os recortes de tela.
- A gravação do iFood no Galaxy A17 confirmou a separação visual entre Clube, sino e campanhas. Adaptamos a hierarquia e a navegação; o KÔMI não copia a grade de atalhos, produtos na Home ou anúncios.

### Home longa · topo de descoberta e controles fixos

- Referência observada no Android (18/12/2026): na Home geral do iFood, endereço, Clube e sino saem da vista; após o deslocamento, entra uma régua de **verticais** (Restaurantes, Mercados, Farmácias). Em Restaurantes, a busca contextual permanece e a régua também sai mais adiante. Abaixo do banner aparecem Últimas lojas, curadorias/itens, patrocínio identificado, filtros e uma lista longa. As duas barras não são o mesmo componente e as verticais não são filtros de cozinha.
- No KÔMI, a linha de endereço/sino/Marmitinha e o convite rolam no fluxo da Home. Assim que a busca e as cozinhas chegarem à borda superior da área segura, só esses controles ficam fixos, no mesmo lugar para clique, toque e teclado, sem duplicação nem troca de DOM por velocidade. Rolando de volta ao topo, a capa reaparece naturalmente; Clube continua acessível pelo botão central e a cidade não muda com a rolagem. Com sacola, a linha também rola dentro da lista. Na Web, o foco de teclado dos restaurantes é trazido para a área entre os filtros e o dock, sem animar a rolagem.
- Preservar Abertos agora, Peça de novo (só com histórico de pedido concluído e loja apta a receber pedidos), seleção editorial contextual quando couber e o diretório de restaurantes. Preferir seções que respondam perguntas diferentes, não cópias das mesmas lojas. ETA, taxa, frete grátis e proximidade só com dado verificável. Busca ou cozinha ativa mostra resultados, não paralelas de recomendação. Sem pratos, verticais, anúncios ou seções vazias na Home.

- As cozinhas têm pressão tátil sem redimensionar o botão. Na Web, o carimbo em Quero Provar responde só ao salvamento confirmado, não à recarga; no Expo, preserva-se a confirmação já existente. Cidade sem catálogo usa a Marmitinha oficial e a ação Trocar de cidade. O banner não some em busca/filtro.

Validação desta rodada: 60 cenários focais Web, mais 36 das suítes de regressão de campanhas, Home, editorial e localização. Expo: 224 testes em 43 suítes e exportação Android offline. TypeScript Web/Expo passou. As capturas Brave conferiram 320/390/1366 px nos dois temas. Não houve instalação em telefone, homologação física nem publicação.

### Retomada dos cartazes após toque e arrasto

- Entrada da arte e avanço automático têm condições separadas. Na Web, arrasto, botão Próximo e foco causado pelo ponteiro não congelam a entrada. A rotação espera o fim do gesto, a saída do cursor e o foco de teclado não estar lendo o conteúdo. Visibilidade real da arte, modal, aba em segundo plano e preferência de movimento continuam respeitados.
- No Expo, a posição da lista determina exposição; gestos horizontais gerenciam seu próprio início/fim/cancelamento e não dependem de `touchEnd` do ScrollView. Busca, rolagem vertical e foco podem suspender a troca automática sem impedir a entrada do slide escolhido. A preferência por cartazes estáticos continua valendo.
- Exercitar com clique/toque em Próximo, swipe horizontal e cancelado, gesto vertical que não troca de cartaz, espera pela próxima rotação e foco por teclado. Conferir avanço do tempo da animação, não só a troca do índice ou uma captura estática.

### Paridade visual da Home no Android

- A tela do navegador aprovada é a referência visual: busca arredondada com mapa integrado, cozinhas táteis com camada inferior, fachadas distintas por restaurante, cartões editoriais individuais, indicadores discretos de campanha e ticket elevado no centro da barra inferior.
- No Expo, o atalho de mapa do Início leva ao Mapa existente. Os filtros adicionais continuam no Guia. Não trocar a implementação por uma WebView nem inferir que a inspeção do commit garante conformidade visual.
- Antes de aprovar uma instalação, comparar captura do APK em aparelho físico com a prévia Web em largura e tema semelhantes; confirmar versão instalada, assinatura, navegação e estoque/agenda sem alterar dados de QA.

### Ficha do restaurante

- No QA local, use `/app/renaissance#store/rest-01` (aceita pedidos), `#store/rest-04` (fechada) e `#store/guia-luar` (só no Guia).
- Web e Expo compartilham a decisão de quais abas mostrar. Datas de reabertura e direções só aparecem quando houver dado verificável; um lugar sem cardápio começa em Sobre. Pausa online permite consultar o cardápio e não indica o estado do salão.
- Preserva a sacola de uma loja e os fluxos de pedido do laboratório. Não ativa cobrança, não muda a Home nem implica atualização de APK. Rode `renaissance-restaurant-sheet.spec.ts` e `RestaurantSheet.test.ts` para a cobertura focal.

### Explorar: Guia como entrada

Na prévia Renaissance Web e Expo, o toque em Explorar abre o Guia, sem montar player. A cidade continua no cabeçalho existente; busca, recortes e lista compacta vêm antes da mídia. As ocasiões aparecem apenas quando agrupam casas no catálogo local. O mapa da cidade é uma ação secundária disponível quando há pontos no catálogo de QA; ele não é rota viária nem reflete os filtros da lista. Os resultados de restaurante antecedem os de pratos na busca. Salvar uma casa continua independente de abrir sua ficha; na Web, voltar da ficha restaura o recorte. Vídeos e Coleções continuam acessíveis no rodapé do Guia; Seguindo continua dentro de Vídeos, com a preferência preservada. O que comer? e Mesa a dois permanecem disponíveis sem ocupar a primeira dobra. Sem alteração no app padrão, em cobrança, pedidos ou regras comerciais.

### 19/12 · Explorar com mapa e Guia local (Web QA)

- A dock conserva Explorar → Guia. Com pelo menos dois pinos de teste no recorte visível, a entrada tem ruas reais do OpenStreetMap, um cartão ativo e gaveta para abrir a lista por toque, arraste ou teclado. Em cidades/recortes sem pontos, ou durante busca textual, a lista não depende do mapa.
- O único Quero Provar continua dono dos salvos; pin, filtros e ficha preservam retorno pelo histórico. Não há vídeo entre os destinos do Guia; URLs antigas de vídeo e roteiros continuam abrindo. Início retém os atalhos de recuperação, sem duplicar Explorar na vitrine com pedidos.
- A prévia baixa um arquivo vetorial local por cidade. Não é roteamento nem carregamento por tiles; não adota serviço externo, chave ou custo. Pins são sintéticos; catálogo e coordenadas reais precisam de conferência. Expo e APK não integram este incremento.

### 19/12 · Acabamento editorial de Explorar (Web QA)
- Mapa | Lista são dois botões acessíveis de um mesmo controle. O modo Lista desmonta cartão e mapa; salvos e seleção continuam pertencendo ao Guia. O CTA da ficha é único, com Salvar independente. A lista usa o acervo disponível do catálogo, ou monograma + grafismo da categoria quando não tem imagem.
- A dock usa o mesmo centro óptico nas cinco abas e mantém o ticket do Clube no seu espaço. O diálogo de Avisos continua modal e devolve foco ao sino, mas a superfície agora termina acima da dock.
- O filtro/selo do Clube exige oferta não demonstrativa na cidade. A fonte atual do QA não contém ofertas reais, portanto os dois ficam ocultos. O rótulo dos pinos permanece visível nas prévias para não confundir coordenadas sintéticas com verificadas.

### Guia da Cidade fora da navegação padrão

A Home Renaissance Web e Expo mostra parceiros do catálogo sintético e não oferece Guia, mapa avulso ou atalhos de coleções. A dock tem Início, Clube, Diário e Perfil. Links antigos do Guia ou para fichas avulsas retornam à Home sem zerar sacola e preferências. Estudos históricos seguem acessíveis na Web, só em desenvolvimento ou CI explicitamente habilitado, por `?estudo-guia=1`. No Expo, a build isolada Renaissance permite o estudo somente com `EXPO_PUBLIC_KOMI_RENAISSANCE_GUIDE_STUDY=1` e a liberação QA existente; a rota antiga volta à Home por padrão. O motor do Morphing Dialog e a carteira de teste permanecem iguais. Não há publicação de lugares, distribuição de APK ou mudança da rota legada `/app`.

O convite mantém a animação de toque aprovada. Em repouso, só o brilho atravessa a pílula depois do salto da Marmitinha, sem mover o alvo, e fica estático com movimento reduzido.
