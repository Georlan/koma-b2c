# Caderno de sabores · KÔMI

Revisão de 18/12/2026 · Produto, direção de arte e inventário da prévia Renaissance. Base da rodada [1b6d74d](https://github.com/Georlan/koma-b2c/commit/1b6d74d). O Guia e os contratos vigentes continuam valendo.

## Por que voltar ao KÔMI

A pergunta de hoje é “o que comer?”. Amanhã pode ser “qual era o nome daquele lugar?”. O Início abre um restaurante, o marcador guarda a casa e o lápis registra uma lembrança. Cada gesto tem um destino diferente. Uma receita em casa também cabe no Diário. Em cidade sem catálogo, a pessoa pode explorar a região, indicar um lugar ou manter o próprio caderno.

A Mesa a dois resolve uma escolha presencial. Na Web e no Expo, abra **Explorar → Guia**. Na Web, toque em **O que comer?** e escolha um prato ou **Escolher a dois**. Em uma mesma cidade, até quatro pratos se alternam entre as casas abertas para pedidos. Faltando duas opções válidas, o convite a dois fica indisponível. O preço mínimo inclui as escolhas obrigatórias. Sacola, preço final e confirmação continuam no fluxo do prato.

As duas pessoas usam o mesmo aparelho. Uma marca o que toparia e entrega a tela limpa. A outra faz sua seleção. O resultado mostra a interseção ou convida a uma nova rodada. A tela intermediária evita a exposição casual dos votos. Não há isolamento de acesso ao restante do telefone. A rodada deve ser usada entre pessoas de confiança. Nenhum voto alimenta o DNA, o perfil, o histórico de pedidos ou a personalização.

## Como reconhecer o caderno

- O papel quente, a tinta quase preta e o laranja seguram a composição. A capa usa uma cor por assunto, uma imagem recortada e um título desenhado. Fotografia identifica um prato. A gravura representa um lugar ou uma memória. A ilustração do almoço cobre um item sem foto.
- Fraunces dá ritmo às capas e títulos. Preços, campos e comandos usam a fonte funcional do aplicativo e algarismos tabulares. Os recortes de CHAPA, TERRA e LIMÃO formam um conjunto de letras para cartazes. Ainda falta um alfabeto autoral completo com métricas, acentos e licenciamento de distribuição.
- Ícones de operação preservam significados familiares. Duas louças sorrindo marcam a passagem entre pessoas. O laranja vivo recebe texto escuro. O destaque textual usa um tom próprio de contraste em cada tema.
- Na dock A, Pedidos fica sempre a um toque. Em cidades sem operação a posição fica ociosa. Na B, Criar exige decidir entre publicar e registrar e a publicação ainda está fechada. A candidata C coloca **Início · Explorar · Clube · Diário · Perfil** no rodapé. O Clube mantém o selo central inclusive quando indica indisponibilidade. A sacola aparece só quando há itens. O sino reúne os avisos locais, o Perfil leva ao histórico e o Início traz o pedido ativo. Aprovação final de desenho e alcance do polegar depende da revisão e de uso em aparelho.
- Ações frequentes acompanham o conteúdo. O lápis e a sacola têm espaço reservado acima da dock. Opções de baixa frequência ficam no menu da página. Um aviso curto informa que a intenção foi salva. Um pedido concluído oferece abrir o Diário com o local e, se só houver uma linha, o prato preenchido. A pessoa escolhe se quer salvar e o consumo segue sem verificação.

## Matrizes e direitos

| Acervo | Fonte editável e saída | Uso e limite |
|---|---|---|
| Início, restaurantes | [Gerador e prova de contraste](../../scripts/renaissance/home/cartazes.mjs), [WebP](../../apps/web/public/renaissance/home/) e [fachadas do Guia](../../apps/web/src/app/app/renaissance/GuideFacades.ts) | Gravuras originais desta prévia. Web e Expo usam as mesmas duas capas de 1440 × 720 e texto editável. Recriar na raiz com `node scripts/renaissance/home/cartazes.mjs` |
| Cartazes, horizonte, rua, fachadas e almoço | [Prints.tsx](../../apps/web/src/app/app/renaissance/Prints.tsx) e [impressao.tsx](../../apps/mobile/src/renaissance/impressao.tsx) | Vetores do projeto. Composições Web e Expo próprias de cada tela |
| Mesa a dois, edição 1 | [table-print.ts](../../packages/design-tokens/table-print.ts) | Mesmo corte de 180 × 112 em SVG e react-native-svg. As tintas acompanham o tema |
| Feira do Sol, edição 1 | [SVG individuais](../../apps/web/public/renaissance/badges/) e [PNG empacotados](../../apps/mobile/assets/renaissance/) | Livro, memória, pimentas, milho, jangada e frutas. Até três destaques na vitrine |
| Caju do Vale, regra 1 | [Gerador](../../scripts/renaissance/caju.mjs) e [motor](../../packages/domain/identity-engine.ts) | Três sabores e dois lugares no trimestre civil. Edição, data e versão guardadas separadamente das seis peças permanentes |
| Cozinha em movimento, edição 1 | [Gerador](../../scripts/renaissance/discovery-films.mjs) e [mídia](../../apps/web/public/renaissance/media/) | Três filmes originais de oito segundos a 24 quadros/s, áudio, capas e VTT. Sem captura de restaurante real |
| Sons de guardar, sacola e conquista | [Síntese](../../apps/web/src/app/app/renaissance/IdentitySound.ts) e [exportação](../../scripts/renaissance/identity-sounds.mjs) | Sinais procedurais de 48 kHz na Web, habilitados pela pessoa. Preservar as trilhas separadas |
| Tipos | [Fraunces Web](../../apps/web/public/renaissance/fonts/) e [Fraunces e Inter Expo](../../apps/mobile/assets/renaissance/) | Manter os textos de licença OFL junto às fontes |
| Komandinha e fotos | [Marca](../../apps/web/public/brand/) e [imagens](../../apps/web/public/images/) | Material preexistente, apenas demonstração. Confirmar procedência e autorizações antes da publicação |

Os critérios das seis peças, seus nomes e os limiares estão em [identity-engine.ts](../../packages/domain/identity-engine.ts). O progresso pode mudar com edições do Diário. A peça já concedida preserva a versão e a data. Insígnias pessoais não valem dinheiro nem comprovam uma compra. A exclusão do perfil remove o acervo local.

## Diferenças entre superfícies

Web exporta cartões PNG e permite foto local. Expo compartilha o resumo anual em texto e usa a galeria local de insígnias. O Almanaque exige dois registros no mesmo ano e só usa os campos permitidos de [YearCard](../../packages/domain/year-in-review.ts). O filtro Seguindo opera por perfil local. Abrir um vídeo de destaque continua possível fora desse filtro. A demonstração usa mapas esquemáticos, login local e catálogo fictício. Não há autenticação de produção, publicação de vídeos, cobrança ou moderação remota.

Ver [comparação de 13 referências](APP_BENCHMARK.md), [Explorar](EXPLORAR_QA.md), [Diário](IDENTIDADE_QA.md), [Expo](EXPO_RENAISSANCE.md), [movimento](MOTION_SYSTEM.md) e [arquitetura](../adr/010-renaissance.md).
