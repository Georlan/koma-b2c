# Guia Mestre KÔMI (B2C) — v1.1 Canônica (Preserva v1.0)

**Data v1.0:** 03/12/2026 | **Data v1.1:** 03/12/2026 | **Referência PDV (`sistema-gourmet-bistro`):** `origin/main` @ `2e4e86cc48ae9cc1f1f94caf71a8473e59ea2c02` (`product-contract.json`: `2026-11-business-v4`)

> **Classificação usada neste documento:** `[Decisão aprovada]` · `[Recomendação]` · `[Hipótese]` · `[Evidência comprovada]` · `[Pendente de validação]` · `[Roadmap]`.  
> **Histórico v1.0 → v1.1:** Todas as decisões comerciais, arquiteturais e de escopo da `v1.0` permanecem preservadas integralmente. A `v1.1` incorpora a frente de aquisição física **KÔMA pela Cidade** (`KÔMA Campaigns`), o gerenciador próprio de QR Codes editáveis, as 4 landing pages e a fundação técnica `C12.01–C12.03`.

---

> **Diretriz atual · 19/12/2026:** [KÔMI global: núcleo, operação e piloto](KOMI_PRODUTO_GLOBAL.md). O piloto local não limita o mercado. Para novos acordos não há redução automática de comissão por ter KÔMA PDV; a taxa não foi definida nesta revisão. Contratos vigentes e planos do PDV não mudam. Canal próprio permanece em 0%. Valores 9%/4% abaixo são a referência histórica, não uma nova oferta. Ver o [plano comercial atualizado](PLANO_COMERCIAL_KOMI_KOMA.md) e os [TXTs originais do Studio](anexos/studio-2026-12-19/README.md).

## C0 — Concepção e Posicionamento
- **Ecossistema B2B2C:** `KÔMA PDV` (B2B operacional) + `KÔMI` (marketplace + comunidade gastronômica) + `Clube KÔMI` (assinatura de benefícios). Os três produtos se complementam e não competem entre si `[Decisão aprovada]`.
- **Proposta:** Produto global de descoberta e memória gastronômica, com pedidos e benefícios onde houver operação. Cidades pequenas e médias do Brasil são uma hipótese inicial de implantação, não limite de mercado `[Decisão aprovada]`.
- **Catálogo Amplo:** Qualquer restaurante pode constar no catálogo (inclusive não parceiros, diferenciados por status explícito) `[Decisão aprovada]`.

## C1 — Pesquisa Competitiva, Cidade Piloto e Naming
- **Mercado:** No interior pequeno/médio, o maior concorrente prático é o combo manual **WhatsApp + Instagram + Pix + cardápio digital**, além de `aiqfome` (9,99%–14,99% + R$ 89,90), `iFood` (12% + 3,2%–3,5% + R$ 110), `99Food` (0% mensal + 10,9% + 3,2%), `Delivery Much` (12%–21%) e `UaiRango` `[Evidência comprovada]`. `aiqfome` já integra com `GrandChef`, logo integração com gestão não é exclusividade absoluta `[Evidência comprovada]`.
- **Cidade Piloto:** **Limoeiro do Norte - CE** (`7,08/10`) é a candidata prioritária, seguida de **Russas - CE** (`6,90/10`) e **Tabuleiro do Norte - CE** (`5,35/10`) `[Recomendação]`. Decisão final depende de auditoria de campo presencial (restaurantes captáveis, cobertura concorrente e presença real) `[Pendente de validação]`.
- **Naming:** **`KÔMI`** (app/marketplace), **`Clube KÔMI`** (assinatura), **`KÔMA PDV`** (SaaS B2B). KÔMA Local e KÔMA Clube são os nomes históricos nos identificadores comerciais `[Decisão aprovada]`. Busca oficial no INPI (Classes 9, 35, 42, 43), `registro.br`, redes e lojas `[Pendente de validação]`.

