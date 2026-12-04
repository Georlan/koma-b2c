# KÔMA Local · abertura mobile V2 (C8.04 / C12.02)

**Histórico: R5 vetorial rejeitada na revisão do fundador.** O runtime da prévia passou a usar os sprites originais na [R6 pixel](ABERTURA_PIXEL_R6.md). A B-4 (C8.03) permanece intacta. Nenhuma versão foi ativada por padrão ou publicada.

## Direção artística

A gravação anexada da B-4 foi a referência: close do lado da tela, recuo, gesto, comanda e assinatura da marca. A V2 preserva esses pontos narrativos, mas elimina a moldura de impressora e o degrau abrupto na saída. A reação agora acontece com os olhos e o papel responde ao gesto. A dobra menta do mascote reaparece ampliada como o canto da superfície da marca. A forma plana usa o mesmo corte, não ondas, brilhos ou partículas.

[Modelo SVG editável](komandinha-mobile-v2.svg): corpo, vinco, olhos, boca, braços, mãos e linhas são partes independentes. O vetor é uma variante exclusiva do KÔMA Local, não um asset substituto para o Komandinha em pixel art. A marca é a versão light/dark já usada na própria Home.

| Tempo aproximado | Cena |
|---|---|
| 0,00–0,46 s | Close assimétrico, leve inclinação e piscada. |
| 0,46–1,23 s | Recuo por curva, pequena antecipação, gesto em torno do ombro e assentamento. |
| 1,16–1,90 s | A dobra cresce e abre; máscara revela a marca com tempo de leitura. |
| 1,90–2,80 s | Mascote sai completamente, marca percorre o caminho até o cabeçalho e a borda dobrada revela a Home funcional de cima para baixo. |

## Refinamentos renderizados e revisados

| Versão | Defeito observado e decisão |
|---|---|
| R1 | O close tangenciava a dobra em tela estreita. A superfície da marca era um simples retângulo arredondado. |
| R2 | Close deslocado, papel recebeu o recorte assimétrico do mascote. Na revisão, a borda de revelação competia com a leitura do conjunto. |
| R3 | A curva da borda ficou menor e a marca passou a poder ser lida nas duas paletas. A revelação de baixo para cima ainda deixava busca e cabeçalho por último, longe do percurso da marca. |
| R4 | A faixa virou uma dobra que abre, o mascaramento inverteu a direção, e a marca passou a se encaixar no cabeçalho. Na gravação integrada, a mão ainda ficava à vista na borda esquerda depois da saída. |
| R5 | Ajuste da trajetória dá margem para a silhueta inteira sair, inclusive a mão. Repetição curta observada diretamente em teste após ajustar o redimensionamento e retirar a dependência de polling para uma cena de 420 ms. Nova captura dos dois temas. |

As composições foram renderizadas com Remotion Player (30 fps, 84 quadros, quadro determinístico) e codificadas/decodificadas com FFmpeg. Revisão com folhas de contato nos pontos de ação, do início até a saída. A prova integrada é uma gravação do app web da branch, com Home montada em Chromium mobile emulado, não uma imagem usada como fundo do componente.

## Integração e checagens

- Web: `/app?abertura=mobile-v2`, apenas esse parâmetro e sem fragmento. A experiência longa dura 2,8 s; nova abertura explícita no mesmo perfil usa 420 ms. Não ocupa a navegação normal, links contextuais ou QR. A Home não é desmontada; o campo de busca é o mesmo nó antes/depois e recupera a interação. O gesto, o relógio e o layout ficam no componente temporário. Recursos de filme não são usados no app.
- Expo: entrada explícita `komalocal:///?abertura=mobile-v2`. Reanimated mantém o relógio na UI; SVG usa o modelo e as curvas compartilhados. A camada é irmã da navegação, com skip, área segura, retorno do Android e cancelamento por background/redução de movimento. A repetição de 420 ms só responde a um novo link QA explícito dentro do mesmo processo. Como o protótipo não tem armazenamento de preferências nativo, reiniciar o app limpa essa memória de QA. Não foi adicionada dependência.
- Controle: pular a qualquer momento; saída imediata ao concluir; sem barra de progresso, sem esperar rede e sem ativação automática. Para voltar à abertura anterior na prova, usar `?abertura=preview`. Para voltar à Home sem abertura, remover o parâmetro.
- 133 testes E2E Chromium passaram, entre eles 20 cenários V2 (320, 360, 390 e 430 px CSS em emulação mobile, e desktop 1366 px). Dez regressões visuais bateram com os mesmos baselines da Home sem prévia. Build Next passou.
- Browser 360 × 800, gravação por tema: 169 amostras de callback ao longo de 2,8 s. Mediana 16,7 ms, p95 16,7 ms claro / 16,8 ms escuro, nenhuma amostra acima de 32 ms. Isso mede a cadência do callback, **não** certifica renderização física a 60 FPS. O módulo web de prévia mediu ~3,6 kB gzip e não apareceu nos carregamentos da rota normal; nenhum GIF/MP4 requisitado.
- Expo: TypeScript e 31 testes Jest aprovados. Exportações Hermes Android e iOS concluídas offline, cerca de +29 kB por bundle em bancada, sem ativos de mídia novos. Ainda não houve instalação, desempenho em aparelho ou homologação nativa. A base já resolve React 19.3.1 enquanto o renderer RN 0.81 pede 19.1.0 em certos caminhos; confirmar em release física e resolver separadamente se reproduzir, antes de qualquer habilitação geral.

Não modifica a Home sem prévia, o carrossel promocional, o PDV ou o ID 6. O merge e a habilitação permanecem fora desta etapa de revisão.
