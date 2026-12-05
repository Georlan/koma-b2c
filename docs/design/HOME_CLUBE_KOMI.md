# KÔMI · Home, Etapa 07

Da [referência Duo Gourmet](https://www.duogourmet.com.br/), reaproveitamos a clareza entre benefício, condições e assinatura, não a marca, a regra da cortesia ou as promessas de economia. Na Home, a faixa do Clube ocupa uma única entrada após os restaurantes. O carrossel mantém Guia e Hambúrguer; a peça visual do Clube continua disponível no componente para contextos que não exibem a faixa.

## Apresentação e limites

- Clube KÔMI é o nome visual usado no consumidor. O contrato continua com `consumer_club.id = koma_clube` e seus preços aprovados. A faixa deriva os centavos do JSON canônico e mostra valor previsto, não contratação.
- `ClubHomeView` cobre visitante, membro, sem cobertura, não homologado, sem ofertas, carregamento e falha. Nenhum estado tem CTA de contratar ou resgatar. Sem fonte de disponibilidade, o padrão não assume homologação. Ver prévia abre a seção existente do Perfil na Web; o Expo usa a prévia informativa existente.
- QA web em desenvolvimento: `/app?clube=visitante`, `membro`, `sem-cobertura`, `nao-homologado`, `sem-ofertas`, `carregando`, `falha`. Em build de QA explícito, usar `NEXT_PUBLIC_KOMI_CLUB_DEMO=1`; na suíte, `PLAYWRIGHT_KOMI_CLUB_DEMO=1`. Expo permite parâmetro somente em `__DEV__`. Nada é ativado por URL no build comum.
- Apenas o ensaio de membro mostra pratos do catálogo sintético, com restaurante, preço normal, preço de membro, desconto, condições e elegibilidade. Exige cidade exata, parceiro aberto, item marcado disponível e estoque positivo na fixture. A vista agregada não usa ofertas como se pertencessem a uma cidade. Sem foto cadastrada, o cartão tem ícone, não uma fotografia atribuída a outro prato ou estabelecimento.
- Contratos de apresentação: `ClubAvailability`, `ClubHomeView`, `MemberPrice` e `SavingsSummary`. Economia só será exibida com resgates efetivamente confirmados em backend. O protótipo não inclui pagamento, QR, ledger, regras reais de desconto, contratação ou alterações no PDV.
- A lista mantém loja primeiro. O bloco de benefícios é distinto e contém apenas amostras marcadas. Avatares preservam o tamanho de 48 px. Laranja é ação/seleção; “Aberto” usa azul semântico com texto. Dock permanece compartilhada; pausa tem área de toque de 44 px.

Próximos gates: cobertura real, regras das lojas e homologação de assinatura e resgate documentadas em [CLUBE.md](../CLUBE.md). Nenhuma mudança de comissão, cobrança, contratos ou implantação de produção.

## Validação local

38 testes Chromium em 360/390 dp (quatro ensaios específicos de 360 não repetidos em 390), 45 testes Jest Expo e ambos os typechecks aprovados. A gravação demonstra a ida à prévia existente, a navegação entre benefícios sintéticos, Russas sem ofertas e Tabuleiro sem cobertura. Build em aparelho e contratação real não homologados.