## C2 — Modelo de Negócios e Precificação
- **Referência histórica v1.1, KÔMA Local Entrada (sem PDV):** **R$ 0/mês** + **9%** comissão marketplace + **0%** canal próprio `[Decisão aprovada]`.
- **Referência histórica v1.1, clientes KÔMA PDV (`Pocket R$ 99,90` / `Pro R$ 179,90` / `Premium R$ 299,90` / `Founders R$ 79,90`):** **R$ 0** mensalidade adicional + **4%** comissão marketplace em todos os planos + **0%** canal próprio `[Decisão aprovada]`.
- **KÔMA Clube:** **R$ 19,90/mês** e **R$ 189,90/ano** (~20,5% desconto), benefícios financiados pelos parceiros (zero subsídio do caixa do KÔMA) `[Decisão aprovada]`.
- **Tarifas financeiras & Consumidor:** Restaurante absorve tarifas financeiras dos pedidos; KÔMA absorve tarifas do Clube. Consumidor paga **R$ 0** de taxa de serviço adicional (apenas frete quando aplicável) `[Decisão aprovada]`.
- **Motor econômico do lançamento:** Apenas 3 motores: (1) Comissões marketplace, (2) Assinaturas do Clube, (3) Conversão para KÔMA PDV. **Sem publicidade/AdMob e sem vouchers pré-pagos no lançamento** (`10%` em vouchers fica como política futura pós-homologação) `[Decisão aprovada]`.
- **Ponto de equilíbrio e viabilidade (`C2.05`):** Detalhado em [`MODELO_FINANCEIRO.md`](MODELO_FINANCEIRO.md) `[Pendente de validação]`.

## C3 — Memória, Afinidade e Retenção
- **Perfil Público (com privacidade de gastos/dados sensíveis):** 4 pratos favoritos, 4 restaurantes favoritos, diário gastronômico, DNA básico, avaliações de pratos/restaurantes, estatísticas, selos/conquistas, Quero Provar e histórico `[Decisão aprovada]`.
- **Avaliações:** Permitir verificadas (pedido elegível ou QR individual confirmado) e não verificadas; **apenas verificadas** entram nos rankings oficiais `[Decisão aprovada]`.
- **Diretriz atual (19/12):** priorizar Diário privado, Quero Provar e afinidade. Feed infinito, postagem aberta, seguidores, curtidas e comentários não entram no produto planejado; manter URLs antigas do laboratório só para compatibilidade, sem exposição na navegação.
- **Retenção:** memória pessoal e retomada com controle do usuário. Sem placares de consumo, ofensivas diárias ou notificação de culpa; retrospectiva pessoal e compartilhamento intencional não exigem grafo social.

- **Identidade ao longo da jornada:** Quero Provar é intenção persistida no navegador na prévia Web. Registro pessoal, avaliação, verificação de consumo e escolha de favorito são operações distintas. O [benchmark](design/APP_BENCHMARK.md) especifica uma proposta de eventos mínimos e privacidade para estatísticas, sem ativar coleta adicional.

## C4 — Aquisição de Consumidores & KÔMA pela Cidade (v1.1)
- **100% Orgânica no início:** QR Codes em mesas/embalagens, parceiros, Instagram, WhatsApp, perfis locais, Komandinha, cards compartilháveis e links públicos indexáveis (compra web sem exigir app) `[Decisão aprovada]`.
- **Regra de Ouro:** Não redirecionar obrigatoriamente o checkout existente do PDV `[Decisão aprovada]`.
- **KÔMA pela Cidade (`KÔMA Campaigns` — v1.1):** Canal físico de aquisição pré-lançamento e pós-lançamento usando QR Codes convencionais com destino editável no servidor (`komafood.com.br/q/{codigo}`), instalados somente em locais autorizados (barbearias, academias, faculdades, supermercados, distribuidoras, lojas de embalagens, contabilidades, restaurantes, feiras) `[Decisão aprovada]`.
  - **6 Campanhas iniciais:** (A) *"Você conhece mesmo sua cidade?"*, (B) *"Tá com fome?"*, (C) *"Venda mais sem trocar de sistema."*, (D) *"Seu sistema complica mais do que ajuda?"* (PDV), (E) *"Comer bem não precisa custar tanto."* (Clube), (F) *"Algo está chegando à sua cidade."* `[Decisão aprovada]`.
  - **Tabuleiro do Norte** pode servir como laboratório inicial de marketing, sem substituir automaticamente **Limoeiro do Norte** como candidata prioritária ao lançamento do marketplace `[Decisão aprovada]`.
  - **Separação obrigatória:** Atribuição de campanha de marketing (`contracts/campaign-attribution-contract.json`) **nunca** gera comissão em pedidos de canal próprio (`order-attribution-contract.json`) `[Decisão aprovada]`.
  - **3 Classes de QR isoladas:** (1) QR de Campanha (público, sem autoridade financeira), (2) QR Operacional de Mesa/Cardápio (0% comissão), (3) QR Dinâmico HMAC de Consumo/Clube `[Decisão aprovada]`.

