# Renaissance · costura do ciclo: auditoria de código 24/12/2026

Base: commit b6410cec (PR #32 local). Ordem do fundador de 24/12, Guia Mestre, contrato comercial, Design System, diretriz global. Status abaixo é de código/ambiente de QA, **não homologação de parceiros, publicação ou disponibilidade real**. O catálogo Renaissance é sintético, a rota é limitada por gate; Expo usa gate de build QA. Nenhum dado operacional do PDV acessado.

| Ref. | Estado | Evidência e decisão de próximo PR |
|---|---|---|
| A1 | Melhorar / dados faltam | Home `Venue/StoreArt`, mobile `HomeVenueRow/HomeFacade`, ficha `Restaurant/Street` usam ilustração. `PrototypeRestaurant.marketplace.storeImageUrl` está previsto, mas catálogo sintético não é prova de imagem autorizada; obter fotos do parceiro e usar a mesma fonte. Não atribuir foto editorial de comida como foto da casa. |
| A2 | Existe parcial | `getHomeRestaurantRow` fornece prazo/taxa se disponíveis (Home Web + Expo). Mínimo está na ficha quando dado comercial existe; incluir na linha apenas campo real, inclusive desconhecido omitido. |
| A3 | Melhorar / dados faltam | `Restaurant/About` mostra endereço e horários opcionais, condições e modalidades; parte repete cabeçalho. História autoral exige fatos autorizados. |
| A4 | Falta | `Content` depende de `guideStudy`, oculto no modo normal; galeria contextual precisa autorização e metadados por parceiro. Não reativar feed público nem antigos lugares. |
| A5 | Melhorar | `VisitMemory` usa registro real local, não público. Em casa que aceita pedido fica depois do conteúdo; pode antecipar quando há registro, sem duplicar. |
| B1 | Melhorar | `Save` persiste Quero Provar; `Tools` tem favoritar distinto e Diário. Intenção de provar ≠ favorito de identidade por contrato. Editorial precisa explicar dois conceitos sem fundir os dados. |
| B2 | Existe parcial | `common/Save` e expo `useConfirmedSymbolFeedback` animam confirmação; verificar texto de destino explícito e estado reduzido. |
| B3 | Existe | `Restaurant.Tools` usa o mesmo `Save` da Home, sobre a capa; preservar, testar. |
| B4 | Melhorar | `Identity/Saved` mostra vazio e CTA; não recomenda parceiros da praça, não armazena motivo declarado. Não inventar motivo. |
| B5 | Melhorar / dependência B | `restaurantHome` organiza recompra, mas Quero Provar editorial filtra apenas Guia; modo normal oculta Guia. Usar salvos e diário local com origem explicável, sem gerar compra automática. |
| C1 | Melhorar | `Favorites` permite até quatro pratos e quatro restaurantes; linhas, não vitrine editável; reordenar requer persistência explícita, foto autorizada e rótulo de edição. |
| C2 | Existe parcial | `Identity/Profile` já separa Minha conta e Meu caderno, contadores secos persistem; estado vazio com próxima ação e sem métrica falsa. |
| C3 | Melhorar | `IdentityProgress/TasteProfile` deriva sabores e categorias locais (`getTaste`), gráfico em pétalas e barra; radar contestável e comparação restaurante dependem de atributos confiáveis de ambos, não preencher com zeros. |
| C4 | Melhorar | `Retrospective/YearInReview` usa registros, anos e primeira visita; vazio pede duas experiências, não álbum por mês. Capítulos deriváveis do diário sem inventar. |
| C5 | Falta / hipótese | `Duo` é rodada efêmera de sabores, sem foto, data ou ranking; duelo de experiências e ranking requer contrato de privacidade/escopo aprovado. Não tratar hipótese como entregue. |
| D1 | Melhorar | `IdentityJournal/Register`: seleção/data e foto local, formulário, calendário; polaroid/carimbos e controles autorais sem mexer em dados existentes. |
| D2 | Melhorar | Fluxo `record/grantAwards` calcula conquistas localmente; comunicação deve mostrar apenas o que persistiu. Não afirmar carimbo sem condição satisfeita. |
| D3 | Existe parcial | Registro de lugar pessoal fora do catálogo já permitido no Diário local e separado do marketplace. Explicitar fronteira para não divulgar lugar avulso como parceiro. |
| D4 | Melhorar | Campo de impressões e nota persiste; tratamento editorial pode usar pauta, preservando privacidade. |
| E1 | Melhorar | `restaurantHome.categories=FOOD_CUISINES` oferece todas as cozinhas mesmo sem parceiro. Modo normal restringirá a lista a parceiros do catálogo da cidade; estudo Guia preservado intencionalmente. |
| E2 | Melhorar | `CityHome` Web/Expo mostram contagem zero, CTA limpar e mantém carrossel. Recolher em zero, priorizar recuperação com parceiros que aceitam pedidos no recorte da cidade pelos dados do catálogo, chip removível, Mascote; cidade sem oferta não inventa alternativas. |
| E3 | Dependência | `homeDiscover` coleções/editorial hoje usa Guia, ocultado por decisão do fundador. Requer critério e identidade do curador, não fingir curadoria. |
| E4 | Melhorar | `CityHome` termina com CTA Quero Provar ou nada; adicionar colofão contextual da cidade sem fabricar cobertura. |
| F1 | Dependência dados | `Account/Club` e mobile `Club` exibem cobertura/adesão indisponíveis, sem casas do Clube homologadas. Não renomear parceiro genérico como Clube. |
| F2 | Dependência comercial | `buildPrototypeClubHome` não prova benefício ativo; manter gate e condições; vale só quando oferta real identificável. |
| F3 | Melhorar | `IdentityProgress/Passport` deriva cidades de registros e mostra carimbos quando existem. Páginas de cidades só com praça/criterio conhecidos. |
| F4 | Melhorar | `BadgeGallery/quarterChallenge` calcula progresso e critérios; destacar ação real seguinte sem ranking/gasto/pressão diária. |
| G1 | Existe proteção / verificar padrão | `renaissance/page.tsx` gate servidor QA e `mobile/gate.ts` gate de build; rótulos de simulação em cart, catálogo e Diário são verdadeiros nesse ambiente. Não esconder aqui. Auditar rota padrão `/app`, que ainda usa `SYNTHETIC_RESTAURANTS`; não transformar fixtures em produção. |
| G2 | Melhorar | `Renaissance/Dock/DockArt` e Expo `shell` mostram selo do Clube; aplicar cor semântica somente no ativo, preservando affordance, sem apagar cue de Home já aprovada. |
| G3 | Melhorar | `Commerce/Purchase` e mobile `orders` usam uma loja por sacola, frete de teste; tratar entrega como futuro cálculo real quando homologado. Remoção/desfazer não recria pedido; respeitar idempotência e troca de loja. |
| G4 | Existe parcial | `restaurantHome.section` evita repetir IDs. Diagnóstico de "Mais pedidos" deve localizar duplicação real na ficha/menu antes de mudar; não remover destaque genuíno. |

**Frente escolhida E (isolada):** E1, E2, E4. Teste focal domínio/QA com dados sintéticos: categoria ausente não aparece no modo parceiro; busca incompatível mostra estado vazio sem fingir resultado e lista de casas aceitando pedidos da mesma cidade; não apresenta pausados, fechados, Guia nem outras cidades; cidade sem parceiros tem saída para selecionar cidade. Se não há casa aceitando pedidos, CTA remover filtros, trocar cidade e/ou Diário, sem disponibilidade inventada. Animação de recolher campanha respeita redução de movimento, filtro reversível, CTA de cartão usa rota existente. E3 permanece para qualificar curador/dados e preservar decisão sobre Guia. Não alterar contratos, meios de pagamento ou publicação.
