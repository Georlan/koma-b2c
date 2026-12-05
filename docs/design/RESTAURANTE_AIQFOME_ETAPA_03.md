# KÔMI | aiqfome · Etapa 03: transições e continuidade

Base: PR #8 em `609ac93`, sobre a jornada do PR #7; PR #9 em `221cc0c`, sobre #8. Os sete checks do [PR #9](https://github.com/Georlan/koma-b2c/actions/runs/47526813316) passaram; Maestro sob demanda não rodou. A revisão desta etapa é empilhada sobre o PR #9 e não altera identidade, preços, Checkout, Clube, PDV ou dados reais.

## Referência observada

- Clipe 05 (benchmark 03, abertura): o toque aparece em torno de 1,0 s e a tela entra pela direita. Entre 1,75–2,50 s aparecem blocos de espera; o texto e as categorias estão visíveis em 2,75 s, antes das primeiras fotos (3,25–3,50 s). Isso demonstra carregamento progressivo nessa captura, não que a geometria de todos os blocos tenha sido preservada.
- Clipe 06 (benchmark 04, retorno): entre 1,0–1,50 s o cardápio sai para a direita e revela a lista anterior; as duas lojas e os filtros visíveis permanecem no recorte. O banner é outro. O material não prova posição em lista longa, foco, retenção após processo encerrado ou comportamento em outra rede.

Referências técnicas: [Apple: Loading](https://developer.apple.com/design/human-interface-guidelines/loading), [Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion), [Expo Router Stack](https://docs.expo.dev/router/advanced/stack/), [Reanimated: Shared Element](https://docs.swmansion.com/react-native-reanimated/docs/shared-element-transitions/overview/), [limitações](https://docs.swmansion.com/react-native-reanimated/docs/shared-element-transitions/limitations/) e [performance](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/).

## Escolha e implementação

- **A, adotada:** superfície entra de lado (Web 14 px / 200 ms; Android 18 dp / 205 ms). Só muda transformação e opacidade; toque tem resposta imediata. O modal nativo existente foi preservado; não há troca do router nem dependência nova.
- **B, laboratório:** o avatar reaparece com pequeno deslocamento e escala enquanto a superfície permanece estática. O visual é semelhante ao de um elemento compartilhado, mas não existe transferência de uma view entre telas. Shared Element do Reanimated exigiria atualizar a stack e adaptar a navegação; no projeto, Reanimated 4.1 é anterior à faixa documentada.
- **Carregamento:** esqueleto estático e reutilizável alinhado a identidade, avatar/foto, metadados, ações, busca, categorias e linhas. O Lab faz uma requisição real a uma rota de desenvolvimento que contém apenas fixture. A espera foi induzida interceptando essa requisição no teste, nunca no app. Erro tem tentar novamente; catálogo vazio e loja fechada não são espera. No fluxo normal, o catálogo sintético já está em memória: não exibir skeleton, não autorizar compra com um cache de demonstração.
- **Continuidade:** Web ganhou níveis de histórico de ficha e prato. Back do browser, Escape, botão e gesto da alça fecham o nível correspondente; o foco volta ao acionador e a restauração da Home usa a loja como âncora. Android preserva o mesmo ScrollView do cardápio atrás da subtela, com busca e categoria intactas; Voltar fecha teclado, depois subtela, depois cardápio. Estado de cidade/filtro/Quero Provar não é reconstruído durante essa ida e volta.
- **Aviso:** compilação do Lab apontava `align-items: end` no comparador do Clube. Ajustado para `flex-end`, sem mudança visual da Home. Não confundir aviso de desenvolvimento com falha do runtime.

## Evidência e limite

- Antes, Back do navegador a partir da ficha retirava tanto a ficha quanto o cardápio; falhou em claro/escuro a 390 px. A regressão nova exige um nível por vez e testa que busca, categoria, foco e âncora são preservados.
- Captura a 390 × 844, Chromium local: mesmo alinhamento da loja na volta (0 px de diferença); uma amostra de resposta ao toque e frequência de quadros foi coletada no navegador local, não em aparelho físico. Na simulação de 1,6 s, esqueleto e conteúdo de três itens tiveram 449 px. Não extrapolar para uma rede real, 60 FPS nativos ou aparelhos modestos.
- Os cenários longo/sem rede são do Lab; não há integração de catálogo comercial nesta etapa. A verificação Android física fica separada.
