# KÔMI · Controle de escala

Revisão de 17/12/2026 · [Guia Mestre v2](GUIA_MESTRE_B2C_V2.md) · [Tasklist v2](B2C_TASKLIST_V2.md) · [Modelo financeiro](MODELO_FINANCEIRO.md)

**Decisão atual.** Manter a experiência em QA com dados sintéticos. A projeção de 40 lojas moderada deixa um déficit mensal de R$ 3.938 sem Clube. Dados do piloto, conversão, suporte e custo de mídia seguem pendentes. Nenhuma hipótese deste documento autoriza contratação, publicação, coleta ou ativação comercial.

## Custos por módulo · F00.03 e F01.01

O teto operacional incremental é R$ 500 por mês, com IA limitada a R$ 50 dentro desse total. O espaço disponível depende das despesas já assumidas. Uma célula em branco significa que falta a medição mensal. Manter os valores ausentes fora de médias e sinalizar o total como incompleto até a conciliação. Para cada lançamento, registrar competência, fonte, cidade, unidade, quantidade, custo unitário e responsável. Usar uma única rubrica para cada despesa.

| Módulo | Medida e evidência necessárias | R$/mês medidos | Responsável |
|---|---|---:|---|
| API, banco e recuperação | Fatura incremental do B2C, armazenamento, cópias e ensaio de restauração | | Engenharia |
| Catálogo, busca e mapa | Consultas, tráfego de mapas, licenças e minutos de curadoria por loja ativa | | Produto e Operação |
| Feed e fotos | GB armazenados, minutos transcodificados e GB entregues por qualidade, incluindo repetição e cache | | Engenharia |
| Moderação e suporte | Minutos por caso × custo por minuto, separando denúncia, recurso, pedido e atendimento | | Operação |
| Métricas e notificações | Volume consentido de eventos, mensagens e retenção de dados por período | | Engenharia |
| IA | Consumo por tarefa e custo de cada execução. Verificar o limite e o caminho determinístico com IA desligada | | Engenharia |
| Clube | Tarifa efetiva de recorrência, disputas e estornos, separadas do processamento de pedidos que cabe ao parceiro | | Financeiro |
| **Total incremental** | **Incompleto. Conferir faturas compartilhadas, rateios e duplicidades** | | Financeiro |

Equipe e marketing têm coluna própria no modelo. Se uma tarefa já estiver incluída na folha, medir o tempo para alocação sem lançar a mesma despesa duas vezes. Os R$ 1.450 de outros custos na projeção moderada de 40 lojas são um saldo agregado sem classificação. Tampouco se conhece a origem de R$ 86,58 da diferença mensal no cenário com Clube. Financeiro deve reconciliar ambos com a composição real antes de adotar esse cenário.

**Mídia de QA.** Na base `2492f01`, o diretório Web `public/renaissance/media` contém três vídeos MP4 com 2.780.652 bytes no total, três cartazes JPEG com 212.145 bytes e três legendas com 686 bytes. Os 2.993.483 bytes descrevem o acervo local. O tráfego por reprodução depende das requisições reais, inclusive parciais, e do cache. Conferência na raiz do repositório com `wc -c apps/web/public/renaissance/media/*`.

## Próximas decisões por etapa

| Etapa | Situação nesta revisão | Evidência para avançar | Responsável |
|---|---|---|---|
| F00.03 · Economia | Aritmética testada | Preencher custos, separar GMV por plano e origem, conciliar estornos, assinaturas e margem incremental do PDV | Financeiro |
| G1 · Produto em QA | Revisão visual e aparelho pendentes | Jornadas Web e Expo, Android físico autorizado por USB, acessibilidade, desempenho e aprovação da navegação | Produto e QA |
| G2 · Distribuição gratuita | Pendente | Catálogo autorizado, identidade, privacidade, moderação, suporte, custos e homologação Web e Android | Produto e Engenharia |
| G3 · Piloto comercial | Pendente | Pesquisa de 25 casas por cidade, adesão real, operação do restaurante, isolamento, pagamento, estorno, conciliação e auditoria | Comercial, Operação e Financeiro |
| G4 · Clube | Apenas prévia | De 15 a 20 parceiros com ofertas reais, três ou mais categorias, ao menos quatro dias na semana, regras das lojas e recorrência homologadas | Comercial e Financeiro |
| G5 · Vídeos da comunidade | Pendente | Direitos, consentimento, bloqueio, denúncia, revisão humana, recurso, custo de mídia e moderação | Conteúdo e Operação |
| G6 · Nova cidade | Pendente | Demanda de campo, cobertura, margem após suporte, capacidade operacional e autorização | Fundador e Operação |

O [roadmap histórico](ROADMAP.md) traz referências de D30 e parceiros por cidade. O Guia v2 deixa a cidade piloto e as novas metas para validação em campo. Publicidade, vouchers, integrações adicionais e infraestrutura paga dependem de decisões próprias.

## Leituras para o piloto autorizado

Registrar por cidade e período, com contagens agregadas. Isolar o tráfego de QA. As definições abaixo são propostas de medição. O [plano de homologação](PLANO_HOMOLOGACAO.md) orienta o acompanhamento diário no piloto e a revisão semanal.

| Pergunta | Indicador | Valor medido |
|---|---|---:|
| O aplicativo ajuda quem ainda não pediu? | Usuários ativos mensais que salvaram ou registraram uma experiência e não concluíram pedido, divididos pelos ativos do mês | |
| A experiência gera retorno? | Pessoas da coorte que voltaram no dia 7 ou no dia 30, divididas pelas pessoas com janela completa para cada dia | |
| A descoberta leva a uma visita? | Salvos com consumo verificado no mesmo local sobre salvos elegíveis. Acompanhar registros pessoais em separado | |
| Quanto custa adquirir um usuário? | Despesa atribuível ao canal orgânico sobre novos usuários ativados pelo canal | |
| O pedido sustenta a operação? | Contribuição líquida de custos variáveis por pedido concluído, separando canal próprio e marketplace por plano | |
| O Clube entrega valor? | Economia efetivamente confirmada nos resgates, receita recorrente por competência e cancelamentos sobre assinantes no início do mês | |
| Há ganho para o ecossistema? | Resultado B2C após equipe e marketing + margem incremental de novas assinaturas PDV − perdas atribuíveis a cancelamento ou redução de plano | |

Comparar coortes com a mesma janela e registrar o denominador. Se o denominador for zero ou a fonte faltar, deixar a taxa em branco. O [plano comercial](VALIDACAO_COMERCIAL.md) orienta a pesquisa e a [especificação do Clube](CLUBE.md) detalha elegibilidade e resgates. Ativar uma frente exige comprovar os critérios correspondentes.

## Decisão de 18/12/2026

A seleção compartilhada e o Almanaque usam processamento local. Nenhum serviço adicional foi contratado. Manter o custo real em aberto e verificar aumento de pacote, memória e tempo de resposta em aparelho antes de extrapolar por cidade. Não registrar os votos em telemetria.
