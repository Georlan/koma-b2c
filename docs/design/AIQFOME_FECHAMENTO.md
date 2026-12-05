# KÔMI · Fechamento do ciclo aiqfome (07.1 e 08)

## Baselines e escopo

- **Antes do ciclo:** `fa12051d2fd5d3e8f670238007d5b34c2f2613f4`, prévia Web que já acompanhava a captura original. Não confundir com `9289239`, que é a entrega anterior das etapas 06.1/07.
- **Ambientes:** Chromium local com catálogo sintético; Expo/Jest é evidência de componentes, não de render em aparelho. Experimentos internos de campanha e movimento continuam fora da navegação pública.
- O acervo de referência foi gravado no aiqfome em um Galaxy A17, com duas lojas fechadas. A inspeção não verificou preços/condições de outras contas, cidade, pagamento, assinatura ou dados de clientes. Os vídeos KÔMI analisados identificam o estado da UI na gravação, não seu FPS.
- Não houve alteração em contratos, PDV, produção, preço, cadastro comercial nem início de Rappi.

## Evolução, em ordem de entrega

| Etapa | Entrega no produto ou bancada |
|---|---|
| [01](HOME_AIQFOME_ETAPA_01.md) | Restaurantes aparecem antes do Clube. Informações operacionais reaproveitam projeção válida, sem inventar horário, tarifa ou avaliação. |
| [01.1/02](RESTAURANTE_AIQFOME_ETAPA_02.md) | Estados visíveis, cardápio aberto com um toque mesmo para consulta, informações e produtos agrupados de modo distinto. |
| [03](RESTAURANTE_AIQFOME_ETAPA_03.md) | Retorno por nível, preservando âncora/foco e contexto. Esqueleto por estado de requisição só comprovado na bancada. |
| [03.1/04](BUSCA_AIQFOME_ETAPA_04.md) | Guia separa Restaurantes e Pratos sem perder busca; produtos levam ao cardápio. Home não virou vitrine de pratos. |
| [04.1/05/05.1](FILTROS_AIQFOME_ETAPA_05.md) | Categorias reversíveis; filtros com rascunho, contagem, descarte e limpeza individual. Toque da marca e layout estável para poucos resultados. |
| [06/06.1](CAMPANHAS_AIQFOME_ETAPA_06.md) | Três layouts e timelines autorais, largura integral, pausa e gesto. Configuração v1, validade, cidade, fallback e ausência de banners validados com dados sintéticos. Gestão remota não homologada. |
| [07](SIMBOLOS_AIQFOME_ETAPA_07.md) | Servir à mesa, marcação confirmada de Quero Provar, aviso de recibo simulado, busca vazia e feedback de toque. O Lab não está na navegação do usuário. |

## Matriz das dez referências

**Fonte:** `KOMI-Benchmark-01-aiqfome.zip` recebido pelo fundador, extração em `benchmarking/01-aiqfome`. A numeração desta matriz segue `analysis/TOP-10.md` no ZIP (ordem de utilidade, diferente dos números dos arquivos). Notas atuais de produto distinguem navegação simulada, Motion Lab, ambiente físico e condições comerciais não homologadas.

