# Escopo Definitivo do MVP (`C7` + Revisão `v0.19`)

## 1. Incluído no Lançamento (`P0`)
- **Marketplace & Pedidos:** Catálogo amplo (parceiros + catalogados não parceiros claramente diferenciados), busca convencional (`PostGIS` + `pg_trgm` + `unaccent`), mapa (`MapLibre + Protomaps`), filtros (preço, categoria, horário/aberto agora), recomendações determinísticas básicas, carrinho, checkout, delivery próprio, retirada, consumo presencial, agendamento, reservas simples (se homologadas), recompra, Pix online, cartão online, pagamento presencial/entrega/retirada.
- **Identidade & Retenção Leve:** Navegação livre sem login (auth só para comprar/interagir), 5 abas (`Início`, `Explorar`, `Registrar`, `Pedidos`, `Perfil`), perfil público (gastos privados), 4 pratos favoritos, 4 restaurantes favoritos, diário gastronômico, avaliações verificadas (QR/pedido) e não verificadas (excluídas dos rankings oficiais), DNA básico, estatísticas básicas, desafios/conquistas/rankings locais (só avaliações verificadas), lista `Quero Provar`, alertas de promoção opt-in, cards compartilháveis, coleta de eventos para Wrapped anual.
- **Parceiros & Operação:** Gestor de Pedidos Web/PWA (Fluxo B sem PDV), Bridge versionado com KÔMA PDV (Fluxo A), KÔMA Clube (ativado somente se cumprir critérios de cobertura e homologação), verificação de consumo por QR dinâmico HMAC, Super Admin B2C.

## 2. Adiado para Roadmap (`v0.19` — Não implementar no MVP)
- Vouchers pré-pagos, vales-presente e experiências pagas antecipadamente.
- Carteira de saldo e cashback financiado pelo caixa do KÔMA.
- Publicidade / KÔMA Ads / AdMob / SDKs de anúncios / créditos publicitários.
- Feeds sociais completos (`Seguindo`, `Explorar` com posts, seguidores, curtidas, comentários).
- Conectores específicos para PDVs externos (BeeFood/Saipos/GrandChef) — manter apenas contrato preparado.
- Assinatura digital premium e busca avançada em linguagem natural por IA.
