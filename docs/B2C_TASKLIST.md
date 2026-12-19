# Tasklist Canônica Integral — KÔMI (`C0–C14`)

> **Estados válidos:** `DIRETRIZ DEFINIDA` · `ESPECIFICADO` · `EM DESENVOLVIMENTO` · `IMPLEMENTADO` · `TESTADO` · `INTEGRADO` · `PUBLICADO` · `HOMOLOGADO` · `BLOQUEADO` · `PENDENTE` · `ROADMAP`.

**C3, C6, C7 e C8:** [auditoria interativa e benchmarking](design/APP_BENCHMARK.md) com aplicação por página, separação de ações de identidade, curadoria determinística e proposta de eventos. A coleta de eventos, Explorar incremental e o aceite do protótipo seguem seus próprios critérios de entrega.

## 1. Descoberta, Estratégia e Contratos (`C1`–`C11`)

| ID | Bloco | Objetivo | Prior. | Resp. | Dep. | Critério de Aceitação | Teste / Evidência | Est. | Estado | Bloqueador |
|---|---|---|---|---|---|---|---|---|---|---|
| **C1.01** | C1 | Consolidar pesquisa competitiva | P0 | Fundador | — | Relatório C1 + C10.1 integrados ao Guia v1.0 | `docs/GUIA_MESTRE_B2C.md` | 1d | **ESPECIFICADO** | — |
| **C1.02** | C1 | Corrigir comparativo aiqfome + GrandChef | P0 | Fundador | C1.01 | Diferenciais ajustados p/ custo + operação nativa | `docs/GUIA_MESTRE_B2C.md` | 0,5d | **ESPECIFICADO** | — |
| **C1.03** | C1 | Validar Limoeiro vs Russas em campo | P0 | Fundador | C1.01 | 25 lojas mapeadas/cidade + 15 fundadores aderentes | Planilha de campo (`C9`) | 5d | **PENDENTE** | Pesquisa presencial |
| **C1.04** | C1 | Busca INPI, domínios, lojas e `@handles` | P0 | Fundador | C1.01 | Busca oficial Classes 9/35/42/43 p/ `KÔMA Local/Clube/Mesa` | Protocolo busca INPI | 2d | **PENDENTE** | Acesso INPI/jurídico |
| **C2.01** | C2 | Preservar 0% comissão no canal próprio | P0 | Backend | — | Contrato garante `own_channel_commission_rate = 0.0` | `tests/validate_contracts.py` | 0,5d | **ESPECIFICADO** | — |
| **C2.02** | C2 | Fronteira comercial B2B vs B2C | P0 | Fundador | C2.01 | Matriz explícita Local Entrada vs Pocket/Pro/Premium | `docs/ANTI_CANIBALIZACAO.md` | 1d | **ESPECIFICADO** | — |
| **C2.03** | C2 | Validar mensalidade R$ 0 + 9% (vs R$ 39,90/59,90) | P0 | Fundador | C2.02 | Preços aprovados formalizados em `b2c-commercial-contract.json` | `contracts/b2c-commercial-contract.json` | 0,5d | **DIRETRIZ DEFINIDA** | — |
| **C2.04** | C2 | Definir incentivo de upgrade p/ PDV | P0 | Fundador | C2.02 | Break-even `R$ 1.998` + migração sem recadastro | `docs/ANTI_CANIBALIZACAO.md` | 0,5d | **ESPECIFICADO** | — |
| **C2.05** | C2 | Recalcular modelo financeiro sem Ads/Vouchers | P0 | FinOps | C2.03 | Simulação 10–300 lojas e 500–10k MAU validada | `docs/MODELO_FINANCEIRO.md` | 1d | **ESPECIFICADO** | Dados reais C9 |
| **C2.06** | C2 | Proteger contratos históricos e Founders PDV | P0 | Backend | — | Zero alteração em `sistema-gourmet-bistro/product-contract.json` | Diff limpo no repo PDV | 0,5d | **DIRETRIZ DEFINIDA** | — |
| **C5.01** | C5 | Catálogo único p/ clientes PDV | P0 | Backend | C10.13 | Sync unidirecional PDV → B2C via Outbox | Teste contrato Bridge | 2d | **PENDENTE** | Fase 1 C12 |
| **C5.02** | C5 | Delimitar Gestor de Pedidos sem PDV | P0 | Web/Ops | C2.02 | Sem caixa, mesas, KDS, fiscal ou white-label PDV | Checklist UI/API | 1d | **ESPECIFICADO** | — |
| **C5.03** | C5 | Jornada de upgrade B2C → PDV sem recadastro | P1 | Backend | C5.01 | Exportação/importação de catálogo B2C p/ PDV | Teste E2E migração | 3d | **PENDENTE** | C12.06 |
| **C5.04** | C5 | Condições de fundadores com mensalidade R$ 0 | P0 | Fundador | C1.03 | Contrapartidas definidas (QR mesa + benefício Clube) | `docs/VALIDACAO_COMERCIAL.md` | 1d | **PENDENTE** | C1.03 |
| **C9.01–C9.05** | C9 | Validação comercial (Clube, lojas, downgrade, cobertura, incrementalidade) | P1 | Fundador | C12.03 | Protótipo testado com usuários e donos na cidade piloto | Relatório C9 | 7d | **PENDENTE** | Protótipo C12.03 |
| **C10.11** | C10 | Especificar atribuição de origem server-side | P0 | Backend | — | 7 origens + regras de `0%` vs comissionável | `contracts/order-attribution-contract.json` | 1d | **ESPECIFICADO** | — |
| **C10.12** | C10 | Definir snapshot comercial imutável por pedido | P0 | Backend | C10.11 | 13 campos obrigatórios imutáveis no ledger | `contracts/order-attribution-contract.json` | 1d | **ESPECIFICADO** | — |
| **C10.13** | C10 | Proteger cardápio e checkout atual do PDV | P0 | QA/Infra | — | URL, login, comissão 0% e pool PDV intactos | Smoke PDV + ID 6 | 1d | **DIRETRIZ DEFINIDA** | — |
| **C11.16** | C11 | Formalizar minutas e regras de atribuição | P0 | Fundador | C10.11 | Minutas consumidor, parceiro, Clube e LGPD | Revisão jurídica | 5d | **PENDENTE** | Advogado/Contador |
| **C11.17** | C11 | Homologar gateway (Pix/Cartão/Split/Estorno/Presencial) | P0 | Backend | C11.16 | Sandbox aprovado c/ tarifa viável para R$ 15–60 | Evidência sandbox | 5d | **PENDENTE** | Cotação gateway |
| **C11.18** | C11 | Validar tributação e centro de custos | P0 | Fundador | C2.05 | Fator R, Simples e split contábil validados | Parecer contador | 3d | **PENDENTE** | Contador |