| # | O que o aiqfome mostrou | Decisão e implementação no KÔMI | O que foi melhorado, descartado ou mantido no Lab | Evidência verificável e limites |
|---|---|---|---|---|
| 1 Disponibilidade explícita | Lista curta noturna com duas lojas fechadas; hora de abertura legível mesmo com cartão desbotado. | Linha na Home/Guia conserva nome, bairro e modalidades; componente de status diferencia fechamento, pedidos pausados e só no Guia; mostra horário quando há dado. | Não esconder loja fechada nem esmaecer informação útil. Não copiar vermelho/paleta, usar disponibilidade real em vez de sugerir que aceita pedidos. | Original captura 05 e vídeo 03; QA `komi-aiqfome-home.spec.ts`, `komi-restaurant-menu.spec.ts`. Horários do protótipo não são homologação comercial. |
| 2 Cardápio acessível mesmo fechado | Um toque abre a loja fechada; nome, avaliação, condição, previsão e horários visualmente separados dos itens. | Cardápio a um toque, resumo/modal de informações, compra condicionada ao estado. Itens indisponíveis consultáveis; loja sem cardápio preserva descoberta sem compra. | Não transformar descobrimento em CTA incompatível. Ficha de informação nativa mais curta e listagem Web/Expo com conteúdo equivalente, sem copiar taxas ou condições de lojas externas. | Captura 14 e vídeo 05; Etapas 02/03.1; `komi-restaurant-menu.spec.ts`, `discovery.spec.ts`. Não comprova compra real. |
| 3 Carregamento com forma do destino | Entrada lateral preserva um recorte da Home, depois blocos estruturais seguidos de texto e fotos. | Entrada lateral curta aprovada e integrada; **loading/erro por rede com skeleton demonstrados no Motion Lab**, não na jornada local quando dados já estão disponíveis. | Não inventar latência nem sugerir catálogo remoto homologado. Agora leitura e repouso não competem com a mecânica do botão Voltar. | Captura 13 e vídeo 05 (≈1,5–2,5 s skeleton, primeiro texto ≈2,75 s); `RESTAURANTE_AIQFOME_ETAPA_03.md`; `komi-menu-continuity.spec.ts`. Desempenho sob rede real ou cache físico não medido. |
| 4 Volta com continuidade | Clip 06 devolve a mesma estrutura e duas lojas, sem branco visível; não prova lista longa, filtros, foco nem campanha preservada. | Home e Guia recuperam a âncora da lista e foco do acionador; Voltar interno e do navegador respeitam camada de informação, produto e menu. | Critério local mais claro que a amostra original: rolagem + foco + contexto; não inferir que o concorrente perdeu/preservou mais elementos. | Clip 06; `home-editorial.spec.ts` e `komi-menu-continuity.spec.ts`; medir Web, não atribuir a Android físico. |
| 5 Busca por lojas/itens | ‘pizza’ com Lojas encontra uma fechada; Itens mantém term e mostra vazio. | Guia separa Restaurantes/Pratos, termo/cidade/filtros comuns; Home não mostra catálogo de pratos, mas pode encontrar loja pelos itens; busca interna só da loja. | Resultados de busca usam linhas compactas, sem perder a apresentação editorial do Guia sem busca; prato indica loja, preço, imagem quando válida e indisponibilidade. Sem segundo motor. | Captura 17/vídeo 08; `BUSCA_AIQFOME_ETAPA_04.md`, `komi-guide-filters.spec.ts` e `home-editorial.spec.ts`. Os vídeos aiqfome não comprovam resultado positivo ou algoritmo. |
| 6 Vazio honesto | Itens não encontrou ‘pizza’; arte e orientação sugerem revisar termo/filtros, não cidade sem cobertura. | Mensagens e saídas distinguem termo, filtro, catálogo/cidade, sacola e falha real. Examinar já integrado no Guia e Expo; no baseline 9289239 a Home Web ainda usava o mascote para filtros/termos; a 07.1 integrou Examinar também nessa superfície. | Sem loading falso, sem ocupação excessiva. Preservar mascote aprovado em contextos próprios e reutilizar o mesmo símbolo do Lab em busca de verdade. | Captura 18/vídeo 08; `komi-aiqfome-home-empty.spec.ts`, `komi-motion.spec.ts`; clip 07 Home/Lab evidencia discrepância, não falha comercial. |
| 7 Categoria reversível | Pizza realça e reduz de duas lojas a uma; reversão traz duas sem realocar faixa/dock. | Categoria alterna no mesmo toque, sem esconder campanhas/controles durante recortes normais; estado selecionado registrado e estável. | Feedback no alvo só, sem animar lista inteira, sem copiar pictogramas roxos. | Captura 10 e vídeo 04; `komi-aiqfome-home.spec.ts`, `home-shortcuts.spec.ts` e cliques locais. |
| 8 Filtros em níveis | Tela própria mostra Lista/Grade, ordenação, sugestões, promoções e nota; cupom repetido. | Home com atalhos de disponibilidade/modalidade. Guia com painel por grupos, filtros aplicados derivam de um único estado; rascunho permite aplicar, cancelar, limpar e remover. | Não copiar duplicações, escala de nota, descontos, entrega grátis, distância/promessas sem fonte. Distinguir ‘aberto’ de ‘aceita pedidos agora’. | Captura 11, sem aplicação no vídeo 04; `komi-guide-filters.spec.ts` e vídeo Web 05.1. Persistência e TalkBack físico ficam separados. |
| 9 Próxima campanha parcial | Print 09 com 22px da peça seguinte/23px de intervalo em 1080px; deslocamento lateral ~200–250ms no recorte. | Gesto e indicadores integrados em largura integral, com pausa explícita e movimento reduzido; conteúdo configurável passa pelo contrato/manifesto local. | **Peek só no Motion Lab**: reduziu legibilidade/CTA em 320, rejeitado para superfície pública. Sem importar arte, template ou ritmo do concorrente. | Captura 09/vídeo 02; `CAMPANHAS_AIQFOME_ETAPA_06.md`, `home-editorial.spec.ts`, `campaign-manifest.spec.ts`. Cadência nativa/serviço de campanhas não comprovados. |
| 10 Dock sem repetir venda | d+ maior no centro e chamada em tela separada; atalho flutuante do clip 11 tem fundo/personagens em camadas. | Cinco destinos e dock circular preservados, faixa Clube após primeira lista; suprime anúncio Clube equivalente quando faixa está presente. Servir à mesa reage em camadas apenas quando estado elegível permite. | **Descartados** destino comercial central e atalho flutuante. Estudos isolados de alternativas ficam no Motion Lab. Prévia/bloqueio/cobertura ausente não simulam benefício contratado. | Capturas 06/20, vídeos 10/11, `komi-dock.spec.ts`, `komi-club-home.spec.ts`, `komi-motion.spec.ts` e vídeos 07. Teste de benefício efetivo, área segura e navegação física são outros gates. |

