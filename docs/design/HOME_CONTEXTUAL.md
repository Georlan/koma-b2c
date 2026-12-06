# Home contextual do KÔMI | C6, C8 e C12.07

Base: main `364287f`, catálogo sintético. Antes, a mesma Home mostrava uma grade completa de ocasiões,
uma prateleira de descoberta, um bloco de recentes e outra lista de restaurantes. O tamanho da lista
comercial dependia de quantos lugares sobrariam para a coleção. O atalho Por ocasião podia apenas rolar
a tela, em vez de abrir o Guia.

Agora a lista comercial preserva todos os parceiros com cardápio no recorte, inclusive fechados e pausados.
O resultado explícito de busca/filtros mantém a lista própria; não mostra recomendações nem recentes.
O Guia continua sendo o catálogo completo, inclusive lugares sem pedidos pelo KÔMI. Por ocasião abre
diretamente o Guia, sem aplicar um filtro prévio. Pedir agora continua abrindo o Guia com pedidos ativos.

## Regras e apresentação

- Uma seleção editorial, de 1–2 restaurantes. Nenhum espaço quando não há sinal útil. Desempate pelo
  nome/ID e primeira passagem por categorias distintas. Ordem compartilhada: ocasião → salvos da cidade
  → preferência explícita. Na seleção, pesos configuráveis para preferência (8), ocasião (3),
  disponibilidade (2) e salvo (1). ID já em vitrine fica fora; recentes só mostram destinos ainda ausentes
  e limitam-se a dois. Nenhum dado novo é coletado.
- Fuso America/Fortaleza (as três cidades do protótipo). Janelas configuráveis: manhã 06h–11h, almoço
  11h–15h, lanche 15h–18h, jantar 18h–23h. O horário é lido ao entrar na Home, trocar de cidade ou voltar
  de outra aba. Na retomada do app/navegador, só atualiza no topo, sem ficha aberta. Não muda a seleção
  durante a rolagem. Disponibilidade é lida do catálogo, não inferida
  pela janela. A seleção de salvos e preferências responde a ações explícitas.
- “Almoço agora” só é permitido para lojas com cardápio ativo, abertas e sem pausa, se não estiverem
  na lista comercial. Na Home atual todas essas lojas já estão na lista; não se força esse título.
  A Cantina sintética de Russas aparece com títulos neutros e a indicação “No guia · Não aceita pedidos
  pelo app”. Um local salvo e sem pedidos não vira promessa de compra. Sem foto do catálogo, linha
  de texto compacta; sem fachada ilustrativa atribuída à loja. Entrada para cardápio ou ficha em um toque.
- Nenhuma alteração em campanhas, abertura, dock, Clube, cobrança, PDV ou contratos.

## Referência e evolução

O [Spotify apresenta sugestões por momento](https://newsroom.spotify.com/2026-01-28/music-discovery-features/)
e [permite que sinais declarados direcionem a Home](https://newsroom.spotify.com/2026-09-23/taste-profile-shape-home-feed/).
A adaptação foi agrupar por intenção e manter o catálogo completo em outro destino, não reproduzir
a interface ou inferir o algoritmo. Fontes públicas documentais, não validação da experiência logada.

No futuro, Diário, DNA gastronômico e histórico pessoal só podem entrar por sinais opcionais e explícitos
no mesmo seletor. Antes de ativar: consentimento revogável, escopo por conta/cidade, origem e validade
do sinal, controles para apagar/desativar e motivo da indicação. Sem pontuação de afinidade inventada.
A seleção deve continuar útil sem histórico. Campanhas, publicidade, ofertas e Wrapped ficam fora
desse conjunto de candidatos.

## Evidência de validação

- Playwright: manhã/almoço/tarde/noite, três cidades sintéticas, preferências e salvos,
  filtros/busca, cardápio/ficha e retorno, em Chromium 320/360/390/430 e desktop.
- Expo: domínio compartilhado e componente renderizado em Jest/RNTL, quatro
  larguras em claro/escuro. Não é captura do layout nativo em aparelho.
- Galaxy A17 (SM-A176B), Chrome físico via USB, 384 × 725 CSS, escuro:
  Russas → seleção do almoço → ficha da Cantina → volta → Por ocasião abriu o Guia.
  Navegação por eventos de toque no aparelho, sem atualizar APK.
- Comparativo claro/escuro: a primeira loja permanece na mesma posição no cenário
  controlado. Em 430, só a região abaixo do Clube muda: sai a grade de ocasiões e
  as ofertas demonstrativas existentes sobem. As duas referências visuais desse
  tamanho foram atualizadas depois de inspecionar a diferença. Sem relaxar tolerâncias.
