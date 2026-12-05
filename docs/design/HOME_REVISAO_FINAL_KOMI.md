# KÔMI | Revisão final da Home
<!-- Revisão local; não representa aprovação comercial. -->

## Padrões reutilizáveis
- **Dock compartilhada**: um círculo de 46 dp e um recorte SVG recebem a mesma posição de animação. Apenas origem e destino elevam os ícones. Os demais ícones permanecem alinhados e somem momentaneamente quando o círculo cruza sua área. Rótulos, foco e alvos não se movem. Web com rAF, Expo com Reanimated e redução de movimento instantânea.
- **Clube**: `ClubStrip` / `NativeClubStrip` mostram apenas título, estado e valor previsto quando aplicável. **Ver Clube** abre a prévia no mesmo contexto, sem navegar ao Perfil. Na web, `ClubHomePreview` usa `LocalDialog` com foco, Escape, gesto e retorno ao acionador. `ClubBenefitCard` e `MemberPrice` organizam a oferta e os valores; miniatura de 58 dp e símbolo original no lugar da foto inexistente ou indisponível. `ClubAvailability` é compartilhado; visitante, membro, ausência de ofertas/cobertura, preparação, consulta e falha são distintos. `EditorialCollection` e `RestaurantAvatar` foram preservados.
- **Cidade sem catálogo**: o sprite pixel aprovado `wave-03.png` acompanha o estado vazio. Não confundir com filtro sem resultado e não exibir filtros, campanhas ou coleções sem catálogo. `CityInterest` / `NativeCityInterest` reutilizam o endpoint B2C de captação, com cidade já selecionada, consentimento expresso e confirmação apenas após resposta válida. Em desenvolvimento, os envios têm `is_demo` e usam somente dados fictícios. Perfil, Explorar e demais telas não foram redesenhados.

## Limites
- **Protótipo visual**: dados, ofertas e fotos demonstrativos rotulados; não há compra ou resgate de Clube. O preço é lido do contrato vigente e mostrado como previsto, não como oferta disponível.
- **Implementação funcional**: navegação da Home, dock, diálogos e captação por integração com o endpoint existente. A API registra hash e contato mascarado e deduplica por contato/tipo, não por cidade. A tela não promete aviso posterior; campanha de notificação e persistência de contato utilizável exigem solução própria com consentimento e revisão de privacidade.
- **Homologação**: não houve cobrança, publicação, afetação do PDV ou teste com cliente. Dispositivo físico, validação comercial, cobertura real, recorrência e regras de loja seguem pendentes conforme `docs/CLUBE.md`.

## Evidências locais
- Chromium em 320, 360, 390 e 430 dp: 76 verificações focalizadas aprovadas no conjunto das rodadas finais (dock com todos os destinos e reversão rápida, redução de movimento, carrossel, favoritos, troca de cidade, filtros, preferências, Clube e captação). Axe nos novos estados da Home e painéis: contraste, rótulos, nome dos botões e dos diálogos, claro/escuro.
- Expo: verificação de tipos e 46 testes Jest; nenhuma de suas saídas comprova aparelho físico. TypeScript web aprovado.
- API B2C: 6 testes do módulo de campanhas em banco descartável e chamada isolada do contrato consumidor com 201, deduplicação e 400 sem consentimento. O navegador usa resposta controlada para provar a reação visual a indisponibilidade.
- Capturas da Home real em 390 × 844 nos dois temas e gravação em Chromium da navegação, Clube demonstrativo, preferências e cidade vazia. Sem envio de dados reais.
- Contraprova com o mesmo contato fictício em Russas, Russas e Tabuleiro do Norte: 201 novo, 201 deduplicado e 201 deduplicado; apenas Russas aparece na captação e no evento. Não usar os totais atuais para comparar demanda de expansão entre cidades sem ajustar o contrato.