Arquivos `*.spec.ts` acima são referências de cobertura na árvore, não uma declaração de que todos rodaram novamente na auditoria de cliques. A evidência interativa da auditoria e a matriz de execução estão resumidas abaixo.

## Acabamento 07.1

- **Busca:** o X azul vinha de `::-webkit-search-cancel-button` na Home Web, não do token de marca. Home, Guia e cardápio usam um controle da interface, com foco de volta ao campo e área de toque de 44. O X da Home tem nome distinto da ação de recuperação do vazio. Mantivemos a cor semântica de disponibilidade; controles de formulário do consumidor herdam o acento da marca, sem mudança em outros produtos.
- **Busca vazia e mascote:** os vídeos analisados disponíveis sem `(1)` em Downloads coincidiram por hash com as gravações originais enviadas. No 9289239, Examinar já era usado no Guia Web e nos resultados vazios do Expo; a Home Web ainda usava o Komandinha. Agora a Home Web usa o mesmo Examinar para termo/filtro sem resultados, sem repetir a cada tecla. O mascote original permanece na cidade sem catálogo e nos outros estados próprios, sem redesenho.
- **Clube:** o teste antigo esperava a animação em loop e falhou nos cinco projetos do CI. Prévia indisponível/sem cobertura continua estática e sem promessa de benefício. O teste substituto verifica essa regra e verifica separadamente a sequência de três camadas uma vez para um membro explicitamente sintético, sem expor contratação. O símbolo Servir à mesa permanece.
- **Campanhas:** moldura do Guia mais leve em Web e Expo, sem mudar fotografia, poses, altura ou ação. O manifesto v1 agora aceita a alternativa de uma imagem integral estática com CTA funcional separado; o campo opcional não invalida os manifests anteriores. A vigência continua independente do formato. É prova local no mesmo carrossel, sem publicação remota, Super Admin, publicidade, cobrança ou vouchers.

## Jornada interativa e limites

- Navegação por toque do navegador, não só suíte automática. Cidade e endereço local sintético, avisos, avatar e preferências, busca e retorno, duas ações do carrossel, Pedir agora, Por ocasião, Quero Provar, categorias reversíveis, filtros combinados, Ver todos, cardápio, Clube, coleções e as cinco abas foram examinados. A seleção de localização não cria endereço de entrega.
- Em claro 390×844 e escuro 360×800, oito jornadas concluídas: loja aberta, informações, categoria, produto, complementos, sacola e retorno; consulta da loja fechada e de estabelecimento só no Guia sem cardápio; item indisponível e cidade vazia; busca com acento e filtros. A sacola de demonstração somou R$ 30,00 após os complementos e manteve retirada. Nenhum pedido ou pagamento foi submetido. Em 320×640, retorno preservou 180 px de rolagem e o foco da loja.
- Os testes complementares Expo cobrem pausa temporária e a ausência de compra/preços inferidos. Esses itens não são uma afirmação de restaurante real no catálogo. Um erro de assets da prévia transitória foi reproduzido como resposta HTTP 400 do próprio ambiente de desenvolvimento, não como regressão do aplicativo: foi descartado dos resultados de produto após confirmar abertura normal na outra prévia.
- A prova de campanha valida zero/uma/várias, cidade, vigência, troca de imagem/preset, pausa, expiração, fallback de mídia e ausência de lacuna na Home. A alternativa integral fica estática; movimento reduzido permanece manual.
- Capturas de antes/depois usam 390×844 com o mesmo tema e estado. A fonte visual dos concorrentes não é distribuída como ativo do app; a entrega mostra somente KÔMI.

