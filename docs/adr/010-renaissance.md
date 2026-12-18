# ADR 010 · Prévia isolada do caderno

18/12/2026 · Decisão aplicada em QA. Sem autorização de produção.

## Escolha e alternativas

Manter Next.js para a Web, Expo e React Native para o app e FastAPI para a simulação. Compartilhar modelos e testes de domínio em TypeScript. Um único renderizador Web dentro do app exigiria rever vídeo, foco e navegação nativa. Reescrever o app em outra linguagem duplicaria regras de catálogo e migração de preferências. Falta evidência em telefone para justificar o custo de qualquer uma das trocas. O preço de preservar dois renderizadores é testar as duas interfaces e documentar diferenças de mídia e acessibilidade.

| Camada | Mecanismo aplicado | Condição de avanço |
|---|---|---|
| Entrada | Web em desenvolvimento ou build com KOMI_RENAISSANCE_QA=1. Expo exige EXPO_PUBLIC_KOMI_RENAISSANCE_QA=1 e desenvolvimento ou EXPO_PUBLIC_KOMI_QA_BUILD=1 | Build Web comum devolve 404 para a prévia. Conferir bundle, instalação e reversão no dispositivo autorizado |
| Preferências | Perfil local, leitura defensiva e valor padrão falso para Seguindo. A rodada pertence ao componente. Somente a interseção sobrevive à conclusão, até o fechamento | Login local é uma simulação. Exigir identidade real, política de retenção, exportação, exclusão e testes cruzados de isolamento antes de sincronizar |
| Descoberta | Seleção determinística a partir do catálogo sintético, MP4 no pacote e mapas esquemáticos | Medir bytes, tempo até o primeiro quadro e áudio em segundo plano no telefone. Para uploads, validar consentimento, análise, fila de moderação e recurso |
| Compra | Cliente da prévia aponta apenas a 127.0.0.1:8000. Chave estável no reenvio. Estado do pedido separado de pagamento. Uma ação explícita abre o formulário do Diário | Testar reconciliação e ledger em ambiente segregado. Atribuição no servidor, canal próprio a 0% e origem indeterminada sem cobrança automática |
| Operação | Sem conexão com o PDV. Custos variáveis da distribuição ainda não medidos | Reconciliar fatura por camada antes de considerar cache, novo provedor ou serviços de mídia |

## Limites e reversão

A Mesa a dois exibe no máximo quatro itens e atende duas pessoas presentes. Passar o aparelho é uma escolha voluntária e não cria uma sessão protegida. Uma recarga na Web reinicia a rodada. A interface de retrospectiva recebe o Diário local. A saída compartilhável se limita a ano, contagens e sabores permitidos. Não transmitir o objeto interno que também contém registros e detalhes.

Para retirar a prévia, gerar o build normal sem os sinalizadores de QA. Revalidar a abertura padrão, links, retorno e o 404 da prévia. A preferência adicional é opcional na leitura e versões anteriores podem ignorá-la. Nenhuma migração de banco ou alteração de contrato integra esta decisão.

No orçamento do [controle de escala](../SCALE_UP_TRACKER.md), a seleção e o cruzamento não exigem API nova. O custo mensal real de transmissão e suporte segue sem medição. Comparar armazenamento, tráfego por reprodução e incidentes com o teto incremental de R$ 500 e o limite interno de R$ 50 de IA. A decisão mantém os dois limites e dispensa IA no caminho de escolha.
