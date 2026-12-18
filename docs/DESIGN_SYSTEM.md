# Design System & Diretrizes UI/UX — KÔMI (`C8`)

> **Fontes de referência:** `UI_IDENTITY_CONTRACT.md` (KÔMA PDV), `frontend-ux-engineering`, `frontend-design`.

## 1. Regras Obrigatórias (Anti-"Cara de IA")
1. **Iconografia vetorial:** usar a família autoral de `packages/design-tokens/icons` na experiência do consumidor Web e Expo. Títulos, botões, selos, estados vazios e rótulos usam texto e ícones vetoriais.
2. **Sem efeitos decorativos gratuitos:** proibido `backdrop-filter: blur(...)`, brilhos neon, gradientes arco-íris ou bordas luminosas.
3. **Sem cores hardcoded:** nunca usar `#ffffff`, `#000000` ou `text-white` direto em componentes; usar sempre os tokens `--koma-*` (`packages/design-tokens`).
4. **Números tabulares:** aplicar `font-variant-numeric: tabular-nums` em preços, notas, contadores e horários.

## 2. Tipografia e Temas (Claro & Escuro)
- **Corpo/Controles:** `Inter` (`--koma-font-body`), pesos `400` / `500` / `600`.
- **Títulos/Display:** `Space Grotesk` (`--koma-font-display`), pesos `600` / `700`, `letter-spacing: -0.025em`.
- **Temas do consumidor:** creme/grafite e laranja. Claro: página `#faf9f6`, texto `#232426`; escuro: página `#151617`, texto `#f7f6f3`. Laranja de ação `#ae400c` (claro) e `#ff9456` (escuro); círculo da dock `#fa6e19`. Disponibilidade usa azul semântico `#315575`/`#a9c9e7` acompanhado do texto do estado.
- **Escopo:** `komi-brand.css` na shell Web e `packages/design-tokens/komi-consumer.ts` no Expo. O prefixo `--koma-*`, os identificadores técnicos, ativos históricos e a paleta do PDV não mudam.

## 3. Acessibilidade (WCAG 2.1 AA) & Mobile-First
- **Alvos de toque:** mínimo **44x44px** (`min-height: 44px`) em todo botão, aba e link interativo.
- **Foco visível:** `:focus-visible` com `outline: 2px solid var(--koma-focus-ring); outline-offset: 2px;`.
- **Semântica:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `aria-label` em botões só-ícone e `aspect-ratio` explícito em imagens para evitar CLS.
- **Ativos oficiais:** wordmark e símbolo aprovados em `apps/web/public/brand/komi/`, com versões clara e escura; Expo usa os mesmos ativos de marca.


## Marketplace: primeiro a loja, depois o prato

A Home mantém cidade, busca de restaurante, categorias de estabelecimentos e lista compacta de lojas. No fluxo principal de descoberta, a fotografia no banner é uma ilustração editorial, não um atalho de compra. A foto ilustra o tema gastronômico, sem preço, oferta, vínculo a parceiro, disponibilidade ou compra. A ação editorial “Explorar restaurantes” continua para o Guia. Os resultados da Home publicam estabelecimentos e pesquisam nome, tipo e bairro. O banner e os controles de filtro conservam seu lugar ao escolher categorias, status ou modalidade. A busca textual e Quero Provar abrem uma leitura focada nos resultados. Preferência de tema e wordmark Web são compatíveis desde o primeiro desenho do shell. Detalhes e configuração de compra seguem o cardápio da loja. Só no guia não significa fechado.

O menu complementar abre pela direita, junto ao avatar. Cabeçalho de visitante até haver uma identidade real; atalhos compactos apenas com destino funcional. “Todas” em categorias é um filtro de tipo; os filtros de modalidade e status têm “Limpar” só quando há seleção. Curadoria do banner é declarativa por cidade, tipo de estabelecimento e janela em hora local. A versão atual alterna campanhas com animações por camada, controles de 44 px e redução de movimento; o Clube tem uma única faixa depois da lista.


Em Explorar, as coleções por ocasião agrupam restaurantes do catálogo da cidade. A busca mostra os pratos encontrados numa seção própria, com entrada para o cardápio da loja. A galeria tem capa da loja, título, informações curtas e ação de guardar em Quero Provar. Sem capa, use ilustração de vitrine, sem atribuir foto de comida a parceiro errado. Coleções derivam do recorte real: Todas, Aceita pedidos agora, Só no guia, Quero Provar e Já provei quando úteis. Não duplicar galeria em uma subaba de lojas.

O mesmo item de Quero Provar aparece na Home, no Guia e no Perfil. Cidade e restaurantes salvos persistem no navegador e no armazenamento local do Expo. As visitas do Diário alimentam Já provei. O Perfil permite escolher até quatro restaurantes e quatro pratos favoritos. [Jornada do consumidor](design/JORNADA_CONSUMIDOR_KOMI.md). A compra só começa no cardápio de um restaurante. Se outra loja já estiver na sacola, o fluxo de confirmação de substituição continua intacto. Não há pedido, pagamento ou carrinho multi-loja. Clube, Diário e Perfil não são filtros nem critérios de ranqueamento do marketplace. A faixa do Clube é complementar, sem bloquear navegação ou duplicar a campanha. Ver [Home do Clube](design/HOME_CLUBE_KOMI.md) e [padrões da revisão final](design/HOME_REVISAO_FINAL_KOMI.md) para dock, benefício compacto, estado vazio e painéis acessíveis.

