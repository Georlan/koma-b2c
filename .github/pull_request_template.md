## Resumo
Descreva o que foi alterado e qual tarefa (`C12.xx` / `C4.xx`) este PR atende.

## Checklist de Governança KÔMA
- [ ] Não altera `sistema-gourmet-bistro` nem `product-contract.json` do PDV.
- [ ] Não expõe credenciais, chaves ou PII.
- [ ] Não usa dados reais de clientes nem o restaurante ID 6.
- [ ] `python3 tests/validate_contracts.py` passou.
- [ ] Testes automatizados (`pytest` / `tsc` / `build`) passaram localmente.
