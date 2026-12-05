# KÔMI · aiqfome · Etapa 07: símbolos e microinterações

## Observação e direção

O recorte do atalho do aiqfome (referência 10, vídeo 11) mostra personagem, mãos e cenário em planos independentes. Os elementos chegam em momentos diferentes, mas o contêiner não mexe e o cenário volta ao repouso. Aproveitamos a cadência, não o atalho, o mascote ou os ativos. As referências anteriores de iFood e Duolingo reforçam o mesmo princípio: símbolo legível em repouso e uma reação por evento, sem depender de movimento para explicar o estado.

Revisamos Dobra e Carimbo (fontes anteriores), Ô à Mesa, Vale Dobrável e Encaixe de Mesa no Lab da Etapa 03.1. Ô à Mesa prioriza o selo/raster, mas a leitura da comida fica menor em 28 px. Vale pode parecer cupom disponível. Encaixe trouxe o princípio visual de planos que se encontram. Em `/dev/motion/symbols`, comparamos Encaixe baixo (620 ms) e Servir à mesa (680 ms) a 28 px e em tamanho ampliado, claro e escuro. A segunda alternativa usa uma cloche, a borda de prato com um único recorte diagonal do vocabulário KÔMI e vapor curto conectado ao gesto. A revisão manteve a cloche intacta e refinou só a dobra para torná-la distinta em descanso.

## Integração e estados

| Símbolo | Gatilho | Estado estático e segurança |
| --- | --- | --- |
| Clube: Servir à mesa | Uma aparição visível por mudança no conjunto de benefícios para membro elegível; não é um loop. Compressão, pouso e vapor têm trilhas separadas. | Prévia, demonstração, sem cobertura, erro e não homologado permanecem sem animação. A faixa continua depois da lista. Nenhuma cobrança, desconto, oferta ou cadastro novo. |
| Quero Provar: guardar / remover | A instância acionada recebe um contador somente depois de a própria persistência retornar sucesso. Preenchimento e confirmação para guardar (260 ms); recolhimento sem celebração para remover (190 ms). | Falha não altera a lista nem anima. Hidratação ou atualização de outra representação refletem o estado sem celebrar. A lista continua única e distinta de pratos favoritos. |
| Sino | Novo ID de confirmação local de pedido **simulado**, uma vez. Corpo, badalo e onda separadamente (410 ms). | Aviso antigo, oferta em demonstração ou reabertura do recibo não repetem. Nenhum alerta, número ou backend novo. |
| Busca sem resultados | Entrada no recorte vazio, uma reação breve de examinar (530 ms), sem repetir por tecla. | Cidade sem catálogo continua com mensagem distinta, sem simular espera, com caminhos alternativos. Limpeza de filtros e de termo seguem acessíveis. |
| Atalhos | Pressionar comprime só o ícone; o clique e a navegação não esperam. | Busca, filtros, categorias reversíveis e dock mantêm o comportamento. Estado visual dos botões continua disponível sem movimento. |

A fonte vetorial e as poses editáveis estão em `packages/design-tokens/komi-symbols.ts`. SVG recebe WAAPI na Web e Reanimated no Expo. As camadas foram testadas em bancada, sem engine, imagem ou vídeo adicional no runtime. Eventos de interrupção só ficam registrados enquanto houver uma execução. Web interrompe execução quando sai da área visível ou perde visibilidade; Expo respeita foco/visibilidade fornecidos nas superfícies e segundo plano. A captura a 25 FPS não mede a fluidez do Android.

## Validação verificada

- Web Chromium em bancada: três primeiros estágios e último render, interrupção imediata e redução manual/de sistema, tema claro/escuro, 28 e 80 px. Amostra via callbacks de `requestAnimationFrame` nas sete execuções isoladas: 1 a 3 camadas registradas, primeiro movimento detectado entre 9,1 e 13,1 ms, maior intervalo de callback 16,8 ms; altura da etapa não variou. Não é medição de latência por hardware nem de FPS apresentado.
- Playwright Web no dispositivo **emulado** em 390 × 844, três fluxos: restauração + falha deliberada em guardar/remover + redução; prévia Clube estática e sem contratação; pedido em API e SQLite descartáveis, aviso do recibo simulado após uma confirmação e ausência de movimento por oferta demonstrativa. Registros sintéticos não chegaram à produção.
- Matriz do fluxo integrado no Chromium: 8 cenários em 320 × 640, 360 × 800, 390 × 844 e 430 × 932, nos dois temas. Confirmação de guardar/remover, Clube bloqueado com três camadas e sem movimento, busca vazia e recuperação, sem erros JavaScript.
- Expo: TypeScript e 115 testes Jest em 26 suítes; poses, cancelamento, um único observador de redução de movimento ativo, mudanças no ajuste durante a sessão e confirmação condicionada ao sucesso local. Nenhum teste físico/aparelho, nenhum APK novo nem Maestro: o gate USB operacional não encontrou dispositivo autorizado.
- Sem nova dependência, biblioteca de animação ou ativo multimídia de runtime. O tamanho final por plataforma, frametimes reais, TalkBack/VoiceOver e cadência numa tela física pequena não foram medidos nesta execução.

A Etapa 07 não inicia a auditoria da Etapa 08 nem o ciclo Rappi.