## C5 — Ecossistema de Restaurantes e Anti-Canibalização
- **Fluxo A (Com KÔMA PDV):** Catálogo/horários sincronizados, pedidos integrados no PDV autoritativo; novos acordos sem desconto automático por uso do PDV, canal próprio 0% `[Decisão aprovada]`.
- **Fluxo B (Sem KÔMA PDV — padrão de entrada):** Gestor de Pedidos Web/PWA (aceitar/recusar, alerta sonoro, status, impressão manual de despacho), comissão conforme acordo do KÔMI, canal próprio 0%; compatível com lojas que já usam BeeFood, Saipos ou GrandChef `[Decisão aprovada]`.
- **Fronteira Anti-Canibalização:** Detalhada em [`ANTI_CANIBALIZACAO.md`](ANTI_CANIBALIZACAO.md). Na tabela histórica de 9%/4%, o empate comercial Pocket vs Local Entrada foi calculado em **R$ 1.998/mês** de GMV marketplace `[Evidência comprovada]`.

## C6 — Inteligência Artificial
- **Bastidores sob teto rígido de R$ 50/mês:** Cache, processamento em lote e **fallback 100% determinístico** (`PostGIS` + `pg_trgm` + `unaccent`). Checkout, pedidos e pagamentos **nunca** dependem de LLM. Proibido cruzar histórico privado entre restaurantes sem consentimento `[Decisão aprovada]`.

- **Aplicação no KÔMI:** curadoria por contexto, categoria e disponibilidade dá o primeiro resultado com catálogo pequeno, com o motivo da sugestão legível na Home. Inteligência por padrão de consumo fica condicionada à base de dados e ao teto aprovado.

## C7 — MVP e Escopo de Lançamento
- Ver matriz completa em [`ESCOPO_MVP.md`](ESCOPO_MVP.md). Escopo conservador v0.19 adia vouchers pré-pagos, carteira, cashback financiado pelo KÔMA, publicidade/ads, feeds completos, conectores específicos de outros PDVs, assinatura digital premium e busca avançada por IA `[Decisão aprovada como base conservadora]`.

- **Sequência de implementação:** concluir a revisão da Home antes de evoluir Explorar em coleções, mapa sob demanda e integração de intenção com registro. Todo incremento usa o catálogo compartilhado e dados próprios ou autorizados.

## C8 — Identidade Visual e Experiência
- Editorial premium (claro/escuro seguindo o aparelho por padrão, com escolha no Perfil), 5 abas (`Início`, `Explorar`, `Registrar`, `Pedidos`, `Perfil`), restaurantes protagonistas na primeira dobra da home, destaque compacto de descoberta (Clube complementar, nunca barreira), foco em fotos de pratos, Komandinha em boas-vindas e Wrapped, tokens `--koma-*` sem emojis nem `backdrop-blur` decorativo `[Decisão aprovada]`.
- **Separação Obrigatória dos Ambientes (Regra de Arquitetura e UI):** O aplicativo do consumidor (`/app`) é estritamente isolado de ferramentas de restaurante (`/gestor`), administração KÔMA (`/admin`), gerenciamento de campanhas/QRs (`/admin/campaigns`) e hub interno (`/dev`, exclusivo de desenvolvimento). Proibido exibir botões administrativos, QRs ou Gestor na navegação do consumidor `[Decisão aprovada — Correção Prioritária]`.
- **Identidade visual aprovada do app consumidor:** KÔMI, paleta preta, creme e laranja. Identificadores técnicos e comerciais permanecem canônicos. A Home usa uma faixa compacta Clube KÔMI, em prévia, sem contratação. [Especificação da Etapa 07](design/HOME_CLUBE_KOMI.md). [Revisão final local da Home](design/HOME_REVISAO_FINAL_KOMI.md): dock sem colisão intermediária, prévia direta do Clube e captação consentida em cidade sem catálogo. Nenhuma homologação comercial inferida.

- **Auditoria de 04/12/2026:** filtros mantêm a estrutura da Home, com lista focada na busca e em Quero Provar. A Web recupera cidade, salvos, preferências e tema; conserva a posição da lista ao voltar do cardápio ou alternar abas. [Auditoria interativa, comparativo e proposta de Explorar](design/APP_BENCHMARK.md).

**Fechamento aiqfome (07.1/08):** [decisões, referências e auditoria](design/AIQFOME_FECHAMENTO.md). A Home segue marketplace de restaurantes; o Guia mantém a busca aprofundada. Campanhas aceitam a prova local de imagem integral com CTA independente, sem ativar publicação administrativa. A auditoria preserva o mascote, a prévia estática do Clube e a identidade aprovada. Rappi não iniciado.

