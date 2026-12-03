# Registro de Ferramentas, Skills, Plugins e Testes (`C8` / `C12.02`)

**Data de atualização:** 03/12/2026 | **Repositório:** `Georlan/koma-b2c`

## 1. Hierarquia de Utilização de Skills e Ferramentas (Sem Redundância)

Não carregar todas as skills simultaneamente; seguir esta ordem de autoridade:
1. **Expo Skills (`expo`, v1.17.5, MIT):** Autoridade técnica para React Native e Expo (`expo-overview`, `expo-router`, `expo-native-ui`, `expo-animation`, `expo-dev-client`).
2. **Frontend Design (`anthropics/skills`):** Direção artística e identidade visual.
3. **Expo Design System (`expo-design-system`):** Tokens `--koma-*` e componentes nativos.
4. **Refactoring UI (`wondelai`, v1.5.1, MIT):** Revisão e refinamento visual (hierarquia, espaçamento, contraste).
5. **UI UX Pro Max & Frontend UX Engineering:** Apoio sob demanda para fluxos complexos e heurísticas.
6. **Modern Web Guidance (`1.0.3`) & Web Design Guidelines (`vercel`, v1.0.0):** Qualidade web e semântica HTML.
7. **Vercel React Best Practices (`vercel`, v1.0.0, MIT):** Performance React e Next.js.
8. **Context7 (`1.0.1`):** Documentação complementar de APIs/bibliotecas.
9. **Chrome DevTools (`1.10.1`, inclui `lighthouse_audit`):** Diagnóstico de performance, LCP, cookies e Lighthouse.
10. **Playwright CLI + Playwright Test + `@axe-core/playwright`:** Automação exploratória, E2E, acessibilidade WCAG AA e regressão visual.

## 2. Inventário de Estado, Instalação e Execução

| Ferramenta / Pacote | Estado Anterior | Ação Realizada | Executada Neste Ciclo? | Observações / Sobreposição |
|---|---|---|---|---|
| **Expo Plugin + 23 Skills + Expo MCP** | Instalado (`1.17.5`, MIT) | Preservado sem reinstalar/duplicar | Sim (leitura e uso em `KomaTabBar`) | Fonte canônica Expo/RN. |
| **Expo Doctor (`npx expo-doctor`)** | Não configurado no script | Script `"doctor"` adicionado em `apps/mobile/package.json` | Sim (`16/18 checks`) | Apontou duplicata de `react-native-safe-area-context` e patch de RN `0.81.0` vs `0.81.5`. |
| **Jest Expo + RNTL** | Ausente | Instalados `jest`, `jest-expo@~54.0.0`, `@testing-library/react-native@14.1.1`, `@types/jest` | Sim (`KomaTabBar.test.tsx` passou) | Compatível com Expo SDK 54. |
| **Playwright Test + `@axe-core/playwright`** | Ausente no workspace web | Instalados em `apps/web` + Chromium `v1255` | Sim (`35/35` E2E/a11y + `3/3` visual) | Sobreposição controlada: `playwright-cli` p/ exploração, `@playwright/test` p/ suíte formal. |
| **Lighthouse** | Disponível via `chrome-devtools-mcp` (`lighthouse_audit`) | Nenhuma instalação extra necessária | Disponível sob demanda | Evita pacote redundante no monorepo. |
| **ADB (`platform-tools`)** | Instalado (`/usr/lib/android-sdk/platform-tools/adb`, `1.0.41` / `34.0.4-debian`) | Testado (`adb devices`) | Sim (`0` dispositivos conectados) | Daemon funcional; aguarda aparelho físico ou emulador. |
| **Android SDK (`sdkmanager`), Emulador e Maestro CLI** | Ausentes neste host Linux | Fluxo `.maestro/consumer-tabs.yaml` criado | **BLOQUEADO** (sem `ANDROID_HOME`/emulador/macOS) | Host tem 6,1 GiB RAM livre; instalação pesada de emulador/SDK evitada para não saturar a máquina. |
| **Expo Orbit** | Ausente | Avaliado como opcional | Não instalado | Utilitário desktop opcional para abrir builds EAS em simuladores locais; desnecessário em CI headless. |