## 2. Desenvolvimento e Homologação (`C12.00`–`C12.40`)

| ID | Objetivo | Prior. | Resp. | Dep. | Critério / Teste / Evidência | Estado |
|---|---|---|---|---|---|---|
| **C12.00** | Guia Mestre v1.0 canônico + contratos locais | P0 | CTO/Equipe | — | `docs/GUIA_MESTRE_B2C.md` + `tests/validate_contracts.py` verdes | **IMPLEMENTADO** |
| **C12.01** | Repositório `koma-b2c` (Turborepo) e template Expo/Next | P0 | Mobile/Web | C12.00 | Monorepo inicializado com lint/typecheck/CI | **IMPLEMENTADO** *(local)* |
| **C12.02** | Design system `--koma-*` (claro/escuro, sem emojis) | P0 | Mobile | C12.01 | Tokens KÔMI preto/creme/laranja e wordmark por tema no primeiro desenho Web; compatibilidade com `--koma-*` e PDV | **IMPLEMENTADO** *(local)* |
| **C12.03** | Protótipo navegável 5 abas (dados sintéticos) | P1 | Mobile/Web | C12.02 | Dock única (círculo e recorte em SVG), sequência completa e interrupção; Home compacta com filtros estáveis, retorno do cardápio, reposição de rolagem, temas e Clube em prévia. Ver [notas de descoberta e dock](design/HOME_DESCOBERTA_KOMI.md). | **TESTADO** *(local; Chromium 360/390 dp, claro/escuro e movimento reduzido; Jest Expo; aceite visual e aparelho físico pendentes)* |
| **C12.04** | Validação do protótipo (C9) | P1 | Fundador | C12.03 | Feedback real documentado | **PENDENTE** |
| **C12.05** | Banco Supabase #2, PostGIS, Supabase Auth e LGPD | P0 | Backend | C12.01 | Migrations + testes RLS/export/delete | **PENDENTE** |
| **C12.06** | Catálogo amplo e Gestor de Pedidos Web/PWA (Fluxo B) | P0 | Web/Ops | C12.05 | Aceite/recusa, alerta sonoro, status, impressão manual | **PENDENTE** |
| **C12.07** | Busca (`PostGIS` + `pg_trgm` + `unaccent`), mapa MapLibre e descoberta | P0 | Backend/Mob | C12.05 | Busca de loja na Home; pratos, ocasiões e recortes pessoais no Guia de demonstração; P95 < 50ms em 10k itens + mapa Protomaps R2 continuam pendentes | **PENDENTE** |
| **C12.08** | Carrinho e motor de pedidos (validação autoritativa pré-Pix) | P0 | Backend | C12.05 | Rejeita `409` em preço/horário/estoque divergente | **PENDENTE** |
| **C12.09** | Pagamentos, comissões e ledger double-entry | P0 | Backend | C11.17 | `SUM(DEBIT)=SUM(CREDIT)` + estorno + presencial | **PENDENTE** |
| **C12.10** | Integração B2B2C (`B2CBridgeAdapter` + Outbox/CB/DLQ) | P0 | Backend | C12.08 | Zero impacto no `DB_POOL_SIZE=4` do PDV | **PENDENTE** |
| **C12.11** | Clube KÔMI e assinaturas (mensal R$ 19,90 / anual R$ 189,90) | P0 | Backend/Mob | C12.09 | Faixa e painel com 7 estados demonstrativos verificados em Chromium. Contraste da faixa mantido durante a transição. Ver [prévia visual](design/HOME_CLUBE_KOMI.md); as 17 regras de `docs/CLUBE.md`, backend e homologação continuam pendentes | **PENDENTE** |
| **C12.12** | Reservas simples e agendamentos (vouchers em tarefa separada) | P1 | Backend | C12.08 | Lock transacional anti-double-booking | **PENDENTE** |
| **C12.13** | Perfil público (gastos privados), 4 favoritos, diário e Quero Provar | P0 | Mobile/Web | C12.05 | Quero Provar, diário, Já provei e favoritos funcionais no protótipo Web/Expo. Perfil público, sincronização da identidade e validação LGPD pendentes. | **PENDENTE** |
| **C12.14** | Verificação de consumo (QR dinâmico HMAC + replay protection) | P0 | Backend/Mob | C12.11 | Bloqueia replay, expirado, adulterado e cross-tenant | **PENDENTE** |
| **C12.15** | Rankings oficiais (só verificadas), desafios e conquistas | P1 | Backend/Mob | C12.14 | Critério especificado no benchmark. Ranking oficial depende de avaliação associada a consumo comprovado. | **PENDENTE** |
| **C12.16** | IA bastidores (teto R$ 50/mês + fallback determinístico) | P1 | Backend | C12.07 | Hard cutoff em R$ 50 sem quebrar busca/checkout | **PENDENTE** |
| **C12.17** | Web pública SSR/SEO (`Next.js`/`vinext`), OG tags e deep links | P0 | Web | C12.06 | Compra web sem app e Universal/App Links | **PENDENTE** |
| **C12.18** | Notificações (`FCM`/`APNs` + `Amazon SES`) | P1 | Backend/Mob | C12.08 | Push de status e alertas opt-in | **PENDENTE** |
| **C12.19** | Super Admin B2C (moderação, parceiros, conciliação, suporte) | P0 | Web/Ops | C12.09 | Ações auditadas com motivo obrigatório. Campaign Studio da Home: prévia, versões, agenda, publicação/pausa e rollback; separado dos QRs. [Gates](ROADMAP.md) | **PENDENTE** |
| **C12.20** | Segurança, LGPD (export/delete) e teste de backup/restauração | P0 | QA/Infra | C12.05 | Restore testado em clone + zero PII em logs | **PENDENTE** |
| **C12.21** | Desempenho (Android entrada, `FlashList v2`, resize R2) | P0 | QA/Infra | C12.03 | Prevenção de deslocamento no filtro, imagens opcionais com espaço reservado e movimento reduzido testados na Web. 60 fps no Android e payload R2 ainda pendentes. | **PENDENTE** |
| **C12.22** | Homologação Android, iOS (EAS/TestFlight) e Web | P0 | QA/Infra | C12.21 | Builds assinados + aprovação Apple/Google | **PENDENTE** |
| **C12.23** | Piloto comercial fechado na cidade validada | P0 | Fundador | C12.22 | 15–20 lojas reais + fluxo completo validado | **PENDENTE** |
| **C12.24** | Aprovação final de lançamento público (`C13`) | P0 | Fundador | C12.23 | Todos os gates C13 verdes | **PENDENTE** |
| **C12.25–C12.40** | Complementares: atribuição (`25`), extrato comissões (`26`), opt-in cardápio PDV (`27`), regressão PDV (`28`), monitor canibalização (`29`), Gestor (`30`), alertas/impressão manual (`31`), onboarding (`32`), upgrade PDV (`33`), sync nativa (`34`), API externa futura (`35` ROADMAP), custo/pedido (`36`), créditos Ads (`37` ROADMAP), mensal/anual (`38`), precificação versionada (`39`), zero SDKs Ads no MVP (`40`) | P0/P1 | Equipe | — | Cobertos nas entregas C12.06–C12.20; `C12.35` e `C12.37` marcados como `ROADMAP` | **ESPECIFICADO** / **ROADMAP** |

