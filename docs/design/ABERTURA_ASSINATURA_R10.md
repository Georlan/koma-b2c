# Assinatura animada KÔMA Local · R10 (C8.04 / C12.02)

**Histórico:** estudo vetorial encerrado pela decisão do fundador de usar o [Komandinha pixelado na abertura R11](ABERTURA_PIXEL_R11.md). O encaixe da Home foi reaproveitado. Nenhuma versão habilitada por padrão. Home, banners e sprites originais preservados. Sem merge, deploy ou alterações na produção. A prévia explícita continua `/app?abertura=mobile-v2` (Web) ou `komalocal:///?abertura=mobile-v2` (Expo). A B-4 original fica em `?abertura=preview`.

## Referência e desenho

A nova referência enviada pelo fundador foi usada especificamente para o close: comanda creme, traço verde arredondado, dobra menta grande, expressão com um olho em arco e o outro arredondado, sorriso e bochechas coral. A silhueta completa recupera as duas linhas menta, as mãos independentes e a borda recortada do mascote. O [SVG mestre](komandinha-mobile-signature.svg) é autoral, organizado por partes. Não altera a pixel art.

## Revisões no Remotion

Composições isoladas, 84 quadros a 30 fps. Revisão visual por quadros, incluindo close, reação, gesto, revelação da marca e saída. A composição isolada serve para avaliar a arte; o encaixe na interface foi revisado na gravação do navegador, não sobre screenshot.

| Estudo | Crítica e refinamento |
|---|---|
| Base | Sem os sinais da nova referência e com a silhueta muito inteira no close. Não usava o enquadramento expressivo solicitado. |
| 1 | A câmera recorta a silhueta; acrescenta o rubor e o olho em arco. O mascote completo ainda ficava pequeno demais depois do recuo. |
| 2 | Mantém o mascote no eixo central e amplia a pose completa. O vão entre mascote e papel ainda enfraquecia a ação. |
| 3 | Aproxima a comanda, aumenta a marca e sincroniza a mão no vinco com a entrada do papel. Na saída, o mascote translúcido competia com a assinatura. |
| 4, R10 | Mascote e marca ficam maiores no quadro de leitura. O personagem desce por trás do papel em vez de desaparecer translúcido por cima dele. A abertura termina no cabeçalho, com toda a interface revelada em conjunto. |

No filme, a piscada abre a reação, o recuo tem antecipação e curva, os braços são independentes, e a mão direciona o olho antes da abertura do papel. Não há partículas, ondas aleatórias, som, GIF ou MP4 no runtime.

## Passagem para a Home

| Etapa | Prova |
|---|---|
| Preparação | Home montada por trás, incluindo busca, lista e imagem editorial local. Nenhum progresso simulado nem bloqueio até terminar uma requisição. |
| Handoff | Aos 2.200 ms sai o botão; a partir de 2.320 ms o fundo inteiro abre em conjunto, sem máscara atravessando cartões ou recortando a barra. O logo converge para o cabeçalho real. |
| Liberação | Em 2,8 s, overlay e restrições de interação são removidos. O nó da busca é o mesmo antes e depois. Pular sai imediatamente; Escape/redução de movimento continuam. QR/deep links e a navegação comum não passam pela prévia. |

O Playwright observou, no primeiro quadro da revelação, os elementos da Home e o bitmap da foto editorial disponíveis em bancada. Isso valida o cenário local, não promete que imagens externas sempre terminem antes do timer. A animação não aumenta o prazo para esperar recursos atrasados. Reabertura explícita usa versão de 420 ms (mesmo perfil Web; mesmo processo nativo).

## Validação

- Gravação real Web mobile 360×800 em claro e escuro. Matriz Chromium 320, 360, 390 e 430 px CSS e desktop: SVG autoral, primeira revelação com Home montada, ausência do botão na revelação, pulo, repetição, rota normal, QR e redução de movimento. Dez regressões visuais da Home reaproveitam os mesmos baselines.
- Expo/Reanimated: geometria compartilhada, renderização por SVG, 320–430 dp em testes, mesmas rotas e ativos originais. Exportações Android/iOS em bancada; nenhuma afirmação sobre execução, fluidez ou aprovação em aparelho físico.
- Resultado: 133 E2E (20 casos da prévia), 10 comparações visuais, TypeScript Expo e 36 Jest. No Chromium 360×800, 169 callbacks em 2.800 ms nos dois temas, p95 16,7 ms, nenhum acima de 32 ms; não é medição de FPS físico. Bundles Hermes acrescentaram cerca de 6 kB por plataforma frente à R6, com os mesmos 70 ativos.
