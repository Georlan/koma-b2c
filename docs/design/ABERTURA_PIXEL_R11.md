# Assinatura KÔMA Local · R11 pixel

Decisão do fundador: **Komandinha pixelado original**. A versão vetorial permanece apenas como histórico. A R11 é a prévia atual na Web e no Expo, desativada na entrada normal. A prévia B-4 original continua disponível e o carrossel e a Home não foram editados.

## Personagem e compasso

- Nove quadros originais, direto do pacote aprovado. [SHA-256 do manifesto](abertura-pixel-r6-sprites.json) conferido 9/9. Sem redesenho, rotação, mudança de contorno, filtro, interpolação de pixels ou novos arquivos de mídia no repositório.
- Close assimétrico, piscada, recuo sem esticar o corpo, breve pausa e aceno de quatro quadros. A assinatura da marca abre sobre a comanda, o mascote se recolhe por trás dela e o logotipo chega ao local que ocupará na Home.
- Remotion Player: quatro composições renderizadas a 30 fps. Estudo 1: close mostrava praticamente o corpo todo e era menos expressivo. Estudo 2: crop corrigido, mas repouso pequeno e comanda visualmente distante. Estudo 3: mascote maior no quadro de leitura, comanda mais próxima e saída por trás do papel sem sobrepor a marca. Estudo 4: o logo termina de se encaixar antes da revelação para não passar por cima do banner. Revisão de quadros em sequência e gravação integrada nos dois temas.

## Handoff

Mantém a correção da R10: o botão sai aos 2,20 s, a Home inteira começa a aparecer aos 2,42 s e a interação está livre nos 2,80 s. Sem cortes na lista, tela falsa ou segundo splash; a busca e a foto editorial já estão montadas durante a abertura em bancada. A versão curta, pulo, Escape, movimento reduzido e proteção de QR/deep links permanecem. Ativação somente por `/app?abertura=mobile-v2` na Web ou `komalocal:///?abertura=mobile-v2` no Expo.

Testes visuais reforçam que a mascote vem de um PNG oficial e que o botão não está presente no quadro que revela a Home. A gravação é do app Web a 360 × 800; roda de testes inclui 320, 360, 390 e 430 px CSS. Expo usa o mesmo relógio e os mesmos quadros, com bundle Android/iOS e testes Jest; falta aparelho físico. Sem publicação ou ativação padrão.

Na passagem final, o Playwright compara a caixa do logo animado com a posição da marca no cabeçalho real quando a Home começa a aparecer. Confere também o bitmap do banner e o nó da busca montados, sem o botão Pular na tela. Foram aprovadas 10 regressões visuais com os baselines originais e 37 testes Expo. Em Chromium 360 × 800, p95 de 16,8 ms entre callbacks da abertura, sem intervalos acima de 32 ms no ensaio. Isso não é medição de FPS físico.
