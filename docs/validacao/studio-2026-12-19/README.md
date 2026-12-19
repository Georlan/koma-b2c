# Fichas de campo · KÔMA × KÔMI

**Status: preparado para teste, sem contato, cobrança, coleta automática ou lançamento.** Este apêndice operacionaliza o [plano de quatro semanas](../../PLANO_COMERCIAL_KOMI_KOMA.md). Começar com ambiente isolado e dados sintéticos. Casas e resultados aqui não são depoimentos nem prova de vendas. Acionar qualquer piloto externo somente depois de autorização e dos respectivos gates.

## KÔMA · O cardápio da casa funcionando antes de cobrar

1. Com autorização, receber apenas o recorte do cardápio de que se precisa. Para a bancada, usar cardápio fictício. Um recorte de teste: 2 categorias, até 6 itens e 1 grupo de adicionais. Não pedir acesso à operação real para demonstrar.
2. Preparar o recorte e fazer **um** pedido de ponta a ponta em QA: encontrar item, escolher adicional e confirmar a chegada no Caixa. Identificar ambiente de QA; não emitir cobrança, impressão em restaurante real ou comprovante fiscal. Preservar planos vigentes.
3. Proposta de teto inicial, não compromisso: 30 minutos de preparação + 15 de demonstração. Registrar o tempo completo, inclusive prospecção, correções e suporte, mesmo quando não vender.
4. Só registrar “recebido” quando houver liquidação sem estorno; trial, demo e intenção de adquirir não são equivalentes. Medir M2 na coorte que de fato já teve a chance de renovar.
5. Contribuição de caixa por hora = (recebido − estornos − tarifas − provisões − custo direto) / horas totais. Margem econômica = contribuição de caixa − horas × valor-hora de referência. Somar tempos também dos casos sem venda. Não somar receita potencial ou contabilizar o próprio tempo duas vezes.

Use [ativacao-koma.csv](ativacao-koma.csv), uma linha por prospect/coorte, só com código interno, sem dados de clientes e sem contatos. Não preencher “0” para dados desconhecidos. Não existe premiação ativa de consultor; eventual programa tem código próprio e exige liquidação, revisão de estornos e teto calculado, sem alterar a origem do pedido.

## KÔMI · Valor sem pedido nem assinatura

| Cenário | Tarefa | O que vale como evidência |
| --- | --- | --- |
| Poucos lugares | Achar uma casa, salvar e registrar visita sem comprar. | Casa localizável mesmo sem GPS, estado comercial claro, registro reaparece no Diário. |
| Muitas opções | Filtrar, abrir a casa certa e voltar para o ponto de onde saiu. | Sem duplicar a Home; filtro e seleção não são perdidos na volta. |
| Viajante / sem cobertura comercial | Selecionar destino, registrar uma visita manual e recuperar de volta, sem ter loja operacional. | Sem promessa de entrega ou Clube e sem sugestão enganosa de distância. |

Use [teste-komi.csv](teste-komi.csv), uma linha por sessão com dados sintéticos. Meça tarefas concluídas sobre tarefas tentadas, separado por cenário. Para medir retorno espontâneo depois da rodada de QA, só use observação consentida, sem coletar notas privadas, termos de busca ou GPS exato. Recarregar página durante um teste não mede retenção.

## Marketplace · Evidência antes de ativar

Use [conciliacao-marketplace.csv](conciliacao-marketplace.csv) apenas com IDs de teste nesta etapa. Confronte origem definida no servidor, status concluído, base da comissão, taxa do snapshot, estornos e liquidação. Canal próprio não gera comissão; origem indeterminada não permite cobrança automática. Comissão atribuída não prova que a venda foi incremental. Acompanhe pedidos próprios e KÔMI separadamente, com janela anterior comparável, sem presumir causa a partir de um único extrato.

**Gates:** taxa única para novos acordos ainda precisa de valor aprovado e homologação; preserve contratos vigentes. Não lance Clube/Passe sem benefício verificado e margem sem subsídio, publicidade sem transparência e prova de audiência, nem Diário Pro antes de haver motivo demonstrável para voltar. Nenhum arquivo aqui altera regras de produção.
