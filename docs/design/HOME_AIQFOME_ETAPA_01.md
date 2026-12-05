# KÔMI · Benchmark aiqfome · Etapa 01

## Recorte e decisão

O aiqfome foi observado no Android físico em uma sessão com duas lojas fechadas. Mostrava o próximo horário quando conhecido e deixava abrir o cardápio sem receber o pedido. O KÔMI aproveita a distinção entre consultar e comprar, sem copiar o tratamento que reduzia o contraste da linha, a promoção flutuante ou a navegação. A referência local foi `fa12051`, onze commits acima de `e7de0c4` do PR #8 na abertura.

| Elemento avaliado | Decisão |
|---|---|
| Clube | Faixa única e compacta depois da lista comercial. Acesso e prévia preservados, assim como o movimento do símbolo quando visível. Sem contratação real. |
| Banner, categorias, três atalhos, filtros e dock | Mantidos. O CTA de pedido abre o Guia com Aceita pedidos agora. A filtragem não desloca o banner. |
| Ocasiões | Mantidas depois da vitrine como destino do atalho. A coleção leva diretamente ao filtro do Guia. |
| Recentes | Mantidos apenas quando há histórico da cidade. Cumpre a tarefa distinta de reabrir uma loja. |
| Sugestões e Mais restaurantes | Mantidas abaixo da vitrine e apenas quando há catálogo útil. O mesmo restaurante não é usado para preencher vitrine e sugestões. |
| Ofertas | Só em cidades com benefícios demonstrativos; no catálogo geral, permanece o acesso para escolher a cidade. Se a escolha não tiver ofertas, há retorno explícito e foco no catálogo, sem renderizar uma seção vazia. |
| Lista | Avatar circular, nome em bom contraste, cardápio em um toque, Quero Provar separado e status independente do resto da linha. |

Primeira loja, topo da linha desde o início do viewport, Web e sem rolagem (claro e escuro):

| Largura | Antes | Depois | Ganhou |
|---|---:|---:|---:|
| 320 | 573 px | 489 px | 84 px |
| 360 | 555 px | 488 px | 67 px |
| 390 | 557 px | 490 px | 67 px |
| 430 | 567 px | 505 px | 62 px |

## Modelo compartilhado de disponibilidade

`getHomeRestaurantRow` centraliza nome de estado, modalidades, avaliação verificada, tarifa e prazo. A informação de salão aparece também quando há outros modos. Ausência de tarifa não significa entrega grátis; falta de avaliação verificada não produz nota. Uma pausa operacional prevalece sobre `isOpen`; a simulação de checkout também a recusa.

O contrato opcional do protótipo fornece um instante de abertura em UTC (epoch em milissegundos), seu prazo de validade e o fuso IANA do restaurante. A interface compara o dia civil no fuso da loja; projeção vencida, inválida, passada ou distante não vira promessa. A origem deverá resolver e invalidar o dado quando mudarem turnos, intervalos, feriados ou exceções. Nada é inferido de `hoursLabel` nem do relógio local. A previsão de abertura nunca habilita compra. Não há integração com catálogo real nesta entrega.

As fixtures determinísticas ficam nos testes, e o cenário expandido de bancada não é incluído no catálogo padrão. Na prévia padrão, Cozinha da Praça (protótipo) mostra Fechado sem horário confirmado. A bancada isolada demonstrou horário confirmado, pausa, 23 linhas e nomes longos. Não foram usadas fotos de terceiros para representar lojas reais.

## Feedback e regressão

Apenas o avatar ou a superfície pressionada recebe transformação; nenhuma linha é animada em lote. Há feedback de cor sem movimento na preferência reduzida. Toque, foco e retorno do cardápio mantêm o destino e o contexto da lista. Larguras Web verificadas: 320, 360, 390 e 430, em ambos os temas. No Samsung Galaxy A17 físico, a versão **Web no Chrome** foi aberta por USB e o cardápio em tema escuro abriu com um toque; isso não valida a versão APK. O bundle Expo SDK 54 foi gerado por Metro; o emulador apresentou instabilidade na sessão de runtime. Testes Jest Expo e homologação de APK são evidências distintas.

- Checkpoint 1: `a281bed`, posição da lista e faixa do Clube.
- Checkpoint 2: `c2b1bce`, dados compartilhados e bloqueio de compra.
- Checkpoint 3: feedback, regressões de navegação e documentação.
- PR #8 segue em rascunho; `pull_request` não inclui sua base `feat/komi-jornada-consumidor` no filtro de CI. Nenhum gate foi afrouxado e nenhum merge foi feito.
- Próxima etapa, somente após revisão do fundador: subtela do restaurante.
