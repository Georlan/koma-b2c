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
