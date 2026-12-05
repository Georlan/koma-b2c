# KÔMI · aiqfome 06: campanhas na Home

Base: PR #10, fechamento 05.1 em `22b2c89`. Dados e promoções demonstrativos. Sem mudança de contrato, painel administrativo de campanhas, KÔMA PDV, Rappi ou produção.

## O que a referência comprova

A captura **09 — banner com próxima peça parcial** (1080 × 371) tem peça central de aproximadamente 990 px, intervalo de 23 px e 22 px da próxima visíveis no arquivo. Isso não mede dp do app. O vídeo 02 mostra a troca lateral em aproximadamente 200–250 ms, uma peça em repouso por cerca de cinco segundos e gestos nas duas direções. A gravação não prova ciclo totalmente automático, animação interna por camada ou FPS nativo. Em coleta separada no Samsung A17, o iFood mostrou campanha larga na Home, indicador discreto e continuidade de altura. Não houve importação de cores, promoções ou ativos de referência.

## Alternativas no Motion Lab

`/dev/motion` compara a peça atual de largura integral com uma faixa de antevisão de 20 px e separação de 8 px. A prévia é apenas uma indicação visual do próximo destaque, sem CTA duplicado nem novo item para leitor de tela. Os dois estudos usam o mesmo componente, títulos, CTAs e gestos. Foram observadas 24 combinações (320/360/390/430, claro/escuro e três campanhas). Em 320 px, a área do anúncio cai de 292 para aproximadamente 264 px e «Explorar restaurantes» passa de uma linha para duas. Escolha: **largura integral**, preservando texto, imagem e primeiro restaurante; a alternativa B fica apenas na bancada. A rota retornou 404 sem habilitação local da bancada.

## Direção autoral

O lettering inspirou recortes angulares, não uma diagonal repetida em todos os cards. A identidade visual e os três WebPs existentes foram preservados.

| Peça | Composição | Movimento e leitura |
| --- | --- | --- |
| Brasa (exemplo) | Laranja e produto à direita; moldura recortada em polígono, sem barra sobre o alimento. | Primeiro estudo isolado. Fundo, moldura, novo recorte e produto pousam em beats separados. Título e CTA já legíveis; a última transformação assenta antes de 1,04 s. |
| Guia local | Foto à esquerda, como uma página de álbum; manchete e CTA à direita. | A moldura abre para receber o prato. Há um segundo ajuste discreto da fotografia e marcas, sem mover título, CTA ou lista. |
| Clube KÔMI | Cópia centralizada na coluna esquerda, fundo escuro, carteirinha e selo à direita. | Cartão e selo entram em cadências diferentes, depois param. O Clube não reaparece no carrossel quando a faixa complementar já está visível. |

O motor mantém recorte de cidade/categoria e, quando há dado, janela de vigência (inclui janela que cruza meia-noite). CTA do Guia e do Clube continuam destinos existentes; sem iniciar compra ou prometer benefício. Movimento reduzido mantém composições estáticas navegáveis. Autoplay público de quatro segundos, progresso, pausa no toque, cancelamento, retomada, foco e visibilidade seguem os mecanismos existentes. Sem autoplay em movimento reduzido. Esta rodada não alterou o limiar de gestos do Android.

## Arquivos-fonte e validação

- Geometria e composição editáveis em `packages/domain/prototype-home-editorial-geometry.ts`; poses e curvas em `packages/domain/prototype-home-campaign-motion.ts`. Renderizadores existentes: WAAPI/SVG na Web, Reanimated/SVG no Expo.
- KÔMA Motion Studio orientou a decupagem e o QA dos quadros; Frontend Design, a hierarquia dos três layouts; Expo Animation, a preservação do gesto nativo e das trajetórias compositoras. As skills do Remotion foram revisadas; o Lab e as timelines já compartilhadas resolveram o estudo sem um segundo motor nem novos pacotes na aplicação. Os MP4s são evidência, não dependências de runtime.
- Build de produção Web, 67 casos focados aprovados (incluindo 10 snapshots em cinco tamanhos); 23 casos ignorados por escopo do viewport ou chave QA explícita. Expo: TypeScript e 103 testes (24 suítes); as quatro larguras no Expo foram verificadas no contrato de geometria de Jest, não em tela física.
- Em 390 × 844, o banner ficou em 145,83 px de altura e a primeira linha começa em y=489,83 px antes/depois e ao trocar de criativo. Nas quatro larguras Web e nos dois temas, a troca manteve posição e largura da página. Primeiro carregamento JS reportado pelo build: 164 → 165 kB arredondados; rota interna do laboratório: 120 → 126 kB. Nenhum novo WebP, dependência ou vídeo no app.
- APK, Maestro, iOS e medição de FPS em aparelho real não verificados: o gate USB aguardava aparelho autorizado. Vídeo Web a 25 fps não mede fluidez nativa. Sem merge, deploy ou homologação comercial.

**Amostra local de resposta visual:** em oito cenários Chromium por versão (quatro larguras, dois temas, 800 ms por cenário), a primeira animação detectada após clique programático ficou entre 3,3 e 10,3 ms antes e 3,5 e 7,5 ms depois. A maior lacuna entre callbacks observados foi 17,2 e 17,4 ms, respectivamente, sem lacunas acima de 25 ms na amostra. Isso não mede toque físico, frames efetivamente apresentados, bateria ou FPS em Android.
