# KÔMI: direção global e validação local

**19/12/2026 · Diretriz de produto.** O KÔMI é um produto global para decidir onde comer, guardar o que quer provar, lembrar o que gostou e pedir ou usar benefícios onde houver operação. Limoeiro do Norte e um piloto de cinco casas ajudam a testar cedo; não delimitam público, arquitetura nem mercado. Não há promessa de cobertura mundial pronta.

## Núcleo que não depende de pedidos, Clube ou KÔMA PDV

| Superfície | Valor que entrega |
| --- | --- |
| Início | Buscar restaurantes e repetir pedidos quando possível. Sem catálogo, orienta para escolher cidade, consultar o Guia ou abrir o Diário. |
| Explorar | Descoberta por cidade, bairro/ocasião e curadoria finita. Mapa só com dados confiáveis; se houver poucos pontos ou GPS indisponível, a lista continua útil. |
| Ficha | Distingue Só no Guia, aceita pedidos, fechado e pedidos pausados. Rota só com destino confiável. Salvar e registrar visita não exigem compra. |
| Quero Provar e Diário | Uma lista de intenção e uma memória privada acumulativa. Úteis mesmo sem parceiros novos; testar filtros por destino e afinidade sem ranking público. |
| Clube | Camada comercial opcional; só mostrar benefícios reais, utilizáveis e sustentáveis, sem subsídio do KÔMI. Não ativar cobrança só porque a interface existe. |

A operação é local: pedidos, retirada, entrega, status em tempo real, Clube, suporte e verificação de dados dependem da praça. Localizar idioma, formatos, moeda e fuso conforme houver expansão comprovada; não antecipar infraestrutura. Validar separadamente pouca oferta, metrópole com excesso de escolhas e viagem a destino desconhecido.

## Primeira prova de uso sem compra

Na prévia **Web de QA**, a ficha deixa registrar visita mesmo sem venda, mostra o prato e a data da última visita àquela casa e abre o Diário filtrado. A busca local encontra casa, prato ou cidade sem depender de acento. Notas não saem do Diário privado nem entram na avaliação pública. Não há sincronização entre dispositivos, upload de dados, login obrigatório para esta jornada de QA ou versão Android publicada nesta etapa.

## O que aproveitar das referências

Google Maps: mapa/lista e direção; Airbnb: contexto e ocasião; Letterboxd e FitFolio: valor do histórico pessoal; Beli: afinidade privada; Spotify: curadoria finita; Pinterest: guardar por intenção/destino; iFood: status e recompra; aiqfome: entrada praça a praça; Duo Gourmet: benefício verificável. Usar da mídia social só o que ajuda a escolher na ficha, com autorização. Fora: postagem pública, feed infinito, placar, obrigação de sequência diária, desconto subsidiado e ranking vendido. Métricas públicas de outros produtos não provam faturamento, retenção ou lucro.

## Receita e gatilhos de validação

- **Primeiro teste:** comissão sobre pedidos concluídos de origem KÔMI. Pedido atribuído não prova demanda nova. Registrar separadamente aquisição, reativação, cliente recorrente que mudou de canal e origem incerta; os dois últimos não contam como incremento comprovado.
- **Regra para novos acordos:** ter KÔMA PDV não reduz automaticamente a comissão do KÔMI. A taxa dos novos acordos não está definida nesta revisão. Preservar acordos vigentes, planos do PDV e canal próprio em 0%. Não alterar contrato executável, ledger, checkout ou cobrança nesta etapa.
- **Depois da prova:** Clube em praça com densidade de benefícios e margem; patrocínio identificado sem alterar a ordem orgânica; ferramentas pagas e padronizadas para restaurantes, não agência. Se viagens e descoberta retiverem sem transações, testar disposição a pagar por benefício comprovável antes de ampliar marketplace.

### Piloto de quatro semanas, sem subsídio

1. **Semana 1:** verificar endereço e entrada, cobertura e modalidade das casas; fechar escopo e regra comercial antes de cobrar. Até cinco casas, orçamento baixo, sem prometer aderência.
2. **Semana 2:** testar retirada/encomenda/entrega própria usando a prova de origem do motor existente. Sem atalho por WhatsApp que burle a atribuição autoritativa.
3. **Semana 3:** separar pedidos iniciados, concluídos, cancelados e liquidados; comparar primeiros pedidos e recorrência com uma linha de base disponível. Registrar atritos e horas de venda, onboarding, suporte e conciliação.
4. **Semana 4:** apurar receita de fato recebida e margem após custos, tarifas/impostos aplicáveis e horas do fundador. Antes do primeiro teste, fixar hipóteses de corte e teto de horas. Dois pagantes entre cinco e recompra espontânea são sinais do piloto, não meta global.

**Placar mínimo por semana:** casa (identificador interno), habilitação, pedidos por origem/estado, GMV separado de comissão recebida, despesas, horas por atividade, evidência de incrementabilidade e decisão. Não coletar dados pessoais desnecessários; este documento não autoriza contatos, pagamentos ou produção.

**Resultado econômico** = comissão recebida − impostos/tarifas aplicáveis − custos operacionais/divulgação − horas × valor-hora. A validação em cidade pequena mede atrito, capacidade e pagamento; retenção de Clube, descoberta metropolitana e utilidade em viagens são testes independentes.

## Documentos de trabalho

[Plano comercial de quatro semanas](PLANO_COMERCIAL_KOMI_KOMA.md) · [Anexos do Studio: interface, direção, preços e aquisição](anexos/studio-2026-12-19/README.md).
