# KÔMI · Abertura contínua V2

**Estado:** experimental de QA, não ativada no app normal. A V1 está preservada para comparação, não como candidata visual.

## O que mudou

O GIF de seis poses ditava o movimento na V1. A V2 não usa GIF ou sequência de raster por tempo. A fonte é o lettering oficial transparente do cabeçalho. Separamos os pixels da marca em fumaça, rosto, lado esquerdo, lado direito e acentos, sem redesenhar, reamostrar ou retocar a forma. Um ponto de luz feito para a entrada se apaga antes de a marca fechar. As seis texturas somam 23.350 bytes. A recomposição no repouso é igual, pixel a pixel no fundo aprovado, ao lettering já versionado.

A fonte editável `packages/domain/entry-v2.ts` controla as curvas independentes de posição, escala, rotação e opacidade. Não troca imagem a cada quadro. O fundo tem uma iluminação breve; nenhum efeito entra em loop. A entrada dura 2,00 s:

| Fase | Janela | Intenção |
| --- | --- | --- |
| Centelha e fumaça | 30–695 ms | O ponto acende, sobe e passa o movimento à fumaça. |
| Rosto e letras | 325–1.120 ms | O rosto sobe e assenta; o lettering fecha de dois lados com tempos próprios. |
| Marca estável | 1.120–1.280 ms | Pequena pausa antes de iniciar a transição. |
| Encaixe | 1.280–2.000 ms | O lettering se reduz rumo ao cabeçalho medido na Home real; o fundo dá lugar à interface já montada. |

Não é uma imitação da captura da Home. O aplicativo mede o alvo real da marca. As versões clara e escura reutilizam o lettering temático que já existe no cabeçalho. Visitante, QR, outras rotas, sessões e contratos continuam no fluxo anterior.

## Laboratório e fonte

- `scripts/motion/extract-entry-v2.py`: reconstrói as texturas a partir do lettering aprovado e verifica composição sem perdas.
- `scripts/motion/entry-v2-remotion.tsx`: composição `KomiEntryV2Refresh`, 390 × 844, 120 quadros a 60 fps. Destino aproximado apenas no estudo isolado; a medida do cabeçalho real é responsabilidade dos adaptadores Web e Expo.
- Web: habilitação separada via `NEXT_PUBLIC_KOMI_ENTRY_V2_QA=1` e `/app?abertura=v2`. Entry Lab segue fora da navegação pública.
- Expo: habilitação via `EXPO_PUBLIC_KOMI_ENTRY_V2_QA=1` e `komalocal:///?abertura=v2`. Entrada normal não passa pela capa. Os prazos de carregamento da prévia são limitados e movimento reduzido é respeitado.
- `node --test tests/entry-v2.test.mjs`: continuidade por camada, transição monotônica, repouso da marca e guarda de destino.

**Sobre 60 fps:** a exportação isolada de 2,00 s contém 120 quadros, dos quais 118 são distintos após a decodificação. Isso demonstra que o arquivo não multiplica seis poses. A taxa real no navegador ou no Android depende do aparelho e precisa ser observada à parte.

## Evidências da revisão

- Chromium no build de QA, 390 × 844, dois temas: seis trilhas independentes, encaixe com desvio máximo de 1 px CSS no alvo da marca e a mesma instância da Home antes e depois. Também foram exercitados saída por Esc, movimento reduzido, imagem indisponível, bootstrap atrasado, laboratório e destino que não devia pedir os ativos.
- Dois vídeos Web foram amostrados em 60 posições por segundo nas trilhas da interface real, com a chegada de fato montada, e exportados a 60 fps. A fluidez em execução é checada separadamente; essa amostragem determinística não é medição em aparelho.
- TypeScript Web e Expo, 142 testes de componentes Expo em 32 suítes e testes de cronograma/isolamento aprovados localmente. Não é homologação física ou comercial.
- Cadência em execução: oito amostras Chromium local aquecido, larguras 320/360/390/430, dois temas, sem gravador. p95 de intervalo de `requestAnimationFrame` entre 16,7 e 16,8 ms; 118–121 callbacks por janela de aproximadamente 2 s; 0–1 intervalos acima de 25 ms por caso. Pré-carregamento → abertura → Home, sem exceções JS. A chegada ocorreu entre 2,117 s e 2,295 s desde a navegação. A amostra não é medida de GPU nem garantia de desempenho físico.
