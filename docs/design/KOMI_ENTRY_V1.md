# KÔMI · Abertura V1 (QA)

A arte original aprovada é `KOMI-abertura-v1.gif` (380 × 679, seis quadros de 180 ms, 1,08 s por ciclo). O original fica byte a byte em `apps/web/public/brand/entry-v1/`, SHA-256 `208b888d48499280d686c2a2c6e4d6de2178a5edf819ebf50f8ffc8a6ec50784`. A centelha, fumaça, rosto, entrada das letras e marca completa são poses da arte aprovada, não recriações. Não há camadas vetoriais autorais no GIF recebido; o código de apresentação, o cronograma e a posição de cada pose são editáveis.

## Original e execução

| | GIF preservado | Abertura experimental |
| --- | --- | --- |
| Arte | Seis poses, fundo escuro | Mesmas poses, sem diferença de pixels após decodificação dos WebPs |
| Tamanho da sequência | 172.005 bytes | 110.950 bytes nos seis WebPs sem perdas (35,5% menor, sem contar o código) |
| Tempo | 1,08 s/ciclo; metadado de repetição infinita | 2,05 s em velocidade padrão: 1.180 ms de revelação, 650 ms de marca e 220 ms de saída |
| Execução | Original para comparação | Relógio determinístico, sem repetição; só seleciona a pose e compõe a opacidade do plano de saída |
| Compatibilidade | Decodificação e controles de GIF variam por cliente | Still WebP padrão, sem engine de vídeo ou novo pacote em Web/Expo |

A duração e a suavidade de saída melhoraram, mas não foram inventados quadros intermediários. A renderização Remotion a 60 quadros/s é uma evidência visual, não um benchmark de 60 FPS no dispositivo. As seis poses a 380 × 679 em RGBA custariam cerca de 5,9 MiB se mantidas todas decodificadas ao mesmo tempo; é um limite teórico para as superfícies da arte, não uma medição de memória total. O fundo usa a cor de borda do GIF (`#100d0f`), a arte mantém a proporção, e o quadro completo é a referência estática de fallback.

## Uso e guarda

- Web: executar com `NEXT_PUBLIC_KOMI_ENTRY_V1_QA=1` e abrir `/app?abertura=v1`. O laboratório independente fica em `/dev/motion/entry` e usa a proteção do Dev Hub (em build local de produção, `KOMA_ALLOW_DEV_HUB=true` só na bancada). A importação para comparação é local ao navegador e requer suporte a `ImageDecoder` (Chromium validado); a V1 embutida não depende dessa API.
- Expo: compilar QA com `EXPO_PUBLIC_KOMI_ENTRY_V1_QA=1`; abrir `komalocal:///?abertura=v1`. Entrada comum, parâmetros adicionais, destinos de operação e links com QR não pedem a abertura. Não é disparada pelo retorno do segundo plano. Para o APK de QA instalado: `adb shell am start -a android.intent.action.VIEW -d 'komalocal:///?abertura=v1' br.com.komafood.local.qa`.
- Sem a flag ou sem o acesso de QA explícito, a entrada segue como antes. A Home é montada por baixo; o overlay não gerencia sessão, navegação, checkout, boas-vindas ou autenticação. As futuras telas podem acoplar o mesmo componente e relógio, sem redirecionamento.
- Perfis com redução de movimento não reproduzem a animação. Falha ou atraso na arte de QA não impede a entrada.

## Trocar, testar e renderizar

1. Acrescentar o master versionado, sem sobrescrever o aprovado. `scripts/motion/extract-entry-v1.py <gif> <diretório>` reproduz a decodificação e compara todos os canais pixel a pixel. A ferramenta V1 exige exatamente as seis poses e a dimensão originais para impedir substituição acidental. Uma direção diferente deve receber sua própria configuração e versão.
2. Centralizar a apresentação em `packages/domain/entry-v1.ts`: duração, velocidade, escala, posição, fundo, permanência, saída, ativação e redução de movimento. Experimentar os parâmetros no Entry Lab antes de alterar o padrão. A importação no Lab não salva nem distribui o novo arquivo.
3. Na instalação já existente de Remotion, usar `scripts/motion/entry-v1-remotion.tsx` como entry point e `apps/web/public` como public dir. Composições `KomiEntryV1QA` e `KomiEntryV1OriginalCycle`. Remotion é de estúdio/QA e não entra nos bundles dos aplicativos.
4. `node --test tests/entry-v1.test.mjs` (Node com suporte à remoção de tipos TS) confere seis poses, saída, redução, desativação e entradas conflituosas.

**Status:** implementação experimental em branch separada. Isso não aprova estreia por padrão, publicação em loja/produção ou mudanças de identidade, Home, QR ou autenticação.

## Evidência local

- Render Remotion isolado: H.264, 390 × 844, 2,05 s a 60 fps no arquivo; ciclo do GIF original separado. As duas exportações decodificaram até o fim.
- Chromium no build local de QA: chegada real em 390 × 844 nos dois temas; pré-carregamento → poses 0 a 5 → Home, sem retorno da cortina nem erro JS. Em duas amostras a Home ficou pronta e visível após 2,45 s e 2,51 s desde a navegação, incluindo inicialização. Não são medidas de campo.
- Expo: verificação TypeScript e 136 testes de componentes em 31 suítes. O ensaio de componente cobre entrada exclusiva de QA, fallback, redução de movimento e retorno de segundo plano; não substitui evidência física.
- Contratos comerciais validados sem alteração; nenhuma mudança no KÔMA PDV. Abertura da versão pública continua inalterada.