## C9 — Validação Comercial e Financeira
- Ver [`VALIDACAO_COMERCIAL.md`](VALIDACAO_COMERCIAL.md). Validação via protótipo navegável no celular + pesquisa de campo, medindo **Resultado Econômico Incremental do Ecossistema** `[Decisão aprovada]`.

## C10 — Arquitetura e Escalabilidade
- **Stack:** Repo independente `koma-b2c` (Turborepo), `Expo` (RN New Arch + Expo Router), `Next.js` (web pública; `vinext` condicionado à compatibilidade real), `React + Vite` (painéis), `FastAPI` + `SQLAlchemy 2.0` + `Alembic` no `Railway Hobby`, **Projeto Supabase #2 físico** (`PostgreSQL 17` + `PostGIS` + `pg_trgm` + `unaccent` + `Supabase Auth`), `Cloudflare R2` (chaves imutáveis), `MapLibre + Protomaps`, `PostHog`, `FCM/APNs` `[Decisão aprovada]`.
- **Proibido provisionar sem gatilho:** Microsserviços, Redis dedicado, H3, `pgvector`, Hono, Cloudflare KV, PITR ($100/mês) ou Railway Pro ($20/mês) `[Decisão aprovada]`.
- **Contratos:** `contracts/b2c-commercial-contract.json` e `contracts/order-attribution-contract.json` (atribuição server-side + snapshot imutável por pedido) `[Decisão aprovada]`.

- **Campanhas da Home KÔMI (C8/C12.03/C12.19):** conteúdo editorial configurável para calendário local, sazonal ou permanente, separado da apresentação Web/Expo e da atribuição de pedidos. Arte, texto, elegibilidade de cidade, janela de vigência e preset são dados versionados; uma campanha não executa código nem define preço, desconto, assinatura ou elegibilidade comercial. Sem conteúdo elegível, a Home segue direto para suas funções comerciais `[Decisão aprovada]`.
- **Campaign Studio da Home:** frente administrativa futura, distinta do KÔMA pela Cidade e de `/admin/campaigns` (QR Codes). Reaproveitar, após validação, a API B2C e armazenamento/CDN já previstos, com ativos imutáveis, revisão e registro auditável. O laboratório local não equivale a publicação remota, homologação comercial ou autorização para publicidade externa `[Roadmap]`.

## C11 — Jurídico, Financeiro e Conformidade
- **Gateways:** Asaas (Pix R$ 1,99 padrão inviabiliza ticket de R$ 15 → `22,27%` total `[Evidência comprovada]`) e Pagar.me são candidatos **não homologados** para B2C; buscar tarifa percentual pura competitiva no Pix `[Pendente de validação]`.
- **Ledger Double-Entry + Pagamentos Presenciais:** Apuração de comissão em pedidos presenciais via fatura periódica/compensação e regras de inadimplência `[Decisão aprovada]`.
- **Clube:** Especificação completa em [`CLUBE.md`](CLUBE.md) `[Pendente de validação jurídica/lojas]`.

## C12, C13 e C14
- **C12 (Tasklist):** [`B2C_TASKLIST.md`](B2C_TASKLIST.md).
- **C13 (Lançamento & Operação 90 dias):** [`PLANO_HOMOLOGACAO.md`](PLANO_HOMOLOGACAO.md).
- **C14 (Roadmap por Gatilhos):** [`ROADMAP.md`](ROADMAP.md).

### Complemento C3/C8 — Home comercial e Quero Provar (Etapa 02)
- A primeira dobra é comercial: lojas e cardápio a um toque. Pedir agora mantém Guia → Aceita pedidos agora; Por ocasião antecipa coleções reais do Guia. Registrar e Pedidos continuam na dock. Clube e preferências mantêm as entradas existentes.
- Quero Provar é intenção global, separada de favoritos e Diário. Home, menu e Guia levam à seção do Perfil, que mostra a cidade e permite remover; todos usam a persistência existente de cada plataforma, sem sincronização entre dispositivos nesta etapa. O retorno não deve alterar cidade, filtros ou rolagem.
- Evidências, limites e acessos: [Etapa 02](design/HOME_ETAPA_02.md). Não representa homologação comercial, publicação ou nova decisão de preço.

**C8 / C12.02 / C12.03 / C12.07 · Vitrine de restaurantes, Etapa 01.** [Notas e evidência](design/HOME_AIQFOME_ETAPA_01.md). A vitrine precede o Clube. Nome e cardápio seguem acessíveis mesmo quando não há compra; horário só aparece com projeção válida. Nenhuma mudança de contrato, do KÔMA PDV ou da condição comercial do Clube.

