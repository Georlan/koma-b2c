# Especificação Completa do KÔMA Clube (`C5` / `C11`)

## 1. Parâmetros Comerciais Aprovados
- **Preços:** **R$ 19,90/mês** ou **R$ 189,90/ano** (equiv. R$ 15,83/mês; desconto ~20,5%).
- **Mecânica inicial (sem vouchers pré-pagos):** Descontos percentuais em pratos selecionados, **100% financiados pelos restaurantes parceiros** (KÔMA não subsidia descontos).

## 2. Economia do Clube (Exemplo Validado: Prato R$ 30, Custo Variável R$ 18, Desconto 20% → R$ 24)
| Canal / Plano | Preço Vendido | Comissão KÔMA | Tarifa Gateway (Est.) | Receita Líq. Loja | Custo Var. | **Margem Contrib. Loja** |
|---|---:|---:|---:|---:|---:|---:|
| **Canal Próprio (0% + Pix 0,99%)** | R$ 24,00 | R$ 0,00 | R$ 0,24 | R$ 23,76 | R$ 18,00 | **+R$ 5,76 (24,0%)** |
| **Canal Próprio (0% + Cartão 3,99%)** | R$ 24,00 | R$ 0,00 | R$ 0,96 | R$ 23,04 | R$ 18,00 | **+R$ 5,04 (21,0%)** |
| **KÔMA PDV (4% + Pix 0,99%)** | R$ 24,00 | R$ 0,96 | R$ 0,24 | R$ 22,80 | R$ 18,00 | **+R$ 4,80 (20,0%)** |
| **KÔMA PDV (4% + Cartão 3,99%)** | R$ 24,00 | R$ 0,96 | R$ 0,96 | R$ 22,08 | R$ 18,00 | **+R$ 4,08 (17,0%)** |
| **Local Entrada (9% + Pix 0,99%)** | R$ 24,00 | R$ 2,16 | R$ 0,24 | R$ 21,60 | R$ 18,00 | **+R$ 3,60 (15,0%)** |
| **Local Entrada (9% + Cartão 3,99%)** | R$ 24,00 | R$ 2,16 | R$ 0,96 | R$ 20,88 | R$ 18,00 | **+R$ 2,88 (12,0%)** |

> **Regra de sustentabilidade:** O painel do parceiro deve alertar quando um desconto reduzir a margem abaixo do custo estimado, recomendando itens com margem bruta >= 35%–40% (como R$ 18/R$ 30 = 40%).

### Recuperação pelo Consumidor (Ticket médio R$ 43,00)
- **Mensal (R$ 19,90) @ 20% desconto:** Empata com **R$ 99,50** de consumo/mês (`2,3` pedidos); meta de 2x economia (`R$ 39,80`) = **R$ 199,00/mês** (`4,6` pedidos).
- **Anual (R$ 15,83/mês) @ 20% desconto:** Empata com **R$ 79,12/mês** (`1,8` pedidos); meta 2x = **R$ 158,25/mês** (`3,7` pedidos).

## 3. Resolução das 17 Pendências Operacionais e Técnicas do Clube
1. **Validar assinatura ativa:** Token JWT/claim `club_status` consultado em tempo real no Core B2C (`b2c_subscriptions` com `status='active'` e `current_period_end > now()`).
2. **Desconto no marketplace:** Aplicado server-side no cálculo do carrinho mediante `club_offer_id` elegível, gravando `restaurant_discount_cents` no snapshot.
3. **Validação presencial:** QR Code dinâmico HMAC-SHA256 (`jti`, `sub`, `rid`, `offer_id`, `exp` 60–90s) lido pelo operador no Gestor B2C ou PDV.
4. **Impedir resgates duplicados:** Tabela `redeemed_qr_nonces` (`jti PK`, `INSERT ... ON CONFLICT DO NOTHING`) + lock de cota por consumidor/período.
5. **Impedir compartilhamento indevido:** Limite de dispositivos ativos por conta + vínculo do QR ao `consumer_id` autenticado + TTL curto de 60–90s (prints expiram).
6. **Registrar economia efetiva:** Tabela `club_savings_ledger` gravando `normal_price_cents - discounted_price_cents` em cada resgate/pedido concluído.
7. **Cancelamento da assinatura:** Cancelamento interrompe renovação automática; acesso permanece ativo até `current_period_end` (sem estorno automático pós-uso, respeitando direito de arrependimento de 7 dias CDC se não utilizado).
8. **Impedir alteração pós-compra:** Pedido/resgate confirmado grava snapshot imutável da oferta (`club_offer_snapshot_json`); edições futuras do lojista só afetam novos pedidos.
9. **Sobreposição de promoções:** Regra explícita no motor de preços: oferta do Clube **não acumula** com cupom promocional do mesmo item (prevalece o maior benefício único configurado).
10. **Controlar disponibilidade:** Contador atômico (`UPDATE club_offers SET remaining_qty = remaining_qty - 1 WHERE id = :id AND remaining_qty > 0`).
11. **Recusa do restaurante em cumprir benefício:** Botão de reporte no pedido/resgate + trilha de auditoria; reincidência gera suspensão da oferta/parceiro e estorno/compensação conforme contrato B2B.
12. **Separar Clube de fidelidade do PDV:** Desconto do Clube vem de `club_offers` (identificador `KOMA_CLUBE`); fidelidade do PDV Premium é isolada por restaurante (`tenant_loyalty`).
13. **Comissão após descontos:** Calculada sobre `(items_subtotal - restaurant_discount_cents)`, excluindo frete.
14. **Evitar desvio do canal próprio para marketplace:** Canal próprio mantém 0% de comissão; no presencial (QR de mesa/balcão), o resgate do benefício do Clube tem **0% de comissão** se não houve descoberta pelo marketplace (`OWN_CHANNEL_TABLE_QR`).
15. **Margem real do restaurante:** Exibida em simulador nativo na criação da oferta no painel B2C.
16. **Recorrência mensal e anual:** Controlada via webhooks idempotentes do gateway homologado (`invoice.paid`, `subscription.canceled`, `charge.refunded`).
17. **Inadimplência e estorno:** Grace period configurável (ex.: 3 dias com retry); após falha definitiva, `club_status = 'past_due'` bloqueia novos resgates preservando pedidos já confirmados.

## 4. Critério Objetivo de Liberação do Clube no Lançamento
Não liberar clube vazio. Exige simultaneamente: (a) >= 15–20 parceiros ativos com ofertas reais publicadas na cidade piloto; (b) cobertura em >= 3 categorias principais (ex.: lanches/burgers, pizza/massas, marmitas/refeições); (c) ofertas válidas em >= 4 dias da semana; (d) homologação de cobrança recorrente e regras Apple/Google no C11.

## 5. Prévia visual no consumidor KÔMI

A [Etapa 07](design/HOME_CLUBE_KOMI.md) implementa somente a apresentação demonstrativa. A marca visual é Clube KÔMI, sem alterar o contrato ou o identificador. Sem cobrança, resgate ou economia efetiva nesta etapa. Os critérios acima permanecem pendentes de homologação.
