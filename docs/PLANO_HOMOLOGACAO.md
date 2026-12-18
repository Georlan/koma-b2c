# Plano de Homologação e Operação 90 Dias (`C13`)

## 1. Gates Obrigatórios Pré-Lançamento Público
1. Cidade piloto validada com >= 15–20 restaurantes operacionais reais e catálogo conferido.
2. Clube com cobertura mínima (>= 15–20 parceiros, >= 3 categorias, >= 4 dias/semana) ou mantido desabilitado até cumprir critério.
3. Gateway homologado (Pix, Cartão, Recorrência, Split/Repasse, Estorno total/parcial, Conciliação D+1).
4. Contratos e minutas LGPD/CDC aprovados juridicamente; busca oficial no **INPI** concluída.
5. Isolamento físico Supabase #2 testado; backup + **teste de restauração** executado.
6. Builds **Android**, **iOS (TestFlight/App Store)** e **Web SSR/SEO** homologados em aparelhos reais.
   - **Homologação Web automatizada:** `npm run test:e2e --workspace=@koma-b2c/web` (Playwright + `@axe-core/playwright` em `320/360/390/430/1366px`) + `npm run test:visual --workspace=@koma-b2c/web` (sem auto-update de baseline).
   - **Homologação Mobile por componente:** `npm test --workspace=@koma-b2c/mobile` (`jest-expo` + RNTL) + `npm run doctor --workspace=@koma-b2c/mobile`.
   - **Homologação Nativa Android/iOS (bloqueada em host sem SDK/Xcode):** executar `.maestro/consumer-tabs.yaml` em development build conectado via `adb devices` ou simulador iOS autorizado validando `KomaTabBar`, safe area, teclado, botão voltar e aparelhos modestos.
7. Zero regressões no **KÔMA PDV** e preservação integral do restaurante **ID 6**.

## 2. Operação Primeiros 90 Dias (Piloto Fechado → Aberto)
- **Dias -21 a 0 (Piloto Fechado):** Prospecção presencial, implantação assistida (`Gestor B2C` ou `Bridge PDV`), treinamento de equipe de balcão, teste de **1º pedido real** por loja (nunca em conta de produção alheia).
- **Dias 1 a 30:** QR de mesa/embalagem em 100% dos fundadores, acompanhamento diário de pico (11h30–13h30 e 19h–21h), SLA de incidente crítico < 15 min, conciliação financeira semanal.
- **Dias 31 a 90:** Revisão semanal de métricas (`GMV próprio` vs `marketplace`, `D7/D30`, `churn`, `custo/pedido`, `conversão PDV`).
- **Critérios de Interrupção (Kill-Switch Operacional):** (a) indisponibilidade recorrente afetando o PDV; (b) divergência contábil não conciliada no `b2c_ledger`; (c) custo de suporte/pedido > margem de contribuição sem correção em 14 dias.

## Rodada local de 18/12/2026 · código dc3892c

| Verificação | Resultado local |
|---|---|
| TypeScript Web e Expo, build Web comum | Passaram. /app respondeu 200 e /app/renaissance respondeu 404. Os quatro testes de abertura padrão passaram |
| Playwright Renaissance contra Next em desenvolvimento e FastAPI em loopback | 130 testes passaram em Chromium a 320, 360, 390, 430 e 1366 px. Incluem teclado, gesto, indisponibilidade de mídia, recarga, conflito de preço, pedido e sigilo da rodada |
| Varredura adicional de 35 destinos em 6 larguras e 2 temas com movimento reduzido | 420 observações com axe WCAG 2.0 e 2.1 A e AA, incluindo 768 × 1024. Sem violações detectadas, erros de página, transbordamento horizontal ou controles medidos abaixo de 44 px. O detector geométrico marcou o avanço oculto no toque em dez casos. Ao receber foco o controle aparece e responde ao teclado |
| Expo com Jest e RNTL | 205 testes em 42 suítes, com transporte e persistência simulados |
| API, contratos, finanças e abertura | 29 testes Python, verificador de contratos, 10 cenários financeiros e 10 testes Node passaram |

Para repetir a suíte isolada, iniciar FastAPI em 127.0.0.1:8000 com SQLite descartável, iniciar a Web de desenvolvimento e executar em apps/web o Playwright com KOMI_RENAISSANCE_QA=1, PLAYWRIGHT_BASE_URL apontando para a prévia local e filtro renaissance-. Usar outro diretório para o build comum sem flags de QA. Conferir a abertura padrão com PLAYWRIGHT_KOMI_ENTRY_DEFAULT=1.

O passo físico aguarda o Android autorizado por USB. Executar o verificador local antes de compilar, instalar ou testar e manter o serial validado. Permanecem pendentes APK, instalação, leitor de tela, teclado, áreas seguras, desempenho de abertura e rolagem e uso a duas pessoas no aparelho. Não há homologação nem publicação.