**C8 / C12.02 · Abertura animada V1.** [Protocolo e fontes da abertura](design/KOMI_ENTRY_V1.md). Experimental, desligada por padrão. Não altera o destino de links/QR, a sessão ou as telas de boas-vindas, login e cadastro.

**C8 / C12.02 · Abertura contínua V2.** [Movimento autoral e encaixe na Home](design/KOMI_ENTRY_V2.md). A V1 preservada em laboratório não é a candidata de integração. Nada habilitado no acesso comum.

**C8 / C12.02 · Abertura V2.1.** [Ajuste de chegada e configuração de destino](design/KOMI_ENTRY_V21.md). Entrada comum, visitantes, QR e links diretos seguem inalterados. Telas de boas-vindas, login e cadastro permanecem fora do PR.

### Home contextual (C6 / C8 / C12.07)
A vitrine comercial permanece inteira e anterior à curadoria. A Home pode mostrar uma única seleção
complementar, explicada por contexto, salvos ou preferências; o Guia contém o catálogo e as ocasiões
completos. [Regras e limites da Home contextual](design/HOME_CONTEXTUAL.md).

## Evolução estratégica — Plataforma de vida gastronômica (16/12/2026)

[Diretriz do fundador] O KÔMI não deve ser vendido como mais um delivery. Integra compra (iFood/aiqfome), diário e favoritos (Letterboxd), identidade de gosto (Beli), curadoria (Spotify), progressão (Strava), coleções (Pinterest), benefícios (Duo Gourmet), descoberta geográfica (Maps) e personalidade (Duolingo). São referências de experiências, não módulos a copiar. Ciclo central: descobrir → desejar (Quero Provar) → experimentar (pedido ou visita) → registrar → conhecer o próprio gosto → receber novas descobertas. O marketplace permanece motor comercial; descoberta e identidade são hipóteses de retenção mesmo sem pedido.

### C0/C3/C6/C7/C8 — Descoberta vertical audiovisual
[Hipótese proposta pelo fundador, pendente de especificação e validação] Estudar uma experiência de deslizar verticalmente inspirada em TikTok/Reels, dedicada à gastronomia local. Conteúdo curto de pratos, bastidores, restaurantes e experiências, vinculado ao catálogo compartilhado, com ações Quero Provar, ver cardápio, visitar/pedir quando elegível e compartilhar. Não inventar disponibilidade, preço ou avaliações. Identificar conteúdo comercial, autoria e restaurantes não parceiros; exigir direitos de uso, consentimento e moderação. Não transformar o feed em barreira à compra, nem incentivar consumo compulsivo. Testar inicialmente conteúdo editorial próprio/autorizado e curadoria determinística por cidade, contexto e preferências; sem upload público, comentários, seguidores, publicidade ou algoritmo de engajamento infinito no MVP aprovado. Vídeo sob demanda, economia de dados, legendas, pausa, acessibilidade e movimento reduzido. Validar custos de armazenamento/CDN e suporte dentro dos tetos existentes antes de provisionar. Não confundir com feed social completo, que permanece roadmap. Estudar entrada em Explorar antes de alterar a dock; decisão de navegação pendente.

### C4/C9 — Comunicação e validação
[Recomendação] Comunicar descobrir, experimentar, registrar e economizar, além de pedir. Testar mensagens como “Sua vida tem sabor” e “Muito além de pedir comida”. Medir retenção D7/D30, ativos sem pedidos, registros, descobertas úteis, conversão Quero Provar→consumo e descoberta→pedido, economia real do Clube, custo de conteúdo e suporte. Não otimizar tempo de tela isoladamente. Coleta mínima e consentida conforme LGPD.

### C8/C12 — Frentes propostas
[Recomendação] Fundação e navegação; marketplace e Guia; diário e identidade; progressão e curadoria; Clube e operação comercial. Usar contratos compartilhados e evitar motores concorrentes. Estudar Diário como destino central, Registrar como ação e Clube como alternativa, sem alterar as cinco abas aprovadas até decisão explícita. Preservar preços, arquitetura, isolamento PDV e escopo MVP vigente. A descoberta vertical é hipótese de laboratório, não promessa comercial nem implementação aprovada.


## Revisao estrategica v2.0
As oito etapas aprovadas estao em [Guia Mestre v2.0](GUIA_MESTRE_B2C_V2.md), com [tasklist por frentes](B2C_TASKLIST_V2.md). Preservam-se contratos e historico C0-C14; divergencias estrategicas seguem a v2 apos integracao.