Retorno do cardápio e troca de aba preservam posição na Web. Painéis devolvem foco ao ponto de partida; a confirmação do formulário desloca o foco para Fechar. Avatares e capas preservam espaço quando a foto falha. Categorias representam tipos de estabelecimento. Vitrines 2.5D continuam como atalhos somente quando há lojas do tipo na cidade. Navegação fixa; densidade da Home prioriza decisão rápida, enquanto Explorar dá mais espaço à imagem da loja.

### Home marketplace · densidade e atalhos (Etapa 02)
- Usar faixa de até três atalhos antes da lista, destaque tonal sem competir com o primeiro restaurante. Área de toque mínima de 44; não sobrepor áreas dos indicadores. O rótulo pode quebrar sob ampliação de texto, sem truncar a ação acessível.
- Acesso direto ao trecho Quero Provar do Perfil, cidade explícita junto do nome e controle separado de remoção. A lista e o botão de salvar representam a mesma intenção. Favoritos e Diário não mudam.
- Preservar dock circular, avatares, cor semântica de disponibilidade e hierarquia da campanha; evitar caixas vazias e repetições de navegação.

### Movimento na Home (Etapa 03)
Usar a [fonte de poses e as regras de movimento](design/MOTION_SYSTEM.md#4-kômi-motion-lab--etapas-021-e-03). A confirmação textual/semântica precede a celebração. Dobra pertence ao Clube, não ao wordmark; manter estática quando não há benefício no estado exibido. Preservar os 44 pontos de interação, foco, contraste de disponibilidade, área inferior e navegação mesmo com animações desligadas.

### Linha de restaurante e disponibilidade (benchmark aiqfome)

Avatar circular e áreas independentes para cardápio e Quero Provar. Estado operacional na última linha, sem apagar o nome. Feedback de pressão restrito à superfície/ícone, com estado estático que funciona sob redução de movimento. Só exibir previsão de abertura vinda do catálogo, válida no fuso da loja; preço, prazo e nota só quando verificáveis. [Etapa 01](design/HOME_AIQFOME_ETAPA_01.md).

### Busca compacta e filtros de descoberta
Quando a pessoa digita no Guia, use uma linha de largura integral por restaurante, com nome, sinais operacionais e ação Quero Provar independente. Preserve cartões editoriais fora da busca. Prato usa a própria miniatura (quando houver), o preço de catálogo e o vínculo com a loja; indisponibilidade não apaga a identidade do resultado. Na Home, categoria ativa é reversível sem remover banner ou controles. No Guia, o painel edita um rascunho: prévia por contagem, aplicação explícita, descarte ao fechar e indicador dos grupos aplicados. Distinga aberto, aceita pedidos e só no Guia. [Padrões e evidência](design/FILTROS_AIQFOME_ETAPA_05.md).

Na Etapa 05.1, a barra principal mantém o contador de seleções aplicadas. Remoção individual fica no rascunho do mesmo painel; não criar uma faixa permanente duplicada. Para um restaurante após filtrar, use a linha inteira; preserve a galeria de dois ou mais. Estado vazio tem símbolo e ação de recuperação, e texto de disponibilidade usa a mesma cor semântica nos dois formatos.

### Campanhas e símbolos · aiqfome 06.1/07

- Banner de largura integral e altura estável durante a troca. O conteúdo usa a camada declarativa, e os presets reaproveitam os renderizadores. Limitar título a duas linhas e revisar CTA, recorte e contraste em 320 dp antes de aprovar a peça. A vitrine não deixa um espaço reservado quando não há campanha elegível.
- Progresso indica leitura, não é a única forma de operar o carrossel. Pausa/retomada têm rótulo, ícone e alvo de 44; seleção manual continua independente. Não retomar uma pausa explícita por fim de gesto ou saída de painel. Em redução de movimento, permitir a escolha manual sem iniciar rotação.
- Símbolo Servir à mesa: tampa, prato angular e vapor independentes, sem deformar lettering ou mascote. Prévia indisponível não tem loop, urgência, benefício ou indicação de que já é possível assinar. Não confundir marca de Quero Provar confirmada com favorito, pagamento ou avaliação.
- Símbolos usam SVG, WAAPI na Web e Reanimated no Expo. Toque, confirmação e vazio são sinais distintos: o marcador só responde à escrita confirmada, o sino só responde a aviso novo relevante, e a lupa não compete com a ação de limpar. A alternativa estática em segundo plano, fora da área visível ou com redução de movimento é parte do componente.

Na 07.1, o campo de busca usa X próprio com alvo de 44 e restaura foco; a ação de limpar um campo é distinta de recuperar resultados. Examinar pertence a termo/filtro sem resultado (Home/Guia); a ausência de catálogo da cidade preserva o Komandinha original. Arte inteira estática em bancada mantém a altura da campanha, descrição acessível e CTA real separado do texto raster.

## Caderno de sabores · prévia de 18/12/2026

[Direção artística e fontes](design/CADERNO_KOMI.md). Usar as tintas de Renaissance em packages/design-tokens. O convite da Mesa a dois substitui a descrição longa do seletor rápido. O símbolo de duas louças tem a mesma matriz no React Native e na Web. Marcação usa contorno, sinal de seleção e estado acessível. A tela de passagem retira todos os pratos. A ação inferior reserva área para a dock e permanece alcançável por teclado. A primeira escolha nunca inicia uma compra.

### Início Renaissance · somente restaurantes

Na prévia Renaissance, o cartaz é uma peça editorial vinculada a um restaurante e abre o cardápio. Não é um player nem vende um prato. Lista e filtros representam estabelecimentos; pratos avulsos e a Mesa a dois ficam em Explorar. Autorrotação só para múltiplos cartazes, com posição e seleção manual, sem botão de pausa no Início. O modo estático está em Configurações; preserva a ação do cartaz sem imagem e sem movimento. Esta regra não muda as campanhas da Home padrão.