## 3. Aquisição Física — KÔMA pela Cidade (`C4.20`–`C4.29`, v1.1)

| ID | Bloco | Objetivo | Prior. | Resp. | Dep. | Critério de Aceitação / Evidência | Estado |
|---|---|---|---|---|---|---|---|
| **C4.20** | C4 | Estratégia KÔMA pela Cidade (`KÔMA Campaigns`) | P0 | Fundador/Mkt | — | 6 campanhas, 4 jornadas de landing e separação de comissão formalizadas | **ESPECIFICADO** |
| **C4.21** | C4/C10 | Gerenciador próprio de QR Codes editáveis | P0 | Backend/Web | C12.01 | CRUD campanhas/QRs, lote, allowlist anti-open-redirect, SVG/PNG por software | **IMPLEMENTADO** *(local)* |
| **C4.22** | C4/C8 | 4 Landing pages (Consumidor, Parceiro, PDV, Clube) | P0 | Web/Ops | C4.21 | `/para-voce`, `/parceiros`, `/pdv`, `/clube` + captura de lead testada | **IMPLEMENTADO** *(local)* |
| **C4.23** | C4/C8 | Coleção original de materiais do Komandinha (6 formatos) | P1 | Mkt/Design | C4.21 | 6 artes SVG com QR funcional inserido por software + zona de silêncio | **IMPLEMENTADO** *(local)* |
| **C4.24** | C4/C9 | Experimento de distribuição física (30 peças, 14–30d) | P1 | Fundador | C4.23 | Plano de distribuição e roteiro semanal (sem impressão/colagem sem aval) | **ESPECIFICADO** |
| **C4.25** | C4/C11 | Integração de leads ao funil comercial c/ LGPD | P0 | Backend/Web | C4.22 | Deduplicação, consentimento, exclusão e zero exposição de contatos | **IMPLEMENTADO** *(local)* |
| **C4.26** | C4/C9 | Analytics (`campaign_*`), conversão e CAC | P1 | Web/QA | C4.21 | Eventos `campaign_*` diferenciando acesso bruto vs lead válido | **ESPECIFICADO** |
| **C4.27** | C4 | Reaproveitamento dos QR Codes após lançamento | P1 | Web/Ops | C4.21 | Alteração de destino preservando histórico e ID público estável | **IMPLEMENTADO** *(local)* |
| **C4.28** | C4/C10/C11 | Segurança e privacidade das campanhas | P0 | QA/Infra | C4.21 | HTTPS, allowlist, rate limit, sem geolocalização precisa de consumidor | **IMPLEMENTADO** *(local)* |
| **C4.29** | C4/C13 | Homologação física e digital dos materiais | P0 | QA/Ops | C4.23 | Teste leitura Android/iOS em distâncias e iluminação antes da gráfica | **PENDENTE** |

