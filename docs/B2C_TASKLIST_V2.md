# Tasklist KÔMI v2.0 — frentes incrementais
Base documental main 895ecdb; não atribuir percentuais sem auditoria executável. P0 = primeira entrega ou segurança comercial; P1 = expansão após gate. Todas as novas tarefas PENDENTES salvo evidência específica. Responsáveis são papéis propostos, não agentes já alocados.

| ID | Prioridade | Entrega | Dependência | Aceite verificável | Legado |
|---|---|---|---|---|---|
| F00.01 | P0 | Consolidar PR19/20 e inventário de código/assets | — | CI verde, SHA e estado por item; preservar fontes | C12.00–03 |
| F00.02 | P0 | Benchmark 13 apps por mecanismo | — | gravações, limitações, alternativas e teste antes de integrar | C1,C8 |
| F00.03 | P0 | Revisar modelo financeiro e contratos | — | fórmulas reconciliadas, custo por módulo, cenários sem ads/Clube | C2,C9 |
| F01.01 | P0 | Architecture review em paralelo | — | ADR por camada com custo, migração, segurança e benchmark; sem troca automática | C10 |
| F01.02 | P0 | Auth, catálogo e dados isolados | F01.01 | RLS, export/delete, restore, testes cross-tenant sintéticos | C12.05,20 |
| F02.01 | P0 | Protótipos dock C1/C2/C3 | — | pedidos acessíveis, comparação de jornadas, 320–430dp, temas, físico, aprovação | C8 |
| F02.02 | P0 | Shell e design system | F02.01 | tokens, foco, contraste AA, toque 44px, navegação e retorno | C12.02–03 |
| F03.01 | P0 | Biblioteca artística e motion | — | fontes, licenças, manifesto, versões, redução de movimento | C8.02–05 |
| F03.02 | P1 | Coleção inicial e identidade sonora | F03.01,F08.01 | artes individuais, áudio original, cards e aprovação | C3,C8 |
| F04.01 | P0 | Home híbrida e Explorar feed/mapa/coleções | F02.02 | protótipo sintético, compra em um toque, cidade vazia útil, sem duplicação | C12.07 |
| F04.02 | P0 | Guia e perfil restaurante 4 abas | F01.02,F04.01 | estados reais, dados autorizados, busca, retorno, reivindicação | C12.06–07 |
| F05.01 | P0 | Carrinho/pedido autoritativo | F01.02 | divergência 409, idempotência, cancelamento, reconexão | C12.08 |
| F05.02 | P0 | Gateway e ledger | F05.01 | sandbox Pix/cartão/split/estorno, débito=crédito, 0% próprio | C11.17,C12.09 |
| F06.01 | P0 | Perfil, diário, favoritos e Quero Provar | F02.02 | ações distintas, persistência local e protótipo navegável | C12.13 |
| F06.02 | P0 | Identidade sincronizada e privacidade | F01.02,F06.01 | sync, consentimento, exclusão, compartilhamento seguro | C12.13,20 |
| F06.03 | P1 | DNA, afinidade, passaporte, duelos e mapa pessoal | F06.02 | dados suficientes, explicação e testes de privacidade | C3,C6 |
| F07.01 | P0 | Feed editorial vertical e perfis de criadores | F02.02 | mídia autorizada, pausa, legendas, links prato/loja, economia de dados | C3,C7 |
| F07.02 | P0 | Pipeline mídia e moderação | F01.01,F07.01 | custo medido, denúncia/bloqueio, revisão humana, limites upload | C12.19–21 |
| F07.03 | P1 | Seguir, fotos e vídeos de consumidores | F07.02,F06.02 | moderação homologada, privacidade, recurso e antifraude | C3 |
| F08.01 | P1 | Motor insígnias e temporadas | F06.02 | regras versionadas, idempotência, validade, histórico permanente | C12.15 |
| F08.02 | P1 | Rankings, desafios e rotas | F08.01,F05.02 | verificação, anti-replay, qualidade, sem prêmio por gasto | C12.14–15 |
| F09.01 | P1 | Clube benefícios e assinatura | F05.02 | cobertura 15–20 parceiros, recorrência, cancelamento, QR seguro, economia real | C12.11,14 |
| F10.01 | P0 | Gestor independente e onboarding | F01.02,F05.01 | aceitar/recusar, alerta, despacho, claim verificado, isolamento | C5,C12.06 |
| F10.02 | P0 | Bridge PDV | F05.01 | outbox, replay, isolamento, zero alteração contrato PDV | C12.10 |
| F10.03 | P1 | Studio campanhas e atribuição criadores | F07.02 | aprovação, agenda, rollback, atribuição sem comissão canal próprio | C4,C12.19 |
| F11.01 | P0 | Curadoria determinística e analytics | F04.01 | motivos legíveis, consentimento, sem LLM crítico, limites custos | C6,C12.16 |
| F11.02 | P1 | Retrospectiva e recursos premium | F06.02 | dados suficientes, consentimento, custo/receita e regras lojas | C3,C14 |
| F12.01 | P0 | Suporte, moderação e agentes | F01.02 | RBAC, trilha auditável, escalonamento, aprovação crítica | C12.19 |
| F13.01 | P0 | QA Web/Android e regressão | — | CI, Playwright/Jest, aparelho físico, evidências e sem dados reais | C12.21–22 |
| F14.01 | P0 | Web pública e aquisição QR | F04.02,F06.02 | SEO/links, consentimento, QR autorizado, sem instalação forçada | C4,C12.17 |
| F14.02 | P0 | Pesquisa de campo e piloto comercial | F05.02,F10.01,F10.02 | 25 lojas mapeadas/cidade, adesão, pedidos reais autorizados e conciliados | C1.03,C9,C12.23 |
| F14.03 | P0 | Lançamento gratuito | F04.02,F06.02,F07.02,F13.01,F14.01 | Guia/identidade/feed úteis, privacidade, suporte, Android/Web homologados | C12.24 |
| F14.04 | P1 | Expansão por cidade e iOS | F14.02,F14.03 | demanda, cobertura, margem, capacidade suporte e aprovação | C14 |

