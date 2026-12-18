# Caderno de sabores no Expo

Implementado no laboratório de QA sobre a base `2492f01`. A [chave de acesso](../../apps/mobile/src/renaissance/gate.ts) exige `EXPO_PUBLIC_KOMI_RENAISSANCE_QA=1` e desenvolvimento ou `EXPO_PUBLIC_KOMI_QA_BUILD=1`. O app padrão mantém suas rotas e seu armazenamento. A simulação usa o endereço local `127.0.0.1:8000`, catálogo fictício e nenhum pagamento.

## O que mudou

- **Início e Clube.** Duas [gravuras vetoriais](../../apps/mobile/src/renaissance/impressao.tsx) combinam sol, mandacaru e uma cuia ou um café. Os cortes deixam aparecer o papel claro ou escuro. A Home recolhe os filtros e mostra o recorte ativo. O Clube informa cobertura e recolhe as condições, sem assinatura ou resgate.
- **Diário e Perfil.** Os números abrem o DNA gastronômico, o passaporte e as insígnias. O registro flutuante aparece também na ficha de lugar e no Início sem parceiros. Ele reserva espaço ao fim da rolagem e sai quando o teclado abre. Cada experiência concentra as ações nas reticências. A busca privada aparece a partir de quatro visitas e reutiliza a normalização do Guia.
- **Explorar.** O vídeo usa controles com nomes acessíveis. A moderação e as coleções abrem sob demanda. Uma ficha de prato fora da cidade selecionada exige troca explícita para comprar. O Diário continua disponível. Uma sacola existente mantém sua cidade e o endereço de entrega precisa corresponder ao restaurante.
- **Avisos e pedidos.** O sino reúne até três pedidos da sessão e três conquistas. O contador acompanha leituras durante a sessão. A confirmação de gravação aparece no app, sem solicitar notificações do sistema. A barra ativa abre a sacola ou o andamento. Um conflito exige atualização antes de tentar prosseguir.

## Limites dos dados

O perfil local de QA usa identificador sem senha. Use somente dados fictícios. O rascunho da coleção atravessa mudanças de seção na memória do perfil. O fechamento do editor de visita pede confirmação se houver alterações. Uma falha na gravação inicial só libera o arquivo vazio que a própria tentativa criou.

O [extrato](../../apps/mobile/src/renaissance/simulations.ts) guarda até 20 resumos nas cópias rotativas do perfil. Os únicos campos são loja sintética, data local, total em centavos e último estado conhecido. Ao reabrir, esses registros permitem apenas consulta. A chave, o identificador do pedido e as linhas do pedido ficam fora do extrato. O acompanhamento, a sacola e a repetição com preços atuais exigem a sessão original. Apagar o perfil apaga também o extrato.

O Expo compartilha regras de catálogo, cobertura, descoberta, conquistas e Diário com a Web. A seleção de foto e a exportação JSON da Web continuam ausentes no Expo. A leitura do sino é temporária no aplicativo.

## Verificação

- TypeScript passou com `npm run lint:mobile`. As 38 suítes Jest passaram com 194 testes usando `npm test --workspace=@koma-b2c/mobile -- --runInBand`.
- [Jornadas RNTL](../../apps/mobile/src/__tests__/RenaissanceJourney.test.tsx) usam arquivos e transporte simulados. Cobrem isolamento entre perfis, falha de gravação, edição e busca, avisos, troca de cidade, conflito de andamento e reabertura do extrato.
- As duas gravuras foram inspecionadas em claro e escuro como vetores isolados. A validação do app em Android físico aguarda USB autorizado. Não houve APK, instalação, emulador ou teste em rede. Permanece pendente conferir no aparelho o teclado, a área segura, a leitura por TalkBack, os vídeos e as transições.

## Continuidade de 18/12/2026

O Expo inclui a [Mesa a dois](../../apps/mobile/src/renaissance/table.tsx), o filtro Seguindo por perfil e o Almanaque no Diário com resumo anual compartilhável em texto. Um pedido concluído pode abrir um registro sem salvar automaticamente. A suíte de 42 arquivos passou com 205 testes em Jest, incluindo a troca de pessoa, persistência do filtro e exclusão das notas no resumo. A inspeção física continua pendente de USB.
