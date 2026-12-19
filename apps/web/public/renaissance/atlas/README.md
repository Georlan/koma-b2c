# Base cartográfica do Explorar (QA Web)

Ruas e rios da área central de Limoeiro do Norte, Russas e Tabuleiro do Norte, extraídos em 19/12/2026 pela API de exportação OpenStreetMap 0.6. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License (ODbL). A geometria reduzida nesta pasta conserva essa licença; dados e código do catálogo são separados.

Recortes em ordem oeste,sul,leste,norte:
- Limoeiro: `-38.124,-5.165,-38.073,-5.128`
- Russas: `-38.000,-4.959,-37.954,-4.921`
- Tabuleiro: `-38.154,-5.269,-38.105,-5.229`

Fonte de cada recorte: `https://api.openstreetmap.org/api/0.6/map?bbox=<recorte>`. A exportação mantém vias residenciais e arteriais, cursos d'água classificados como rio e alguns nomes, com projeção linear para o SVG e coordenadas arredondadas. Não é um roteador nem um mapa municipal completo. Dados de restaurantes e seus pinos continuam sintéticos. O GPS é opcional, não muda a cidade e não é enviado à fonte cartográfica. O navegador busca somente o recorte da cidade visível; sem tiles ao vivo, terceiros ou cobrança. Publicação, pinos conferidos e paridade Expo são outros gates.
