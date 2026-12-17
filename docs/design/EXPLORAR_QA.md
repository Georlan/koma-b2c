# Explorar • Cadernos de sabores

Revisão web de QA a partir de `2492f01`. Inicie em `/app/renaissance#explore` com a experiência de demonstração habilitada. Restaurantes, coordenadas e vídeos são sintéticos. O perfil, as coleções, os bloqueios e as denúncias ficam no dispositivo. A ordem dos vídeos considera a cidade escolhida.

## Como experimentar

- **Para você** • Deslize para cima ou toque no contador para avançar. No fim, o contador volta ao primeiro vídeo. No computador, há setas no teclado e controles laterais. Toque no vídeo para pausar. O título abre o prato, a autoria abre o perfil e o nome da casa abre o cardápio. Som e legendas ficam juntos sobre o vídeo.
- **Quero Provar** • O marcador salva o restaurante. O aviso oferece acesso à lista. A busca, o mapa e o Guia leem a mesma seleção.
- **Coleções** • No menu do vídeo, escolha “Adicionar à coleção”. O primeiro roteiro já traz a casa marcada. Uma casa já incluída aparece desativada. As capas numeradas abrem seleções editoriais. O sinal de mais junto a “Minhas listas” cria uma lista privada. Ao editar, use as setas para ordenar as paradas.
- **Mapa** • O seletor reúne a cidade, Quero Provar, visitas do Diário, listas pessoais e cadernos editoriais. Use os pontos, as setas laterais do teclado ou a lista “Ordem das paradas”. As distâncias são aproximações em linha reta. A paisagem é decorativa. O mapa dispensa GPS, serviços de cartografia e navegação de trânsito.

## Decisões e referências

A comparação partiu das capturas e dos scripts da rodada web pública anterior. O estudo incluía duas disposições para o marcador, ao lado do prato e sobre o vídeo. A segunda liberou a linha inferior para o nome do restaurante. O [estudo do produto](APP_BENCHMARK.md) registra outras jornadas. A tabela separa as interações verificáveis nos registros da leitura de documentação. A avaliação aqui se limita à Web sem conta.

| Referência | Evidência | Decisão |
| --- | --- | --- |
| [TikTok Explorar](https://www.tiktok.com/explore) | A captura mostra uma grade parcial. A [documentação do Para você](https://support.tiktok.com/pt_BR/using-tiktok/exploring-videos/how-tiktok-recommends-content) descreve sinais de recomendação. | Um vídeo por vez, avanço vertical e contexto explícito de cidade. Sem inferir gostos pelo tempo assistido. |
| [Instagram Reels](https://www.instagram.com/reels/) | A visualização pública mostra autoria sobre a mídia e uma faixa lateral de ações. A interação autenticada ficou fora do teste. | Concentrar a atenção na comida. Reunir seguir, bloquear, denunciar, registrar e adicionar à coleção no menu. |
| [Pinterest](https://www.pinterest.com/ideas/food-and-drink/918530398158/) | A tela pediu login. O [guia de pastas](https://help.pinterest.com/pt-br/article/create-a-board) documenta criar uma pasta ao salvar. | Criar ou completar o roteiro sem sair do vídeo. A lista de intenção permanece independente. |
| [Google Maps em Limoeiro](https://www.google.com/maps/place/Limoeiro+do+Norte,+CE/) | O acionamento de Rotas abriu origem e destino. O [guia de listas](https://support.google.com/maps/answer/7280933?hl=pt-BR) cobre a organização de lugares. | Mostrar sequência, seleção e cidade. Distinguir o desenho local de uma rota viária. |
| [Spotify](https://open.spotify.com/) | O player público apresentou a biblioteca, o convite para a primeira playlist e a barreira de conta ao criar. | Separar a estante editorial das listas pessoais, com uma única ação de criação junto ao título. |

As gravuras de panela, chapa, copo, mandacaru e serra foram desenhadas para esta versão em [ExploreArt.tsx](../../apps/web/src/app/app/renaissance/ExploreArt.tsx). As duas matrizes de capa também identificam as autorias no feed. Os nomes dos lugares continuam em texto. Os tons de milho, vinho, verde e creme vêm dos tokens compartilhados. A diagramação usa a Fraunces já disponível no projeto.

## Verificação

Com o servidor web de QA já em execução, rode a [suíte de Explorar](../../apps/web/tests/e2e/renaissance-explore.spec.ts) em `apps/web`.

```sh
KOMI_RENAISSANCE_QA=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3263 \
  ../../node_modules/.bin/playwright test renaissance-explore --workers=3
```

- Passaram os 40 casos no Playwright, com oito jornadas repetidas em 320, 360, 390, 430 e 1366 px. Os testes cobrem teclado, persistência, navegação de retorno, bloqueio, criação e ordem das coleções, avanço por toque, falha e espera de mídia, economia de dados e mudança para movimento reduzido. O TypeScript da Web passou sem emissão.
- A captura contínua em Chromium a 390 × 844 percorreu três vídeos, voltou ao segundo, salvou a casa, filtrou o Guia, mudou o ponto e criou uma rota. Os três instantes medidos tinham um único elemento de vídeo, com deslocamentos de 0, 768 e 1536 px. Um arrasto curto e lento em uma tentativa anterior voltou à mesma página. A gravação usou gestos longos e conferiu a origem do vídeo a cada mudança. Em seguida, o contador recebeu uma ação de toque para oferecer outra forma de avanço.
- Inspeção em 320, 390, 430, 768 e 1366 px, com seis telas por largura, sem rolagem horizontal ou botões visíveis menores que 44 × 44 px. A medição refere-se à caixa do botão. A rolagem vertical continua disponível nas páginas longas.
- O axe em Chromium não apontou violações nas regras WCAG 2.0 e 2.1 A/AA executadas nas seis telas a 390 px em tema claro e 430 px em escuro. Em 320 px escuro também foram verificados busca, filtros, lista vazia, cidades sem cobertura, mapa de Russas, criação de coleção e opções de denúncia. A última revisão do contador foi conferida no feed com axe em todas as seis larguras. A avaliação automática é parcial.
- A validação de mídia mede o navegador local. Continuam pendentes a avaliação com leitor de tela em aparelho, gestos físicos, áreas seguras e consumo em rede móvel real. Não houve teste nativo ou publicação nesta etapa.