## Cadeia de PRs e recomendação

| PR | Cabeça verificada no início | Base | Situação observada |
| --- | --- | --- | --- |
| [#7](https://github.com/Georlan/koma-b2c/pull/7) | `cbfa21d3` | branch do #6 | Dependência aberta em rascunho. |
| [#8](https://github.com/Georlan/koma-b2c/pull/8) | `609ac93` | branch do #7 | Sem conflito, rascunho; [workflow deste SHA](https://github.com/Georlan/koma-b2c/actions/runs/47487572056) aprovado. |
| [#9](https://github.com/Georlan/koma-b2c/pull/9) | `221cc0c` | branch do #8 | Sem conflito, rascunho; [workflow deste SHA](https://github.com/Georlan/koma-b2c/actions/runs/47526813316) aprovado. |
| [#10](https://github.com/Georlan/koma-b2c/pull/10) | `9289239` de entrada | branch do #9 | Rascunho. [CI de entrada](https://github.com/Georlan/koma-b2c/actions/runs/47551334529) reprovou só pela expectativa antiga de loop em cinco projetos Web. Head de fechamento e seus checks ficam na própria descrição do PR. |

**Ordem:** primeiro resolver/aprovar as bases anteriores (#6/#7), depois #8 → #9 → #10. A cada integração autorizada, conferir a nova base, preservar os commits e rodar checks sobre a ponta resultante. Um squash transforma a identidade do histórico e pode exigir atualizar o alvo dos PRs empilhados, sem presumir que o diff já esteja correto. Nenhum merge, force push ou push direto na main nesta rodada. A nova baseline é a ponta validada do #10 após revisão visual e após os controles de QA aplicáveis; não é pressuposto de autorização para iniciar outro ciclo.

**Pendências:** homologação comercial do Clube, catálogo/preços/disponibilidade reais, publicação de campanhas e Campaign Studio (C12.19), Android físico e iOS físico. O resultado do emulador, quando disponível, não libera essas frentes nem substitui leitura de tela em aparelho.

## Medições e QA de fechamento

| Medida Web local (8 amostras por versão) | Pré-ciclo `fa12051` | Candidato do fechamento |
| --- | ---: | ---: |
| Primeira loja em 390×844, desde o topo | 556,8 px | 489,8 px |
| Home utilizável (mediana após localizar e hidratar a primeira ação) | 373,5 ms | 381,4 ms |
| Toque até título visível do cardápio (mediana) | 40,3 ms | 41,5 ms |
| Cadência da rolagem programática (p95 mediano) | 16,8 ms | 16,8 ms |
| Lacunas de callback acima de 25 ms / frames inferidos na amostra | 0 / 0 | 0 / 0 |
| Heap JavaScript mediano, observado pelo Chromium | 6,60 MiB | 5,60 MiB |
| Pico de animações simultâneas observado na rolagem | 12 | 10 |
| JavaScript inicial de /app, valores arredondados do Next | 158 kB | 171 kB |

Chromium local em build de produção, 320/360/390/430 e os dois temas, alternando versões. Home e cardápio medem pontos observáveis pelo navegador, não o toque físico até o pixel. Houve variação maior no ensaio de controle com a mesma versão nos dois lados; não atribuímos os deltas pequenos a ganho/perda do produto. Heap é somente V8, e lacunas/frequência de `requestAnimationFrame` não são FPS apresentado ou consumo nativo. O JS cresceu ~13 kB ao longo do ciclo; prioridade futura é perfil de Android modesto, não remover funções aprovadas.

A auditoria tocou os 16 grupos/atalhos da Home em ambos os temas (32/32 combinando dev e rechecagens no build estável). A loja em pausa e a parceira sem produtos receberam fixtures restritas a um contexto do Chromium, com compra corretamente bloqueada, sem alterar o catálogo distribuído ou enviar pedido. Em local: 10 comparações visuais preservadas e 131 testes Expo (30 suítes), além de TypeScript e contrato comercial. Android: resultados e identificação do APK por SHA estão na entrega do PR; físico/USB, iOS e aceite comercial não são inferidos de resultados de navegador ou Jest. O Maestro configurado como sob demanda no CI não é executado pela verificação padrão; não conte como job aprovado.
