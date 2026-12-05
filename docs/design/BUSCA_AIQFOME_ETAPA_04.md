# KÔMI | aiqfome · Acabamento 03.1 e busca 04

Base: PR #10 em `2456003` e APK de bancada `1.1.0-qa.4`. O escopo é o catálogo sintético; não há mudança de contratos, KÔMA PDV ou recurso pago.

## Evidência de partida

| Fonte | Observado | Limite |
| --- | --- | --- |
| Vídeo Cardápio Web | Primeira UI no quadro 42 (1,68 s). Cardápio ~7 s, ficha inferior ~8 s, produto ~11 s, retorno à Home ~13 s. Categorias longas entram parcialmente no limite da trilha; isso não prova que estavam inacessíveis. | O arquivo não registra navegação, servidor, compilação nem marcação de splash. |
| Vídeo Android | Barra branca em superfície clara (8,15 s, 9,10 s e 17,30 s). Ficha na tela inteira com dados no primeiro terço. Linhas de cardápio sem descrições. Produto com configurações e botão bloqueado sem seleção obrigatória. | O clipe não prova posição em pixels, empilhamento de Voltar e escala de fontes. |
| Motion Lab | Requisição sintética com skeleton, erro e tentativa novamente por volta de 12,4 s. | Não há espera real no catálogo local, então o app não deve mostrar skeleton artificial. |
| aiqfome, busca por pizza | `pizza` em Lojas às 4,45 s: uma loja fechada. Itens ~7,85 s mantém o termo; em ~8,25 s, vazio recuperável com limpeza e orientação. | Um termo em uma cidade, sem prato positivo nem evidência de como ordena ou restaura contexto. Os clipes 05/06 do aiqfome ilustram abertura/retorno; a busca aparece no clipe 08. |

A [referência oficial do aiqfome](https://frigideira.aiqfome.com/funcionalidades-do-aiqfome/) confirma que a busca por item pode levar a lojas. O KÔMI preserva seu próprio desenho, seção comercial e navegação.

## Decisões e implementação

- **Primeiro quadro Web:** em duas novas páginas Chromium locais no build de produção, FCP em 112 ms (claro) e 56 ms (escuro), sem overlay de abertura e com marca presente. No primeiro acesso ao servidor de desenvolvimento, o compilador informou 3,8 s e o FCP medido foi 4,77 s. Isso reproduz espera longa em dev, não a causa específica do vídeo. A splash segue opt-in, sem introduzir espera.
- **Cardápio Web:** trilha horizontal confinada, botões com 44 px, controles de densidade fixos fora da trilha. A regra de compra e a transição lateral anterior continuam intactas.
- **Busca:** o mesmo código normaliza acentos, caixa e espaços e aceita fragmentos. Um termo composto só encontra campos da loja ou de um mesmo prato, não combina pratos diferentes. Busca interna recebe somente os itens daquela loja; nenhuma dependência, indexação, fuzzy ou IA nova. No Guia, correspondências diretas de loja têm prioridade e o recorte de cidade, ocasião e coleção vale também para pratos.
- **Home → Guia:** a Home encontra restaurantes por nome, categoria, bairro ou prato, mas nunca vira vitrine de pratos avulsos. O acesso explícito “Buscar pratos no Guia” leva o mesmo termo para Pratos. Entrada comum no Guia começa em Restaurantes.
- **Continuidade:** alternar modos não apaga o termo nem os filtros. Resultados de prato indicam o restaurante e o motivo quando não houver compra. O item abre a ficha atual; no navegador, Voltar direto do produto retorna ao mesmo resultado, foco e deslocamento. O fluxo produto dentro de um cardápio continua aninhado. Quero Provar não muda de fonte nem destino.
- **Estados:** início, resultados, nenhum item e cidade sem catálogo são distintos. A busca local não tem latência de rede, portanto não apresenta carregamento falso nem confunde falta de resultados com falha. O carregamento/erro da fonte remota continua demonstrável somente na rota de bancada do Motion Lab e não indica homologação da busca produtiva. Não foi adicionado histórico à busca.
- **Movimento:** seleção muda imediatamente. Web usa o token curto de toque para cor/superfície, sem animar a lista; reduzido desliga a transição. Expo usa superfície selecionada e feedback de pressão sem aguardar animação.

## Estabilidade

Os quatro timeouts anteriores não vieram acompanhados de traces suficientes para determinar a causa. No mesmo SHA antigo, os três cenários de continuidade passaram duas vezes em cinco viewports (30/30 com dois workers, servidor já compilado). Durante build e emulação concorrentes, uma suíte Expo excedeu o timeout de 5 s em um caso já existente. Mantenha concorrência limitada localmente, trace em falhas e avaliação separada do primeiro carregamento. O reteste verde não prova ausência de instabilidade.

- **Cardápio Android:** barra do sistema usa ícones de acordo com o tema, ficha abre por baixo como painel compacto no mesmo modal e o cardápio permanece montado. As linhas dão espaço para até duas linhas de descrição, exibem preço e marcam indisponibilidade sem oferecer compra. A trilha de categorias tem área de toque e folga no fim. Voltar prioriza teclado, ficha/produto e cardápio; no prato vindo do Guia, volta direto à busca.

### Ajuste posterior: arrastar a ficha para fechar

Em emulador Android, Voltar, X e toque fora funcionaram, mas arrastar da alça não fechava no primeiro APK. A alça agora usa o mesmo motor de gestos nativos já presente no app, com raiz de gestos dentro da janela do modal. O gesto longo fecha a ficha e preserva o cardápio; gesto curto ou cancelado mantém o painel. Em movimento reduzido, a ação continua disponível sem animar o painel. Não foi adicionada dependência.
