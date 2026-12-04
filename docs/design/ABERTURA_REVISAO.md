# C8.03 — Abertura animada do KÔMA Local

**Estado: EM REVISÃO VISUAL.** Relacionado a C8 e C12.02. Candidata visual: **B-4, A comanda ganha vida**. Não ativar por padrão antes da aprovação do fundador. Nenhuma mudança no carrossel, categorias, busca, navegação ou dados comerciais.

## Direção e alternativas

Da referência Baby Resume: recorte próximo da câmera, personagem encostado na borda e espaço neutro para a ação. Não foram reaproveitados personagem, cores, tipografia, estrelas, texto ou barra de progresso da referência. A versão vetorial rejeitada foi preservada no histórico, não usada como fonte.

- **A — Komandinha revela a marca:** close recortado, recuo e aceno abrem espaço para uma assinatura lateral. Bom enquadramento, mas o aceno não causa a revelação com clareza; ainda lê como recuo seguido de marca.
- **B — A comanda ganha vida:** olhar, recuo curvo, contato com acionador, papel impresso e saída com borda serrilhada. É a única alternativa em que a marca nasce da ação central e a própria comanda conduz à Home.
- **C — Portal gastronômico:** o mascote salta até uma porta geométrica, que se abre antes da transição. Tem uma boa passagem, mas o arco comunica entrada genérica, não comanda ou operação própria do KÔMA.

## Rondas de revisão

| Render | Problema observado nos quadros | Correção feita e conferida |
|---|---|---|
| A-0 / B-0 / C-0 | A tem gestual passivo; C não tem close protagonista; B tem estrutura de cartão, close contido e ação pouco explícita. | Seleção de B; ampliar e deslocar o close para fora do quadro, trocar linha reta por trajetória curva. |
| B-1 | Enquadramento melhor; placa menta ainda enquadrava o papel. Mão e ativação não se relacionavam. | Reduzir a placa a fenda e apoio parcial. Acionador, descida do papel e máscara de impressão independentes. |
| B-2 | Impressão legível em etapas, mas serrilhado cobria apenas metade da folha e a assinatura não tinha uma pausa clara. | Estender a serrilha a toda a largura; manter a marca estável; reduzir o contraste do filete; renderizar os dois temas. |
| B-3 | Revisão independente encontrou o acionador acima da mão e um resto da cena no topo do último quadro escuro. | Alinhar acionador à mão em y≈503 e concluir a máscara em 1.850 ms. |
| B-4 | Validação separada dos dois temas. Espaço acima intencional para o close; não adicionar adorno para preencher. | Último quadro coincide pixel a pixel com a Home-base em ambos os temas na composição de bancada. Na prévia integrada, a máscara revela a Home viva, não uma imagem. |

Para verificar cadência, extrair início, recuo, contato, impressão, retenção, transição e último quadro. Saídas renderizadas foram decodificadas integralmente. A inspeção visual incluiu quadros completos nos dois temas e revisão independente do gesto, contorno e último quadro.

## Autoavaliação (0–10)

Desempenho = avaliação em bancada, não certificação em aparelho. São notas de revisão, não aprovação do fundador.

| Critério | A-0 | B-0 | C-0 | B-1 | B-2 | B-3 | B-4 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fidelidade aos sprites | 10 | 10 | 10 | 10 | 10 | 10 | 10 |
| Originalidade | 7 | 8 | 8 | 8 | 8,5 | 8,5 | 9 |
| Direção artística | 7 | 7 | 7 | 7,5 | 8 | 8,5 | 8,5 |
| Composição geométrica | 7 | 7 | 8 | 7 | 8 | 8,5 | 8,5 |
| Movimento | 7 | 7 | 7,5 | 8 | 8 | 8,5 | 8,5 |
| Expressividade | 8 | 7,5 | 7 | 8 | 8 | 8 | 8,5 |
| Integração da marca | 7,5 | 7,5 | 7 | 8 | 8,5 | 9 | 9 |
| Passagem para Home | 7 | 7 | 7,5 | 7 | 7,5 | 7,5 | 9 |
| Desempenho em bancada | 8 | 8 | 8 | 8 | 8 | 8 | 8 |
| Ausência de aparência genérica | 7 | 8 | 7,5 | 8 | 8,5 | 9 | 9 |

## Ativos oficiais e critérios de integração

- **Komandinha-Assets-Corrigidos.zip**, revisão canônica `2026-11-29-clean`. Os 73 PNGs de 108 × 112 do ZIP e os 73 do Studio local coincidem com o manifesto da skill sem divergências. As 12 poses estáticas foram identificadas e não foram mapeadas como ciclos.
- O pacote de revisão de 01/12 foi conferido: só altera aceno e revisão na ficha do Dot. B-4 usa os estados oficiais que não mudaram: `look1` (3), `jump` (5), `work` (6) e `idle` (1), cópias exatas com hashes em [abertura-sprites.json](abertura-sprites.json). Variantes de densidade Expo são expansões por vizinho mais próximo, verificadas por redução pixel a pixel ao original; não há novo desenho, rotação do bitmap ou alteração do alfa. O aparelho físico ainda precisa validar a nitidez do compositor nativo.
- Logotipo do próprio KÔMA Local já versionado: wordmark para fundo claro no ticket, SVG Web e PNG Expo, proporção mantida. A marca escura do projeto foi verificada para os conceitos alternativos.
- Prévia Web: `/app?abertura=preview` sem outros parâmetros. Prévia Expo: `/abertura`, redireciona ao modo isolado; Home real sob um modal transparente. Fluxo comum, parâmetros de restaurante/QR, navegação e retorno do segundo plano não iniciam a abertura.
- Duração nominal 1.900 ms, botão de pular, Escape/Tab na Web e botão Voltar no Expo, redução de movimento, sem progresso inventado. Web libera a Home por falha/atraso de asset na prévia; o fluxo comum não requisita sprites.
- Web carrega a prévia sob demanda e atualiza só a camada animada; Expo usa um relógio Reanimated, propriedades SVG no runtime de UI e só troca o PNG no avanço efetivo de sprite. Sem novas dependências no app.

## Evidência e limitações

O Remotion Studio CLI retornou `uv_interface_addresses` neste executor. As três composições de Studio foram mantidas; a revisão/renderização por quadros foi feita com Remotion Player no navegador, exportação H.264 com FFmpeg e verificação integral de decodificação. Mais tarde, a candidata foi gravada na prévia integrada consumindo a Home real, em claro e escuro.

O parecer da revisão independente foi “candidata para revisão do fundador”; confirmou o acionamento e que o último quadro B-4 coincide exatamente com a Home-base nos dois temas. A escala dos PNGs foi confirmada no navegador. Teste físico de fluidez, acessibilidade e nitidez em Android/iOS fica pendente, assim como a aprovação visual. Sem merge, deploy ou ativação por padrão.

Bancada final: 113 testes Chromium (quatro focais de abertura: passagem, pular, entrada normal/redução de movimento, isolamento de parâmetro e erro de asset), 10 comparações visuais da Home sem alteração, 21 testes Jest/Expo, TypeScript e exportação dos bundles Android/iOS. No Chromium emulado 360 × 800 sem gravação simultânea, 114 amostras de `requestAnimationFrame` durante 1.883 ms; mediana e p95 de 16,7 ms, nenhum intervalo superior a 32 ms. Isso mede cadência de callback, não apresentação física de quadros. A navegação Web padrão fez 0 requisições em `/brand/abertura/`. A prévia usa 42.712 bytes de PNGs canônicos; variantes de densidade somam 70.519 bytes.
