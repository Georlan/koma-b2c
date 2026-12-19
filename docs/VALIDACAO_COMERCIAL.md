# Plano de Validação Comercial e Escolha da Cidade (`C9`)

> Este documento registra hipóteses da praça inicial. Para a direção atual, o piloto de quatro semanas e as regras de novos acordos, ver [KÔMI global: receita e validação](KOMI_PRODUTO_GLOBAL.md#receita-e-gatilhos-de-validação). As faixas abaixo são históricas, não preços novos aprovados. O [plano comercial atualizado](PLANO_COMERCIAL_KOMI_KOMA.md) separa o teste de QA de eventual operação autorizada e mantém os TXTs originais como anexos.

## 1. Critério de Campo — Limoeiro do Norte vs. Russas (`C1.03`)
- **Pontuação preliminar:** Limoeiro do Norte (`7,08/10`) vs Russas (`6,90/10`) — empate técnico.
- **Auditoria obrigatória em campo (sem inventar entrevistas):**
  1. Mapear os **25 principais estabelecimentos** em cada cidade (categoria, uso de `aiqfome`/`MenuDino`/`Anota AI`/WhatsApp, ticket médio real, taxa paga hoje).
  2. Verificar clientes reais do **KÔMA PDV** na região (confirmando manualmente sem depender do campo `endereco`).
  3. Medir disposição de **15–20 lojas** a ativar `Local Entrada (0 + 9%)` + oferta real para o `KÔMA Clube`.

## 2. Protótipo Navegável e Validação (`C9.01–C9.05`)
- **Restaurantes:** Testar aceitação de `0 + 9%`, interesse de usuários de BeeFood/outros PDVs, capacidade de financiar `15%–25%` de desconto no Clube em itens de alta margem, tempo de cadastro e risco de uso exclusivo gratuito.
- **Consumidores:** Testar interesse no marketplace + diário, disposição a pagar **R$ 19,90/mês** (`R$ 189,90/ano`) vs `R$ 14,90/mês`, percepção de economia (`>= 2x`) e fluxo de checkout sem login prévio.
- **Métrica-Mestre (`C9`):** **Resultado Econômico Incremental do Ecossistema** = `(MRR PDV novo + Comissões B2C + Assinaturas Clube) - (Churn/Downgrade PDV + Impostos + Gateway + Suporte + Infra)`.
