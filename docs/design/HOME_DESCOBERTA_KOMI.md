# KÔMI — Etapa 05: descoberta na Home

Protótipo local com o catálogo sintético existente. Inspiração: descoberta personalizada
e listas de lugares a provar do [Beli](https://beliapp.com/), sem copiar ranking, feed ou interface.
Relaciona-se a C12.03, C12.07 e C12.13; não encerra os requisitos de backend ou homologação.

- Na Home sem filtros, a lista comercial mostra até três parceiros com cardápio.
  A descoberta usa até dois resultados de categorias diferentes, na cidade selecionada,
  excluindo as lojas já listadas. Busca, filtros e Quero Provar mantêm a lista completa.
- O algoritmo usa categorias declaradas, contexto do horário em Fortaleza e
  disponibilidade sinalizada pelo catálogo. O texto não promete abertura em tempo real
  e nenhuma avaliação entra no cálculo. Não há IA, publicidade nem nova integração.
- A Home não exige cadastro. Preferências são locais ao navegador no Web e ficam
  na sessão do protótipo Expo. A folha permite aplicar, cancelar ou apagar.
- Nenhum resultado elegível: não se mostra a seção ou sugestões artificiais.
  O acesso de personalização permanece quando existe catálogo na cidade.
- A foto regional é ilustrativa, não foto da Cantina. Restaurantes só no guia
  abrem detalhes, nunca habilitam pedido. Sem mudanças no PDV ou nos contratos.

Foto ilustrativa: [Eduardo P, Carne de sol, macaxeira e cebola](https://commons.wikimedia.org/wiki/File:Carne_de_sol,_macaxeira_e_cebola_-_Bonsucesso_Rio_de_Janeiro.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Derivado reduzido/comprimido sob a mesma licença. Não representa a loja fictícia.

## Etapa 06 — Coleções na Home

A [referência de descoberta do Airbnb](https://news.airbnb.com/airbnb-q2-2026-financial-results/) orienta a organização por contexto, sem copiar sua interface. A Etapa 06 substitui o layout de descoberta acima: zero sugestões não renderiza seção, uma sugestão usa linha compacta, duas ou mais formam uma coleção horizontal. O menu da Home sempre dá acesso a Preferências gastronômicas.

- A lista comercial mantém prioridade e não repete estabelecimentos da coleção. A busca, os filtros e Quero Provar continuam navegando a lista completa. Sem geolocalização calculada, a lista usa nome da cidade, nunca proximidade inferida.
- Cidade e catálogo filtram categorias e descoberta. A campanha de hambúrguer é demonstrativa e só aparece com a categoria na seleção; as campanhas gerais continuam sem promessa de oferta.
- Limoeiro: lista comercial, sem descoberta redundante. Russas: um restaurante complementar, só no guia. Tabuleiro: catálogo vazio, sem coleção. Em Todas as cidades, dois restaurantes complementares formam uma coleção, sem duplicar a lista.
- Fotos de exemplo são marcadas como ilustrativas. Fachada da Cozinha da Praça: [Koushalya Karthikeyan / Unsplash](https://unsplash.com/photos/restaurant-exterior-with-outdoor-seating-and-plants-dmFMSeYBQCg), [licença](https://unsplash.com/license). A foto regional mantém o crédito acima.
- Navegação horizontal usa scroll snap na web e ScrollView com encaixe no Expo. A posição fica separada por cidade na sessão da Home. Web validado com gesto de toque emulado e temas claro/escuro; homologação em aparelho físico continua pendente.

### Refinamento após a Etapa 06

Coleção horizontal com cards compactos 4:3, indicação da cidade em Todas as cidades,
próximo card parcialmente visível e menos texto repetido. Uma recomendação continua
em linha. Preferências foram concentradas no menu do avatar. Fotos de banco são
restritas a entradas explícitas do protótipo e identificadas como ilustrativas;
estabelecimentos reais sem foto usam arte de apoio sem representar a fachada.

A dock compartilha um círculo de 46 dp e o recorte de um único contorno SVG. A posição
contínua governa também a elevação dos ícones; os rótulos não se movem. A curva
criticamente amortecida dura 360 ms e retoma da posição corrente após novo toque.
Redução de movimento troca os destinos imediatamente. Não foram adicionados pacotes.

Validação local: 35 testes Chromium (360/390 dp, claro/escuro, com e sem redução de movimento; um caso específico de 360 dp não roda em 390) e 43 testes Jest Expo. A abertura web foi conferida sem JavaScript. Nenhuma homologação física nem publicação nesta rodada.
