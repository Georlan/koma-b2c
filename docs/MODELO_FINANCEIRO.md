# Modelo Financeiro Consolidado (`C2.05` — Sem Publicidade e Sem Vouchers)

> **Classificação:** `[Hipótese]` / `[Pendente de validação]`. Não contabiliza GMV como receita, não contabiliza assinatura anual antecipada como lucro integral do mês (competência = `R$ 189,90 ÷ 12 = R$ 15,83/mês`) e não contabiliza MRR histórico do PDV como lucro líquido do B2C.

## 1. Premissas de Modelagem
- **Comissões:** `9%` (`Local Entrada`), `4%` (`Clientes KÔMA PDV`), `0%` (`Canal Próprio` — excluído do GMV comissionável).
- **KÔMA Clube:** `R$ 19,90/mês` (mensal) e `R$ 15,83/mês` (competência anual de `R$ 189,90`).
- **Impostos & Reserva:** `10%` sobre Receita Bruta B2C (Simples Anexo III `6%` c/ Fator R >= 28% + reserva contingência) + `2,64%` de gateway sobre assinaturas do Clube.
- **Cancelamentos/Estornos:** `4%` de perda sobre GMV bruto.
- **Tarifas de pedidos:** absorvidas pelo restaurante. **Infra C10.1:** R$ 350 → R$ 1.400/mês.

## 2. Projeção por Escala (Conservador / Moderado / Otimista — Sem Ads e Sem Vouchers)

| Cenário & Escala | GMV Mkt/mês | Rec. B2C Bruta | Margem Contrib. | Antes Equipe | Equipe + Mkt | **Res. Líq. B2C** | **Res. Ecossistema (+PDV líq. - Downgrade)** |
|---|---:|---:|---:|---:|---:|---:|---:|
| **10 lojas / 250 MAU (Mod)** | R$ 15.000 | R$ 1.593 | R$ 1.133 | +R$ 483 | R$ 3.300 | -R$ 2.517 | -R$ 2.432 |
| **20 lojas / 500 MAU (Cons)** | R$ 24.000 | R$ 2.233 | R$ 1.514 | +R$ 664 | R$ 3.500 | -R$ 2.336 | -R$ 2.351 |
| **20 lojas / 500 MAU (Mod)** | R$ 32.000 | R$ 3.067 | R$ 2.276 | +R$ 1.426 | R$ 3.500 | -R$ 1.574 | -R$ 1.404 |
| **40 lojas / 1.000 MAU (Cons)** | R$ 64.000 | R$ 5.919 | R$ 4.003 | +R$ 2.753 | R$ 6.800 | -R$ 3.247 | -R$ 3.277 |
| **40 lojas / 1.000 MAU (Mod — Ref)** | R$ 88.000 | R$ 8.602 | R$ 6.405 | +R$ 4.955 | R$ 7.000 | **-R$ 1.045** | **-R$ 721** |
| **40 lojas / 1.000 MAU (Otim)** | R$ 112.000 | R$ 11.426 | R$ 9.143 | +R$ 7.693 | R$ 7.000 | **+R$ 1.693** | **+R$ 2.372** |
| **100 lojas / 5.000 MAU (Cons)** | R$ 200.000 | R$ 18.258 | R$ 13.450 | +R$ 10.700 | R$ 10.000 | +R$ 2.700 | +R$ 2.910 |
| **100 lojas / 5.000 MAU (Mod)** | R$ 260.000 | R$ 26.593 | R$ 21.097 | +R$ 17.847 | R$ 10.500 | **+R$ 9.847** | **+R$ 10.666** |
| **100 lojas / 5.000 MAU (Otim)** | R$ 350.000 | R$ 38.368 | R$ 31.711 | +R$ 28.461 | R$ 10.500 | +R$ 20.461 | +R$ 22.060 |
| **300 lojas / 10.000 MAU (Mod)** | R$ 900.000 | R$ 83.409 | R$ 67.647 | +R$ 61.247 | R$ 19.000 | **+R$ 47.247** | **+R$ 49.819** |

## 3. Indicadores Obrigatórios (`C2.05`)
1. **Ponto de equilíbrio de caixa (sem pró-labore/equipe fixa):** `~10 lojas ativas` (`~R$ 15.000` GMV comissionável).
2. **Ponto de equilíbrio econômico integral (com R$ 6.000/mês equipe):** `~50–60 lojas ativas` (`~1.500–2.000 MAU`, `~R$ 110k–130k` GMV comissionável no cenário Moderado).
3. **Margem por pedido (ticket R$ 43,00, ops R$ 0,65):** `Local 9%` = **+R$ 2,83** · `PDV 4%` = **+R$ 0,90**.
4. **Margem por restaurante ativo (40 lojas Mod):** ~**R$ 160/mês** de margem de contribuição média.
5. **Margem por assinante Clube (`R$ 19,90`):** **+R$ 17,39/mês** (após 10% imp/res + 2,64% gateway).
6. **Receita perdida por canibalização simulada:** R$ 0–200/mês em 40 lojas (mitigada por `C5.02`).
7. **Contribuição incremental novos clientes PDV:** R$ 84,92/mês de margem por novo `Pocket` (`85%` de `R$ 99,90`).
8. **Necessidade de capital de giro:** **R$ 12.000–18.000** para cobrir os primeiros 4–6 meses de folha parcial antes do break-even de 50–60 lojas (reduzida se houver vendas anuais do Clube `R$ 189,90`).
9. **Cenário sem Clube inicialmente (40 lojas Mod):** Receita cai de `R$ 8.602` para `R$ 6.336`; resultado antes da equipe cai para `+R$ 3.062` (exige ~70–80 lojas sem Clube para pagar R$ 6k de equipe).
10. **Sensibilidade a taxas financeiras:** Se Pix tiver tarifa fixa de `R$ 1,99` (Asaas padrão) absorvida no pedido de R$ 15, o custo efetivo ao restaurante sobe para `22,27%` (destruindo aquisição). Gateway percentual (`<= 0,99%` Pix) é requisito obrigatório.
11. **Condições para lucro mensal líquido (pós-equipe R$ 6k–10,5k, Moderado):**
    - **R$ 1.000/mês:** ~55–60 lojas ativas (~1.800 MAU).
    - **R$ 5.000/mês:** ~75–85 lojas ativas (~3.500 MAU).
    - **R$ 10.000/mês:** ~100 lojas ativas (~5.000 MAU).