## 4. Separação Obrigatória dos Ambientes (Regra de Arquitetura e UI)

| ID | Bloco | Objetivo | Prior. | Resp. | Dep. | Critério de Aceitação / Evidência | Estado |
|---|---|---|---|---|---|---|---|
| **C8.01** | C8/C10 | Separar `/app`, `/gestor`, `/admin`, `/admin/campaigns` e `/dev` (dev-only) | P0 | Web/Backend | C12.03 | Home `/app` limpa, restaurantes visíveis em `360x800`, tema no Perfil, auth server-side + isolamento cross-tenant (`401`/`403`) em `/api/gestor/*` e `/api/admin/*`, suítes Playwright E2E/Visual/Axe e Jest Expo verdes | **TESTADO** *(web/api/jest; nativo PENDENTE)* |
| **C8.02** | C8 | Motion Design System + fatia vertical 10 etapas (Home → Cardápio → `DishDetail` → `FloatingCart` → `PaymentConfirmation`) | P0 | Web/Mobile | C8.01 | `docs/design/MOTION_SYSTEM.md`, componentes autorais, vídeo contínuo da jornada e suíte Playwright + `axe-core` verde | **TESTADO** *(web/api/jest; nativo PENDENTE)* |
| **C8.03** | C8/C12.02 | Reconstruir a abertura animada do KÔMA Local com a pixel art original | P1 | Design/Motion + Web/Mobile | C8.02 / C12.02 | Três conceitos, revisão visual iterativa e validação técnica; prévia sem ativação padrão; [evidências](design/ABERTURA_REVISAO.md) | **EM REVISÃO VISUAL** |
| **C8.04** | C8/C12.02 | Refinar a assinatura animada com o Komandinha pixelado original | P1 | Design/Motion + Web/Mobile | C8.03 / C12.02 | R11 usa os sprites oficiais e a revelação integral da Home sem sobrepor Pular; [evidências](design/ABERTURA_PIXEL_R11.md) | **EM REVISÃO VISUAL** |
| **C8.05** | C8/C12.02/C12.03/C12.07/C12.11 | Refinar a Home do KÔMI e preparar a apresentação do Clube | P1 | Design + Web/Mobile | C8.04 / C12.03 | Faixa única com prévia direta, miniaturas com símbolo de fallback, dock sem colisão no trânsito e cidade vazia com captação. [Revisão final da Home](design/HOME_REVISAO_FINAL_KOMI.md). | **TESTADO** *(local, sem homologação do Clube)* |

