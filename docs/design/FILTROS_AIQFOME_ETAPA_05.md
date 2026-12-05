# KÔMI | aiqfome · Busca 04.1 e filtros 05

Base: [PR #10](https://github.com/Georlan/koma-b2c/pull/10), `a23241c`. Implementação de protótipo com dados sintéticos. Sem alteração comercial, catálogo de produção, KÔMA PDV ou Rappi.

## O que a referência demonstrou

- No vídeo 04 do aiqfome, aplicar Pizza reduziu a lista a uma loja; voltar da seleção restaurou duas. A captura 11 mostra os grupos de opções em painel. A gravação não comprova aplicação/cancelamento do painel, permissões de localização ou ordenação.
- Na bancada anterior do KÔMI, um único resultado de restaurante no Guia ocupava meia coluna. O prato Web não apresentava miniatura e preço; no vídeo Android anterior já havia foto, preço e informação de indisponibilidade.
- Aproveitamos a filtragem reversível e a hierarquia do painel, sem copiar estética, cupom, distância ou regras comerciais. Nosso painel somente dá opções derivadas de dados que a tela já tem.

## Implementação

- **Busca no Guia:** restaurantes ocupam linhas compactas enquanto há termo; a navegação sem busca mantém a galeria editorial. Quero Provar é uma ação independente da linha. Pratos exibem imagem do item quando disponível, preço de catálogo, restaurante e estado textual. Um prato indisponível pode ser consultado, sem oferecer compra.
- **Home:** toque novamente na categoria ativa para desfazer. O banner não muda de posição quando se altera a categoria. A Home continua de restaurantes; não ganha seção de pratos nem filtros avançados.
- **Guia:** filtros rápidos e painel usam o mesmo estado aplicado. O painel separa ordenação, categorias, disponibilidade, modalidades e seleção pessoal. Alterações em rascunho não afetam a lista antes de aplicar. Limpar no painel atua no rascunho; fechar/voltar descarta o rascunho. O total é derivado dos resultados no modo ativo. Categorias e modalidades permitem OU dentro do próprio grupo; grupos diferentes combinam por E. A–Z ordena o nome do resultado ativo; a nota, quando disponível, é do restaurante. Na Home, os filtros rápidos mantêm a interseção já existente.
- **Disponibilidade:** restaurante aberto não equivale a aceitar pedidos. «Só no guia» indica presença editorial, não estado operacional. Sem preços, fotos ou notas atribuídos a outras lojas; distância e prazo indisponíveis não aparecem.
- **Retorno e recuperação:** preserve termo, modo e filtros ao abrir uma ficha. Trocar de cidade começa outro recorte; limpar filtros avançados não remove a ocasião escolhida. Cidade sem catálogo e busca sem resultados são estados distintos. O catálogo local não simula erro de rede nem carregamento artificial.

## Validação e limites

- Web: build de produção local e 10 snapshots oficiais da Home aprovados. O painel passou por testes Playwright com axe, tema claro/escuro, redução de movimento, três cidades, teclado, botão Voltar, arraste e restauração do foco. A gravação Web 390 × 844 mostra o fluxo com dados sintéticos; não é medição de desempenho.

- Expo: TypeScript sem erros e 95 testes em 24 suítes no checkpoint nativo. Jest verifica estado, cancelamento e comportamento do painel; não comprova o gesto físico. O gate local não encontrou Android autorizado por USB; não houve compilação, instalação, Maestro ou revalidação física nesta rodada.
- Validação física Android/iOS, catálogo remoto e homologação comercial permanecem fora desta evidência. Capturas e vídeo de navegador não comprovam desempenho ou gesto nativo.
