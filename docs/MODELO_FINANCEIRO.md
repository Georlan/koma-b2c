# Modelo financeiro do KÔMI · C2.05 e F00.03

**Com 40 lojas no cenário moderado, o resultado mensal projetado do B2C é de −R$ 3.938 sem o Clube e −R$ 2.045 com o Clube.** A segunda hipótese depende de parceiros, adesão e cobrança homologada. Todas as projeções excluem publicidade e vouchers. O Clube da prévia de QA não gera receita.

Revisão de 17/12/2026 a partir de [2492f01](https://github.com/Georlan/koma-b2c/blob/2492f01/docs/MODELO_FINANCEIRO.md). As dez linhas anteriores subtraíam menos do que a despesa declarada com equipe e marketing. A correção reduz o resultado mensal de cada cenário em R$ 300 a R$ 5.000. A conferência é aritmética. As entradas continuam como hipóteses a validar em [campo](VALIDACAO_COMERCIAL.md).

> **19/12/2026:** novas hipóteses de aquisição e precificação no [plano comercial](PLANO_COMERCIAL_KOMI_KOMA.md) e nos [materiais do Studio](anexos/studio-2026-12-19/README.md). Esta conciliação histórica e suas premissas não foram recalculadas nem adotadas como política de novos contratos.

## Comparação sem Clube e com Clube

Valores mensais em reais. Mantivemos o mesmo GMV de marketplace e a mesma despesa com equipe e marketing nas duas hipóteses de 40 lojas e 1.000 usuários ativos mensais.

| Cenário moderado | GMV | Receita bruta B2C | Antes da equipe | Equipe e marketing | Resultado B2C |
|---|---:|---:|---:|---:|---:|
| Sem Clube | 88.000 | 6.336 | 3.062 | 7.000 | −3.938 |
| Com Clube | 88.000 | 8.602 | 4.955 | 7.000 | −2.045 |

- A diferença projetada é de R$ 2.266 na receita e R$ 1.893 no resultado. Faltam as quantidades de assinantes mensais e anuais e a composição dos R$ 373 de despesa adicional implícita. Aplicar as premissas de 10% e 2,64% aos R$ 2.266 explicaria R$ 286,42. Restariam R$ 86,58 a conciliar.
- Sem Clube, R$ 6.336 equivalem a 7,2% de R$ 88.000. Se os 4% de cancelamentos previstos ainda precisarem ser descontados desse GMV, a base cai para R$ 84.480 e a taxa média implícita sobe para 7,5%. É preciso conferir a base e a participação por plano antes de reproduzir essa receita. Descontar estornos uma segunda vez reduziria indevidamente a base.

## Reconciliação por escala

Valores mensais em reais, sem centavos. MAU indica usuários ativos no mês. Os cenários históricos consideram o Clube. Cons, Mod e Otim indicam conservador, moderado e otimista.

| Lojas / MAU | GMV marketplace | Receita bruta B2C | Margem de contribuição | Outros custos | Antes da equipe | Equipe e marketing | Resultado B2C | Δ PDV | Ecossistema |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 / 250 Mod | 15.000 | 1.593 | 1.133 | 650 | 483 | 3.300 | −2.817 | +85 | −2.732 |
| 20 / 500 Cons | 24.000 | 2.233 | 1.514 | 850 | 664 | 3.500 | −2.836 | −15 | −2.851 |
| 20 / 500 Mod | 32.000 | 3.067 | 2.276 | 850 | 1.426 | 3.500 | −2.074 | +170 | −1.904 |
| 40 / 1.000 Cons | 64.000 | 5.919 | 4.003 | 1.250 | 2.753 | 6.800 | −4.047 | −30 | −4.077 |
| 40 / 1.000 Mod | 88.000 | 8.602 | 6.405 | 1.450 | 4.955 | 7.000 | −2.045 | +324 | −1.721 |
| 40 / 1.000 Otim | 112.000 | 11.426 | 9.143 | 1.450 | 7.693 | 7.000 | +693 | +679 | +1.372 |
| 100 / 5.000 Cons | 200.000 | 18.258 | 13.450 | 2.750 | 10.700 | 10.000 | +700 | +210 | +910 |
| 100 / 5.000 Mod | 260.000 | 26.593 | 21.097 | 3.250 | 17.847 | 10.500 | +7.347 | +819 | +8.166 |
| 100 / 5.000 Otim | 350.000 | 38.368 | 31.711 | 3.250 | 28.461 | 10.500 | +17.961 | +1.599 | +19.560 |
| 300 / 10.000 Mod | 900.000 | 83.409 | 67.647 | 6.400 | 61.247 | 19.000 | +42.247 | +2.572 | +44.819 |

**Como conferir as colunas**

1. Preservamos GMV, receita bruta, margem de contribuição, resultado antes da equipe e despesa com equipe e marketing da base histórica. Faltam os volumes e custos unitários para reconstruir receita e margem de baixo para cima.
2. Outros custos = margem de contribuição − resultado antes da equipe. Esse saldo ainda precisa ser distribuído por módulo. Somá-lo de novo ao custo de infraestrutura geraria dupla contagem.
3. Resultado B2C = antes da equipe − equipe e marketing.
4. Δ PDV = resultado antigo do ecossistema − resultado antigo do B2C. Preservamos essa diferença apenas como hipótese. Para substituí-la, medir margem incremental de novos clientes, perda por redução de plano e cancelamentos atribuíveis ao B2C. Excluir a receita histórica do PDV.
5. Ecossistema = resultado B2C corrigido + Δ PDV.

## Contratos e premissas

O [contrato comercial](../contracts/b2c-commercial-contract.json), a [atribuição dos pedidos](../contracts/order-attribution-contract.json) e a [atribuição das campanhas](../contracts/campaign-attribution-contract.json) mantêm as políticas vigentes.

- O servidor atribui 9% de comissão ao marketplace sem PDV, 4% com PDV e 0% ao canal próprio, inclusive na recompra própria. Origem indeterminada exige revisão manual. Um QR de marketing não determina a comissão.
- A comissão incide sobre o subtotal de itens após descontos do restaurante, sem frete. O estorno integral reverte a comissão inteira e o parcial reverte a parcela correspondente. O GMV mede vendas dos parceiros. A receita do B2C nesta simulação soma comissões e assinaturas por competência.
- O consumidor não paga taxa de serviço. O parceiro financia o desconto e assume o custo do processamento do pedido. O KÔMA assume o processamento das assinaturas. A referência do Clube é R$ 19,90 mensais ou R$ 189,90 anuais. Usar R$ 189,90 ÷ 12 por mês no cálculo e arredondar apenas na apresentação.
- As premissas históricas de 10% para tributos e reserva, 2,64% para processamento do Clube e 4% para cancelamentos ainda exigem validação. A faixa de infraestrutura de R$ 350 a R$ 1.400 mensais é uma hipótese de escala. O teto operacional incremental vigente é **R$ 500/mês, incluindo até R$ 50/mês para IA**. A despesa por módulo segue aberta no [controle de escala](SCALE_UP_TRACKER.md).

## O que os cenários permitem concluir

- Com R$ 43 de base em um pedido concluído e R$ 0,65 de operação, a contribuição estimada é de R$ 2,83 sem PDV e R$ 0,90 com PDV. Cálculo por pedido = base × taxa de comissão × 90% − operação. Na hipótese de 40 lojas moderada, a margem média é R$ 6.405 ÷ 40 = R$ 160,13 por loja, incluindo o Clube.
- A contribuição mensal hipotética por assinante é R$ 19,90 × (1 − 10% − 2,64%) = **R$ 17,38**, antes de suporte e outros custos. No exemplo histórico de R$ 15 com tarifa fixa de R$ 1,99, a carga para o restaurante sem PDV seria 9% + R$ 1,99 ÷ R$ 15 = 22,27%. A tarifa é uma sensibilidade do modelo, sem cotação comercial atual.
- A hipótese antiga de margem de 85% sobre um novo Pocket de R$ 99,90 resulta em R$ 84,92. A perda simulada de R$ 0–200 por mês com 40 lojas continua sem medição. Ambas precisam de evidência de conversão ou perda antes de substituir o Δ PDV.
- Dez lojas moderadas deixam R$ 483 antes da equipe e déficit de R$ 2.817 após essa despesa. Com 100 lojas moderadas, o saldo de R$ 7.347 ainda fica R$ 2.653 abaixo de R$ 10 mil. As faixas anteriores de ponto de equilíbrio, as metas por número de lojas e a estimativa de capital de giro ficam suspensas até haver fluxo de caixa mensal, custos por faixa e dados do piloto.

Execute `python3 tests/validate_financial_model.py` na raiz para conferir as tabelas. O teste cobre as identidades aritméticas e a preservação dos deltas históricos, sem homologar demanda, tributação, preços ou margem real.

## Registro de 18/12/2026

A verificação local de dez cenários passou novamente. A Mesa a dois usa o catálogo já carregado. Uma rodada, uma coincidência e um registro no Diário não contam como GMV, conversão paga ou novo assinante. Manter as premissas comerciais até obter evidência de campo.
