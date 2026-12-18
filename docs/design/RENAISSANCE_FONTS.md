# Fraunces no Renaissance (Web)

Arquivos WOFF2 locais, sob a [SIL Open Font License 1.1](../../apps/web/public/renaissance/fonts/LICENSE). Originais do KÔMI: `fraunces-latin-full-{normal,italic}.woff2` no commit `2492f013f1b12bf8febf8da7a8322defffb63b1d`.

Os arquivos em uso fixam os dois eixos que a interface não altera nos valores originais, `SOFT=0` e `WONK=1`. Preservam `wght`, `opsz`, todos os glifos mapeados e o estilo normal/itálico; não removem acentos ou dependem de CDN. Os arquivos originais também não eram buscados de CDN.

Reprodução com fontTools 4.46.0 e Brotli: `python3 -m fontTools.varLib.instancer ORIGINAL.woff2 SOFT=0 WONK=1 -o fraunces-latin-normal.woff2`. Para itálico, troque o arquivo de origem e o nome de saída.
