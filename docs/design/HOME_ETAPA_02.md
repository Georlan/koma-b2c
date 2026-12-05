# KÔMI · Etapa 02 da Home
Base de comparação: PR #8, `558e368`. Dados sintéticos; sem mudança de contratos.

1. A distância após os indicadores ocupava espaço e Registrar visita quebrava a 390 px. Redução de 6 px no vão (sem sobrepor o toque); a correção inicial abreviou o rótulo visual preservando o nome acessível.
2. A dock mantém Registrar a um toque; retiramos só a cópia do atalho. Pedir agora, Por ocasião e Quero Provar permanecem. Os dois primeiros preservam os recortes aprovados.
3. A Home deixava o filtro de salvos ativo e tornava a vitrine difícil de recuperar. Perfil reúne as cidades; Home, avatar e Guia apontam para essa seção. Ela mostra a cidade e permite excluir. Mantidos o armazenamento local de cada plataforma e as ações nos cards.
4. A Home não repete Diário, salvos, Já provei e Pedidos no painel Seu KÔMI. Já provei continua como coleção do Guia e Diário permanece em Registrar. Recibo segue disponível pelo sino e Pedidos e ganha atalho contextual se há pedido e não há sacola. Ocasiões e Recentes têm funções diferentes e foram mantidas, sem seções vazias adicionais.

| Destino | A partir da Home |
| --- | --- |
| Cardápio | 1 toque na loja |
| Pedir agora | 1 toque; Guia inicia em Aceita pedidos agora |
| Por ocasião | 1 toque para a prévia; +1 para a coleção filtrada |
| Quero Provar | 1 toque para o Perfil; 2 pelo avatar; 1 pelo Guia |
| Diário / Pedidos | 1 toque na respectiva aba |
| Clube | 1 na faixa; 2 pelo avatar |
| Preferências | 2 pelo avatar |
| Cidade / endereço / avisos | 1 em cada controle |

Evidência local: regressão Web focada, 96 passaram e 4 foram saltos condicionais (320/360/390/430 e desktop). Contém duas cidades, salvos e remoção no Perfil, recarga, volta à posição e filtro anteriores, catálogo vazio, oferta e pedido sintético, Clube, Diário e preferências. Jest Expo: 53 passaram; TypeScript Web e Mobile conferido. Ensaios automatizados não substituem a experiência física, leitor de tela ou homologação comercial.
