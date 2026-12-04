# Abertura mobile · R6 pixel

**Histórico:** a R6 foi substituída na prévia após o pedido de uma variante vetorial fiel à nova referência. [Versão atual e revisão](ABERTURA_ASSINATURA_R10.md). Os sprites permanecem no repositório.

O fundador rejeitou o modelo vetorial da R5: o personagem deixou de parecer o Komandinha. A R6 troca **o personagem**, não a identidade do KÔMA Local ou a Home. Nos dois temas, é a pixel art original, sem redesenho, rotação, filtro, alteração de silhueta ou deformação.

- [Nove PNGs canônicos e seus SHA-256](abertura-pixel-r6-sprites.json), conferidos com `Komandinha-Assets-Corrigidos`, manifesto `2026-11-29-clean`. Cinco arquivos são novos no repositório; quatro já pertenciam à B-4. A densidade nativa ×4 replica pixels (verificação do inverso). Nenhuma pose conceitual foi usada.
- **0–0,32 s:** close e piscada original.
- **0,32–1,15 s:** recuo por curva, com desaceleração e assentamento.
- **1,08–1,90 s:** quatro poses oficiais do aceno; a comanda abre com a dobra menta e a marca fica legível ao lado do mascote.
- **1,90–2,66 s:** saída completa do mascote; a marca encontra o cabeçalho antes da entrega de controle. A borda da comanda revela a Home já montada; não há screenshot da interface no runtime.
- A abertura curta de 420 ms, o pulo, proteção de QR/deep links e redução de movimento permanecem. A prévia continua em `/app?abertura=mobile-v2` ou, no Expo, `komalocal:///?abertura=mobile-v2`; a rota da B-4 `?abertura=preview` não mudou. Sem ativação padrão.

## Revisão e evidências

Remotion Player: 80 quadros a 30 fps por tema; inspecionados close, piscada, aceno, marca e saída. A prova do encaixe é a gravação em Chromium mobile (360 × 800), com a interface interativa depois da abertura. Os vídeos são material de revisão, não ativos da aplicação.

- Web: Next build e regressões em Chromium; mesmas capturas de referência da Home, sem alterações no carrossel. Os testes da prévia verificam que o mascote vem de um PNG canônico, nos dois temas.
- 160/161 amostras de callback em aproximadamente 2,66 s (claro/escuro), p95 de 16,7/16,8 ms, sem intervalos acima de 32 ms no ensaio. Não é medição em aparelho físico.
- Expo: TypeScript, 31 testes Jest, exportação Hermes Android e iOS. Amostragem e desempenho nativo ainda não homologados no aparelho, e a incompatibilidade preexistente de versões React/RN permanece fora desta revisão.

**Estado:** aprovação visual e homologação física pendentes. Sem merge, produção ou alteração no PDV/ID 6.
