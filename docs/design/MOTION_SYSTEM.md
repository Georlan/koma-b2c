# KÔMA Local — Motion Design System (`C8`)

**Versão:** 1.0 | **Escopo:** Web (Next.js CSS) e Mobile (React Native Reanimated + Expo Haptics)

## 1. Tokens Centrais de Movimento

| Token | Valor Inicial | Uso Principal |
|---|---|---|
| `--koma-motion-tap` | `120ms` (`100–160ms`) | Feedback imediato de toque em botões, chips e steppers |
| `--koma-motion-micro` | `200ms` (`180–240ms`) | Microinterações, favoritos, tags e troca de densidade |
| `--koma-motion-tab` | `300ms` (`280–350ms`) | Deslizamento da `KomaTabBar` e recorte SVG |
| `--koma-motion-expand` | `340ms` (`300–400ms`) | Abertura/fechamento de produto expandido (`DishDetail`) |
| `--koma-motion-cart` | `380ms` (`350–450ms`) | Entrada e pulso de confirmação do `FloatingCart` |
| `--koma-ease-standard` | `cubic-bezier(0.22, 1, 0.36, 1)` | Saída orgânica sem quique artificial |
| `spring` (RN Reanimated) | `{ damping: 18, stiffness: 220, mass: 0.9 }` | Mola física para `KomaTabBar` e gestos nativos |
| `scale.press` | `0.97` | Compressão sutil no toque |
| `opacity.disabled` | `0.5` | Estados indisponíveis ou aguardando confirmação |
| `translateY.sheet` | `24px` | Deslocamento de entrada de painéis/detalhes |

## 2. Regras de Engenharia e Performance

1. **Somente `transform` e `opacity`:** animar apenas propriedades compostas na GPU; proibido animar `width`, `height`, `top`/`left` em loops ou recalcular listas inteiras durante interações.
2. **Feedback tátil (Mobile):** `Haptics.impactAsync(Light)` na troca de aba e `Success` após confirmação real no estado do carrinho (nunca antes da validação).
3. **Redução de movimento (`prefers-reduced-motion` / `useReducedMotion`):** quando ativo, todas as durações caem para `0.01ms` na web e `withTiming(..., { duration: 0 })` no mobile, preservando funcionalidade integral.
4. **Consequência de estado:** a animação do `FloatingCart` dispara somente após a inclusão confirmada no estado do carrinho; produtos com complementos obrigatórios abrem `DishDetail` antes da inclusão.
5. **Proteção contra toque duplo:** controles de adição e checkout aplicam bloqueio curto contra duplicação acidental.

## 3. Padrões da Home KÔMI

- **Campanha editorial:** a geometria, o alimento, a tipografia e a ação têm camadas independentes em `HomeEditorialBanner`. A caixa conserva altura ao mudar de campanha, e a rotação pausa com painel, gesto, perda de foco ou baixa visibilidade. A tecla de direção acompanha o controle de página em foco.
- **Movimento funcional:** o círculo e o recorte da dock compartilham posição e seguem o último destino selecionado. A abertura de um painel mantém a ação de origem e a volta do cardápio recupera o ponto da lista. Em movimento reduzido, os destinos e os estados ficam disponíveis sem animação.
- **Imagens:** a vitrine ilustrada sustenta o estado de carregamento das fachadas de prévia. Fotos de demonstração dependem de escolha explícita em desenvolvimento. A abertura animada continua uma prévia separada.