## Primeira onda (imediata, sem aguardar auditoria geral)
F02.01/F04.01: navegação e Explorar; F06.01: Perfil/Diário; F07.01: feed editorial com mídia local autorizada; F03.01: acervo e tokens. Em paralelo F00.01–03/F01.01/F13.01. Usar contratos compartilhados e fixtures sintéticas; não publicar nem trocar stack sem gate. Integrar fatias pequenas, evitar agentes editando mesmos arquivos; F02 coordena shell e F01 contratos.

## Gates
G0: baseline, CI e contratos; G1: protótipo navegável, acessível e aprovado no aparelho; G2: dados autorizados, auth, privacidade, moderação, custo medido, suporte e Web/Android; G3: piloto comercial com gateway/ledger, operação restaurante, conciliação e isolamento; G4: Clube com cobertura e recorrência; G5: UGC vídeo com moderação e custo; G6: expansão com margem e demanda. Sem metas numéricas novas aprovadas: propor após campo. Métricas D7/D30, ativos sem pedidos, descoberta→salvo→consumo, CAC orgânico, GMV, contribuição/pedido, MRR/churn, custo mídia/moderação/suporte, resultado incremental PDV. Preservar evidências históricas C0–C14.

## Evidência de 18/12/2026 · prévia Renaissance

A leitura abaixo cobre as 33 linhas acima. A coluna central registra o recorte entregue ou estudado. O aceite de cada linha continua sujeito ao critério original. [Produto e arte](design/CADERNO_KOMI.md) · [Decisão técnica](adr/010-renaissance.md) · [Plano e testes](PLANO_HOMOLOGACAO.md).

| Tarefa | Evidência na base de QA | O que falta para o aceite |
|---|---|---|
| F00.01–03 | PRs 20 a 23 integrados. Acervo, 13 referências e verificação de dez cenários | PR 19 segue independente. Revisão visual, aparelho e dados de campo |
| F01.01–02 | ADR 010, catálogo sintético e perfis locais | Medições, autenticação, isolamento, recuperação e sincronização |
| F02.01–02 | Três composições de dock, candidata C, sino e ações contextuais | Alcance, área segura, TalkBack e aprovação |
| F03.01–02 | Cartazes, gravuras, seis insígnias, Caju trimestral, três filmes e sinais sonoros | Alfabeto completo, direitos de distribuição e revisão de arte e áudio |
| F04.01–02 | Vitrine, Mesa a dois, Guia, mapa, coleções e quatro abas da casa | Catálogo autorizado, localização e reivindicação verificadas |
| F05.01–02 | Simulação em loopback, idempotência, conflito, cancelamento e retorno ao Diário | Pagamento, conciliação, estorno e ledger em sandbox |
| F06.01–03 | Diário, Quero Provar, favoritos, passaporte, DNA e escolhas locais | Sincronização, consentimento e validação de privacidade remota |
| F07.01–03 | Feed editorial e Seguindo, bloqueio e denúncia locais | Processamento, análise humana, recurso e proteção contra abuso antes de UGC |
| F08.01–02 | Feira do Sol e edições trimestrais com critérios locais e histórico | Verificação de mérito remoto e prevenção de repetição antes de ranking |
| F09.01 | Clube exibe disponibilidade por cidade e mantém assinatura fechada | Cobertura, recorrência, cancelamento e economia comprovada |
| F10.01–03 | Fronteiras de operação e atribuição preservadas | Gestor, bridge e Studio exigem ensaios independentes |
| F11.01–02 | Regras determinísticas, retrospectiva com PNG Web e texto Expo | Analytics com consentimento e hipótese de receita validada |
| F12.01 | Denúncia e bloqueio no perfil local | Operação de suporte, papéis e trilha de auditoria |
| F13.01 | Testes locais de Web, domínio, Expo e API | Android físico autorizado e revisão visual |
| F14.01–04 | Prévia separada do build de lançamento | QR autorizado, aquisição, piloto, margem, suporte e decisão de lançamento |
