# Início Renaissance · cartazes de campanha

O carrossel é um espaço reservado a marketing, promoções aprovadas e avisos sazonais. Não muda com busca, categoria, favoritos ou filtros de restaurantes. O catálogo permanece separado. Sem artes novas aprovadas, a prévia usa as duas peças editoriais históricas, sem preço, cupom ou oferta fabricada.

## Exportação e integração

- 1080 × 380 px (108:38, aproximadamente 2,85:1). Preserve 36 px nas laterais e 24 px em cima/baixo; revise o texto na escala real de um telefone de 320 px.
- Prefira WebP, ou JPEG de qualidade 80%. Use PNG quando a arte precisar de transparência; não use PNG indiscriminadamente para fotos retangulares.
- Na prévia, coloque o arquivo aprovado em `apps/web/public/images`, com nome em minúsculas, e inclua a referência estática no `fullArtSources` do Expo.
- Acrescente apenas `{ image, alt, link }` a `RENAISSANCE_HOME_BANNER_ART` em `packages/domain/renaissance-home-campaigns.ts`. `image` aponta ao ativo local e `alt` descreve a mensagem e o propósito do clique. O app não sobrepõe texto nem preço na arte pronta.
- Destinos disponíveis: `#guide`, `#club` e `#store/<id>` de parceiro na cidade selecionada. Não adicione URL externa, query, pixels de rastreamento ou texto publicitário sem aprovação. A configuração é local; não conecta ou altera o painel de campanhas em produção.
- A lista usa no máximo quatro artes válidas, elimina duplicatas pelo arquivo e retorna aos editoriais se nenhuma arte configurada puder ser exibida.

## Interação

O cartaz central usa aproximadamente 86% da largura e mostra as bordas de ambos os vizinhos. Rotação e gesto horizontal fazem loop. A pílula central indica a posição; o contador leva ao próximo. No teclado Web, as setas trocam a peça sem navegar. A rotação espera enquanto a pessoa interage e para fora da área visível, em aba inativa ou com movimento reduzido. Não há botão de vídeo, reprodução ou pausa na Home.
