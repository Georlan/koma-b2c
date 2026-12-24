# Renaissance · Frente A, parte verificável

**Base:** Frente E (PR #34), empilhada sobre #32. Regras de produto, pagamentos, comércio, branch principal e gate de QA preservados.

| Pedido | Mudança / conclusão |
|---|---|
| A1 Foto real | Não implementado. O catálogo sintético não possui `marketplace.storeImageUrl` autorizado de parceiro; as artes editoriais e fachadas não devem ser tratadas como fotografias reais das casas. |
| A2 Linha operacional | `getHomeRestaurantRow` compartilha prazo e taxa validados, e agora mínimo informado por `restaurantCommercialInfo` para casa que aceita pedidos de entrega/retirada. Valor 0 explícito é “Sem mínimo”; desconhecido, inválido, fechado, pausado ou Guia não introduzem oferta na linha. A2 não muda o cálculo de frete, preço nem pedido mínimo efetivo no checkout. |
| A3 Sobre | Depende de história/fatos fornecidos ou aprovados pelo parceiro. Ficha conserva dados comerciais existentes; mínimo explicitamente zero não aparece como valor fictício. Informação desconhecida continua rotulada na ficha conforme contrato anterior. |
| A4 Galeria | Depende de fotos/vídeo com contexto, autorização e vínculo da própria casa. Não inventar nem reativar feed ou Guia retirado. |
| A5 Sua história aqui | Projeção local da visita mais recente por ID da casa, só id/data/prato. Sem mesclar nome manual, avaliação, nota livre, foto ou outra casa. Web antecipa a memória antes das abas/avaliações quando há registro; não duplica a memória. Expo mostra a mesma projeção antes das abas; “Abrir meu Diário” leva ao Diário já existente. Sem visita, não há memória fictícia. O CTA original Registrar visita permanece. |

Validação isolada e sintética: dados inexistentes não viram zeros. Teste explícito do domínio e componente Expo para prazo/taxa/mínimo informados e ausência em casa fechada; testes de memória por casa, privacidade e navegação antes/depois. Não houve homologação nem dados reais.
