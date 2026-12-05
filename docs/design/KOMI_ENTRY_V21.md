# KÔMI · Refinamento da abertura V2.1

Revisão incremental do [PR #12](https://github.com/Georlan/koma-b2c/pull/12) a partir de `385ea6f`. Experimental, desativada na entrada comum. A V2 mantém sua direção e seus arquivos; a V1 continua como referência, não como padrão.

## Diagnóstico e escolha

Os três arquivos de referência de 390 × 844 foram conferidos com o mesmo SHA-256 dos arquivos entregues. O estudo isolado já mostrava a formação contínua aprovada. Na chegada real, em **1,60 s**, a capa da V2 já está parcialmente transparente, e o lettering creme ainda cruza o espaço do banner. O contraste do tema claro torna essa sobreposição mais evidente. Por volta de **1,83 s**, também fica visível a passagem entre duas opacidades da marca naquele tema.

Comparamos a mesma coreografia em dois tratamentos numa superfície neutra e no Entry Lab:

- **Revelação gradual:** a tela começa a aparecer durante o deslocamento. A leitura do destino é mais rápida, mas ainda aparece uma faixa cinza atrás da marca em movimento. Fica disponível para comparação.
- **Encaixe antes da revelação (escolhido):** em 1,60 s a trajetória já avançou aproximadamente 75%, mas a Home ainda está coberta. A marca chega ao alvo em 1,775 s e, já alinhada, adota a paleta clara por sobreposição progressiva com o mesmo lettering do cabeçalho. A camada escura sai sem mover a Home. Só então o overlay cede o lugar à marca real.

A duração-padrão é **2,00 s**. A centelha está mais contida, a fumaça tem uma pequena antecipação e as letras de cada lado entram em tempos próprios. Não foram adicionadas partículas, texturas ou efeitos de marca. Os cinco recortes transparentes e a centelha saem da versão aprovada; as curvas novas não deformam o desenho.

## Destinos e edição

O relógio central em `packages/domain/entry-v21.ts` não navega. O chamador declara **Home, boas-vindas, login, seleção de cidade ou link direto**. Só usa encaixe quando o destino é Home e há um alvo real válido. Sem alvo, apenas faz a saída. Isso não implementa telas futuras e não intercepta QR ou links operacionais.

- Web QA: `NEXT_PUBLIC_KOMI_ENTRY_V2_QA=1`, `/app?abertura=v2.1`. Somente a URL exata inicia a experiência.
- Expo QA: `EXPO_PUBLIC_KOMI_ENTRY_V2_QA=1`, `komalocal:///?abertura=v2.1`. O app preserva a navegação por link, saída por Back, segundo plano e movimento reduzido. Se a âncora não estiver pronta, revela a tela, não tenta adivinhar sua posição.
- Entry Lab: `/dev/motion/entry#entry-handoff`, protegido e sem item na navegação pública. As três versões continuam selecionáveis. A V2.1 controla posição e escala de partida/chegada, duração e início de cada movimento, easing, fundo, cor da tipografia (estudo), intensidade da centelha, permanência, saída, destino, velocidade e quadro. A posição de chegada do produto é medida a partir da marca real, sem alteração da Home.
- Remotion: `scripts/motion/entry-v21-remotion.tsx`. Composições `KomiEntryV21`, `KomiEntryV21Slow` e `KomiEntryV21Alternativas`, respectivamente 2 s, 4 s e comparação. Use `apps/web/public` para os ativos. O laboratório e o Remotion usam o mesmo relógio, sem motor novo no aplicativo.

## Matriz de verificação

`node --test tests/entry-v1.test.mjs tests/entry-v2.test.mjs tests/entry-v21.test.mjs` cobre os três relógios, a proteção de destinos e a comparação das curvas. A gravação de estudo é 60 FPS; o vídeo Web amostra o navegador real por posição da timeline. Essas exportações não são homologação de FPS em hardware Android ou iOS. Use os testes Web e Expo para distinguir build, render, fallback e execução em dispositivo.

### Evidência local

- **40 casos Playwright V2.1** nos perfis 320/360/390/430 e desktop. Foi exercitada a preservação da cidade sintética, não de uma conta de produção. Também foram exercitados *pageshow* com estado persistido simulado, falha de camada e 1,5 s de atraso de JavaScript sem reaparecimento após a Home. O Chromium deste ensaio não habilitou BFCache real, então não é evidência de cache nativo de navegação.
- Em oito amostras Chromium, nos quatro tamanhos móveis e dois temas, p95 de intervalo de frames de **16,7–16,8 ms**, 0–1 intervalos acima de 25 ms por amostra. Os tempos de navegação até a Home foram 2,149–2,253 s, incluindo bootstrap. Nenhum erro de página nas amostras. Resultado local aquecido, não medida física Android/iOS.
- Home real em claro e escuro, capturada em 390 × 844 por posição da timeline; estudo isolado com 120 quadros e câmera lenta com 240 quadros, ambos exportados em 60 FPS.
- Expo: typecheck, 32 suítes de componentes e testes de regressão da âncora que estabiliza após os insets. Sem alteração de conta real ou publicação.

A entrada fria do Expo QA reconhece somente o link nativo explícito antes de o roteador publicar os parâmetros, evitando mostrar a Home antes da animação. A splash inicial do sistema operacional está fora dessa camada e não foi redesenhada. O emulador Android mostrou a marca chegando ao cabeçalho real; o pré-carregamento não adivinha posições, e a revelação de segurança continua disponível se a âncora não puder ser medida. O aparelho físico não foi alterado.