**Evidência da Etapa 02 (C8 / C12.02 / C12.03 / C12.07 / C12.13).** [Home e Quero Provar](design/HOME_ETAPA_02.md): três atalhos, retorno ao contexto anterior e salvos globais no Perfil do protótipo. Sem promoção de status de identidade, catálogo real, pagamentos, app físico ou Clube.

**Evidência da Etapa 03 (C8 / C12.02 / C12.03 / C12.21).** [Motion Lab e acabamento](design/MOTION_SYSTEM.md#4-kômi-motion-lab--etapas-021-e-03): comprovados localmente no recorte, 71 casos Web e 54 Expo, sem alteração comercial. Os 4 saltos do recorte Web pertencem ao mesmo teste de avatar exclusivo de 360 × 800, que foi executado no tamanho previsto. Falta perfil de desempenho em aparelhos físicos, incluindo Android modesto e iOS; gravação a 30 fps não altera o estado de homologação.

**Etapas 03.1–03.2, PR #8 (C8 / C12.02 / C12.03 / C12.21).** [Regressões e estudos de movimento](design/MOTION_SYSTEM.md#5-etapa-031--regressões-e-continuidade): painel do Clube e viewport de 320 corrigidos sem ocultar overflow geral, paleta alinhada ao consumidor, cabeçalho e foco preservados no cardápio. As três propostas animadas do Clube estão **EM REVISÃO VISUAL** no Lab e não alteram a situação de cobertura ou assinatura. O desempenho físico e a homologação das lojas de aplicativos permanecem abertos.

**Home, GPS e campanhas (C12.03 / C12.07 / C12.21).** [Separação entre cidade e entrega](design/HOME_LOCALIZACAO.md), ordenação opt-in por proximidade com catálogo sintético, e carrossel público manual por gesto ou indicador. Não equivale a cobertura ou homologação física.
**C12.03 / C12.21 · Carrossel Android.** [Diagnóstico e teste de gesto](design/HOME_CARROSSEL_ANDROID.md): gesto horizontal nativo, rolagem vertical preservada e avanço automático protegido durante o toque.

**Benchmark aiqfome, Etapa 01 (C8 / C12.02 / C12.03 / C12.07).** [Limpeza da Home e disponibilidade](design/HOME_AIQFOME_ETAPA_01.md): primeira loja adiantada, Clube abaixo da lista, feedback conservador, horários explícitos apenas na bancada quando a projeção é confiável. Implementado e testado no protótipo Web; a integração com catálogo real e a homologação do aplicativo instalado seguem abertas. Subtela do restaurante ainda não iniciada.

**C8 / C12.02 / C12.03 / C12.06 / C12.07 / C12.08 · Etapas 01.1 e 02.** [Estados e subtela do restaurante](design/RESTAURANTE_AIQFOME_ETAPA_02.md): estado claro e independente de cor, cabeçalho compacto, informação comercial opcional, busca de cardápio e continuidade entre produto e cardápio. Protótipo sintético; disponibilidade de produção, catálogo real, pedidos comerciais e APK distribuível não foram homologados.

**C8 / C12.03 / C12.06 / C12.07 / C12.21 · aiqfome 03.** [Transições e continuidade do restaurante](design/RESTAURANTE_AIQFOME_ETAPA_03.md): entrada lateral leve, retorno por nível conservando o contexto e laboratório de carregamento. Catálogo comercial e aparelho físico não homologados.

**C8 / C12.03 / C12.06 / C12.07 / C12.21 · aiqfome: acabamento e busca.** [Etapas 03.1 e 04](design/BUSCA_AIQFOME_ETAPA_04.md). Busca determinística do protótipo com modos Restaurantes/Pratos, recorte de cidade e sinais de disponibilidade. PostGIS, catálogo real, homologação comercial, filtros avançados e benchmarking Rappi seguem separados.

**C8 / C12.03 / C12.06 / C12.07 / C12.21 · aiqfome 04.1 e 05.** [Acabamento de busca e filtros](design/FILTROS_AIQFOME_ETAPA_05.md): linhas compactas de busca, filtros principais reversíveis e painel avançado do Guia. Estado aplicado e rascunho separados, com contagem derivada. Não altera estados de homologação física, catálogo remoto ou Rappi.

**C8 / C12.02 / C12.03 / C12.07 · aiqfome 05.1.** [Acabamento incremental](design/FILTROS_AIQFOME_ETAPA_05.md#etapa-051--correções-verificáveis): remoção individual no rascunho, realce de toque da marca e resultado único em largura integral. Sem homologação física, catálogo comercial ou mudança de produto.

**C8 / C12.02 / C12.03 / C12.21 · aiqfome 06.** [Campanhas e Motion Lab](design/CAMPANHAS_AIQFOME_ETAPA_06.md): duas geometrias na bancada, três composições compartilhadas entre Web e Expo, altura e controle preservados. Protótipo verificado em Web e testes Expo; física, desempenho de Android/iOS e publicação permanecem pendentes.

**C8 / C12.02 / C12.03 / C12.19 / C12.21 · aiqfome 06.1.** [Campanhas configuráveis](design/CAMPANHAS_AIQFOME_ETAPA_06.md): contrato v1 compartilhado, importação local de arte, janela, cidade, fallback e pausa. Home Web sem banner manteve a entrada no cardápio; 14 cenários Web focados/visuais e 110 testes Expo passaram. C12.19 permanece pendente: nenhuma gestão remota, publicação de campanha, cobrança ou homologação física.

**C8 / C12.02 / C12.03 / C12.21 · aiqfome 07.** [Símbolos e microinterações](design/SIMBOLOS_AIQFOME_ETAPA_07.md): Servir à mesa, Quero Provar confirmado, aviso de recibo sintético, busca vazia e toque, com comparação em bancada. Não promove homologação do Clube, Android/iOS físicos ou desempenho de campo. [Auditoria de fechamento 08](design/AIQFOME_FECHAMENTO.md) registra correções, validação e limites.

**C8 / C12.02 / C12.03 / C12.19 / C12.21 · aiqfome 07.1 e 08.** [Fechamento auditado](design/AIQFOME_FECHAMENTO.md): busca e vazio coerentes entre superfícies, Clube que distingue prévia de membro de QA, moldura refinada e arte integral em bancada. Não equivale a disponibilidade comercial, publicação remota ou homologação física.

**C8 / C12.02 · Abertura animada V1.** [GIF aprovado, laboratório e integração de QA](design/KOMI_ENTRY_V1.md). Sem publicação, merge ou ativação no acesso comum.

**C8 / C12.02 · Revisão da abertura V2.** [Camadas, ritmo e encaixe no cabeçalho real](design/KOMI_ENTRY_V2.md), experimental. Exportação de 60 fps não equivale a desempenho homologado no aparelho.

**C8 / C12.02 · Refinamento artístico V2.1.** [Diagnóstico, alternativas e QA](design/KOMI_ENTRY_V21.md). A direção V2 foi aprovada para experimentar; V2.1 não está homologada para produção.

**C6 / C8 / C12.07 · Home contextual.** [Refinamento inspirado no Spotify](design/HOME_CONTEXTUAL.md):
lista comercial completa, uma seleção determinística complementar em Web/Expo, motivo e disponibilidade
explícitos; catálogo completo e ocasiões no Guia. **IMPLEMENTADO em protótipo sintético**;
não homologa catálogo real, dados pessoais ou publicação.


**19/12 · Diretriz global (C0/C1/C3/C9).** Ver [KÔMI global e matriz de validação](KOMI_PRODUTO_GLOBAL.md): núcleo de descoberta e memória independente da operação local; comparar piloto enxuto, metrópole e viagem como testes distintos. Não promover proposta de monetização a contrato, cobrança ou cobertura homologada.
