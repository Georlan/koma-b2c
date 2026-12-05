# KÔMI | aiqfome · Etapa 01.1 e subtela do restaurante

## O que guiou a decisão

Na captura física do aiqfome, uma loja fechada continuava abrindo o cardápio em um toque. O resumo destacava reabertura e condições, e a volta devolvia à Home. O comportamento é comprovado para a sessão noturna registrada no benchmark, não para todos os catálogos. Do iFood, reaproveitamos a referência anterior de compra direta e categorias próximas dos itens; a página pública não abriu nesta rodada. O [Beli](https://beliapp.com/) documenta listas de lugares visitados e a experimentar, que aqui permanecem distintas. O [Airbnb](https://www.airbnb.com/) foi inspecionado só na superfície pública; informação por níveis é uma adaptação, não uma reprodução verificada do app.

## Etapa 01.1

Comparação em claro e escuro: A, ponto semântico + estado escrito; B, cápsula contornada + estado escrito. A mantém a leitura e o ritmo das linhas sem acrescentar um elemento parecido com botão. Aberto em verde, fechado em vermelho discreto, pausa em âmbar e Guia neutro. Horário sem fonte aparece como não informado. Após a revisão do fundador, lojas fechadas ganharam também um traço diagonal cinza sobre o avatar esmaecido. O nome e o acesso não perdem contraste; a posição do primeiro restaurante não depende da altura do estado. A faixa do Clube continua usando a animação existente e não voltou para cima da vitrine.

## Etapa 02

- Cabeçalho compacto com avatar correto ou pictograma, nome, localização, avaliação verificada e estado. Sem capa de prato representando a fachada. Informações comerciais em um destino próprio, sem repetir uma busca de lojas no cardápio.
- Informações usa o diálogo inferior existente na Web e uma subtela do mesmo modal no Expo. Dados sem fonte não aparecem como confirmados. Bairro/cidade não são tratados como endereço completo. Não foram criados mapas, contatos ou tarifas padrão.
- Categorias do cardápio e busca interna filtram só itens daquela loja; categorias vazias não aparecem nos resultados. Web abre em lista, mantendo alternância existente para grade. Produto sem quantidade disponível não pode ser inserido. Tamanho, complementos e preço continuam no detalhe existente.
- Quero Provar usa a lista global. Registro de visita mantém o Diário; não foi criada lista social. Loja fechada pode ser consultada sem compra; Guia e cardápio ainda não cadastrado são estados diferentes.
- No retorno do produto ou das informações, mantêm-se categoria, busca e posição do cardápio. A volta Web também devolve foco à ação de origem. Não foi implementada nova transição global ou skeleton.

## Origem esperada dos dados

| Estado ou dado | Origem futura |
|---|---|
| Horário padrão, pausas entre turnos e feriados | Agenda gerida pela loja e resolvida no fuso do estabelecimento. Próxima abertura é uma projeção válida, nunca autorização de compra. |
| Fechamento extraordinário | Exceção datada na agenda, com revisão da projeção. |
| Aberto fisicamente, mas com pedidos pausados | Controle do canal de pedidos, independente do horário comercial. A pausa deve prevalecer no checkout. |
| Modalidade indisponível | Estado por modalidade no canal; deve ser publicado separadamente da modalidade normalmente oferecida. Não foi criada uma nova integração nesta etapa. |
| Apenas Guia | Vínculo comercial/canal e disponibilidade de catálogo, sem promessa de pedidos. |
| Informações do painel e avaliações | Cadastro comercial verificado e fonte de avaliações verificadas do catálogo, sem usar endereços pessoais. |

## Evidências e limites

Web: matriz de 320, 360, 390 e 430 em claro e escuro, incluindo busca vazia, abertura do cardápio de fechada, painel sem dados inventados, detalhe e retorno preservado, Guia sem compra. A suite de campanhas em ambiente QA com as flags explícitas executou o teste condicional antes pulado. A gravação nova não reproduziu o aviso Web anterior; os logs antigos da captura não estavam disponíveis após a reconexão. Expo emulado e Jest são evidências separadas. Android Chrome em aparelho físico não equivale a instalação ou homologação do APK. O checkout sintético e os contratos comerciais não representam homologação de pedidos reais ou do catálogo.

### Seguimento Android

O detalhe do prato usa a disponibilidade do próprio restaurante: catálogo de descoberta sem pedidos pelo KÔMI, pausa, fechamento ou item indisponível são situações distintas. Em todos esses casos, o detalhe permanece consultável e o Diário continua disponível, sem exibir compra. Teste Expo cobriu o texto errado anterior em loja apenas do Guia e preservou as mensagens de pausa e fechamento.
