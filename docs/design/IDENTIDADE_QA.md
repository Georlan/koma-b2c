# Identidade e Diário · QA de 17 de dezembro de 2026

A experiência local de consumo fica em `/app/renaissance#profile` no ambiente de desenvolvimento ou no build isolado de QA. A tela do perfil concentra a identidade e o botão **Registrar no Diário**. O Diário tem acesso próprio na dock e funciona até para uma refeição em casa, sem loja, pedido ou conta.

## Referências e escolhas

Consulta de 17/12/2026, em contexto público, sem autenticação e sem criar conteúdo. As interações Web abaixo usam Chromium com área de 390 × 844. Nenhuma delas constitui teste de aplicativo nativo.

| Referência | Evidência consultada | Decisão no KÔMI |
|---|---|---|
| [Letterboxd](https://support.letterboxd.com/hc/en-us/articles/15178651705231-What-is-Letterboxd) e [diferença entre histórico e diário](https://support.letterboxd.com/hc/en-us/articles/15178778774543-What-s-the-difference-between-marking-a-film-watched-and-logging-it) | Leitura da ajuda. A navegação direta ficou na verificação do site. A data organiza a memória e a lista de interesse atende a outra intenção. | Registro datado, nota opcional e até quatro favoritos por tipo. Salvar um lugar para depois, favoritar e registrar uma visita são ações independentes. |
| [Beli](https://beliapp.com/) e [descrição do produto](https://apps.apple.com/us/app/beli/id1478375386) | Menu público aberto e fechado, rolagem do mapa à lista e ao feed de exemplo. O perfil de gosto e a afinidade constam na ficha do app. Não foram acessados perfis reais. | O passaporte abre a projeção dos pontos do catálogo. A paleta explicita frequências. Duelo compara escolhas voluntárias de duas pessoas no mesmo aparelho, sem guardar as escolhas. |
| [Strava](https://www.strava.com/challenges) e [critérios de desafios](https://support.strava.com/en-us/articles/15401916-strava-challenges) | Galeria pública navegada, com modalidades, prazo e critério resumido. O detalhe do desafio de 5 km retornou HTTP 403. Regras de progresso e troféus foram lidas na ajuda. | Galeria, progresso, critério verificável e vitrine de até três peças. As conquistas pessoais dispensam publicação. Nenhuma atividade manual alimenta um ranking. |

**Estudos antes da integração.** No ensaio do Perfil a 360 px, a linha do tempo repetia o destino Diário. A candidata com vitrine manteve o acesso direto ao registro e apresentou a coleção na primeira dobra. Na arte, comparamos medalha hexagonal e recorte de gravura com a mesma xícara a 150 e 76 px. A segunda opção destaca o contorno aberto do livro, o vapor e a lombada sem um círculo genérico. Essas decisões são candidatas para revisão visual.

## Contrato e privacidade

- [Motor compartilhado](../../packages/domain/identity-engine.ts) compõe [Diário existente](../../packages/domain/prototype-journal.ts) e mantém detalhes por ID de visita. O perfil local armazena foto opcional, retorno desejado, cidade manual, sabores e indicação regional. O catálogo define cidade, prato e categoria quando há vínculo. As chaves de favoritos continuam sendo ID da loja e par loja/prato. A lista Quero Provar é a mesma da Home e de Explorar.
- [Formulário Web](../../apps/web/src/app/app/renaissance/IdentityJournal.tsx) admite JPEG, PNG ou WebP até 5 MiB. O navegador reprocessa apenas os pixels para JPEG, com lado maior até 640 px e limite de 240 mil caracteres na URL local. Nenhuma foto ou impressão precisa sair do dispositivo. Use somente dados e mídias de teste. A falta de espaço impede a confirmação. Excluir o registro remove o detalhe e a foto, preservando conquistas. A exclusão total de um perfil é uma operação separada.
- [Perfil](../../apps/web/src/app/app/renaissance/Identity.tsx) exibe a prévia local de nome, apresentação, ilustração e vitrine. Ela omite histórico, notas, fotos, endereços e visitas. O avatar pode usar o desenho de qualquer peça, mas só conquistas registradas entram na vitrine. Seguir criadores atua em dados locais. Não há publicação, sincronização, identidade de produção, seguidores recebidos nem comprovação de consumo.
- [DNA e passaporte](../../apps/web/src/app/app/renaissance/IdentityProgress.tsx) usam fatos do Diário. Uma pétala por sabor marcado, contagem por registro e até uma ocorrência de cada sabor por registro. A paleta fica em formação até três registros com sabores. O recorte anual exige pelo menos dois registros naquele ano. São critérios de demonstração, sem valor estatístico preditivo. O passaporte deduplica cidades ignorando acentos, caixa e espaços. Apenas pontos com coordenadas podem aparecer no mapa, por cidade.
- O armazenamento é local ao navegador ou aparelho. Os dados de demonstração não devem ser usados para autorizar operações, pagamentos, ranking ou moderação. Uma futura sincronização exige autoria autenticada, política de acesso, versões de regras imutáveis, trilha de concessão no servidor, proteção contra repetição e revisão humana de contestações.

## Feira do Sol · coleção permanente, versão 1

Seis matrizes vetoriais originais em [SVG editável](../../apps/web/public/renaissance/badges/). Contornos de tinta, halos de papel e recortes individuais com grupos identificados, sem scripts, imagens incorporadas ou glifos de terceiros. Origem interna da missão KÔMI, sujeita às permissões do projeto. Os [derivados do Expo](../../apps/mobile/scripts/render-badges.cjs) saem das mesmas matrizes. Exportação Web em PNG 1080 × 1350, com identificação da demonstração e sem data, local ou nome. O compartilhamento de arquivo depende do navegador e pode recorrer a texto.

| Matriz | Nome e desenho | Critério de concessão |
|---|---|---|
| [page](../../apps/web/public/renaissance/badges/page.svg) | Primeira página · café sobre o caderno | Registrar uma experiência |
| [words](../../apps/web/public/renaissance/badges/words.svg) | De memória · pena e comanda | Escrever uma impressão |
| [spice](../../apps/web/public/renaissance/badges/spice.svg) | Dois temperos · pimentas cruzadas | Marcar dois sabores distintos |
| [corn](../../apps/web/public/renaissance/badges/corn.svg) | Da terra · espiga e palha | Identificar uma experiência como cozinha regional |
| [sail](../../apps/web/public/renaissance/badges/sail.svg) | Bons ventos · jangada ao entardecer | Registrar duas cidades diferentes |
| [fruit](../../apps/web/public/renaissance/badges/fruit.svg) | Par perfeito · dois cajus | Escolher um prato e um restaurante favoritos |

A concessão grava ID único, data local de obtenção e versão. A repetição da regra preserva os dados originais. O progresso representa o estado atual, enquanto uma conquista já obtida permanece após remover a origem. A concessão da série permanente não expira. O motor local não oferece proteção contra manipulação do armazenamento do próprio navegador. Temporadas limitadas, recompensas resgatáveis, raridade, classificação entre pessoas e validação antifraude continuam fora da ativação.

## Som e movimento

[IdentitySound.ts](../../apps/web/src/app/app/renaissance/IdentitySound.ts) sintetiza três sinais originais em Web Audio, sem amostras externas. O som começa desligado. Após gravação bem-sucedida, uma nova conquista pode acionar um único carimbo de 520 ms. A peça aterrissa a 52% do movimento. A redução de movimento mantém o texto de confirmação e dispensa a animação. Consultar uma conquista antiga não reinicia a celebração.

Para reproduzir a bancada a partir da raiz, execute `node --experimental-strip-types scripts/renaissance/identity-sounds.mjs DIRETORIO_DE_SAIDA`. Cada gesto gera sino, contato e mistura mono PCM de 16 bits a 48 kHz com início comum.

| Gesto | Duração | Primeiro contato acima de −50 dBFS | Pico verdadeiro | LUFS-I com janela de 1 s |
|---|---:|---:|---:|---:|
| Salvar | 234 ms | 54,12 ms | −16,9 dBTP | −36,2 |
| Sacola | 269 ms | 119,12 ms | −17,4 dBTP | −37,7 |
| Conquista | 690 ms | 270,12 ms | −15,9 dBTP | −32,8 |

Medições via FFmpeg EBU R128 com silêncio complementar até um segundo. Nenhum sinal saturou. O contato da conquista difere em 0,28 ms do alvo de 270,4 ms no arquivo. Esta comparação não mede latência de saída no aparelho. Não há AAC na entrega dos sinais de interface. Timbre, conforto em uso repetido e balanço de volume dependem de escuta humana.

## Validação local

- [Cinco testes de domínio em Jest Expo](../../apps/mobile/src/__tests__/identity-engine.test.ts) cobrem ausência de nota implícita, entradas inválidas, idempotência e preservação, diversidade e restauração com dados inválidos.
- [Jornada Playwright](../../apps/web/tests/e2e/renaissance-identity.spec.ts) passou nas cinco configurações do repositório, de 320 a 1366 px, com o servidor local e o teste habilitado por `KOMI_RENAISSANCE_QA=1`. Executa entrada por teclado, gravação, filtro, consulta, vitrine, recarga, privacidade, exclusão, retenção e axe na galeria.
- Inspeção suplementar em Chromium nas larguras 320, 360, 390, 430, 768 e 1366. Verificação de tamanho dos botões, transbordamento e temas. Axe restrito à área de identidade em 320 e 390 e nas etapas da jornada gravada. Correções de nome acessível na vitrine e no favorito de lugar, além da largura do controle Editar perfil.
- Jornada auxiliar a 320 px no tema escuro com foto de demonstração, edição, recarga, favoritos, DNA e retrospectiva. Nenhuma requisição POST durante essa jornada. Web Audio iniciou os sinais de 690 e 234 ms com permissão local. Depois de desligar o som, o registro seguinte ficou silencioso. A jornada de 390 px gerou o cartão PNG e incluiu seleção de avatar, destaque, duelo e prévia pública.
- Não foram exercitados compartilhamento para terceiros, autenticação real, sincronização, moderação remota nem aparelho Android físico. Os testes de laboratório não constituem homologação comercial.
