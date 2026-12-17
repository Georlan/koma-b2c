"""Conferência offline das projeções do KÔMI, em reais inteiros."""

from pathlib import Path
import re

MODEL = Path(__file__).resolve().parents[1] / "docs" / "MODELO_FINANCEIRO.md"

# Resultado do ecossistema menos resultado B2C publicado em 2492f01.
# Estes valores não representam receitas de PDV medidas.
PDV_DELTAS = {
    "10 / 250 Mod": 85,
    "20 / 500 Cons": -15,
    "20 / 500 Mod": 170,
    "40 / 1.000 Cons": -30,
    "40 / 1.000 Mod": 324,
    "40 / 1.000 Otim": 679,
    "100 / 5.000 Cons": 210,
    "100 / 5.000 Mod": 819,
    "100 / 5.000 Otim": 1599,
    "300 / 10.000 Mod": 2572,
}


def reais(cell: str) -> int:
    if not re.fullmatch(r"[+−-]?\d{1,3}(?:\.\d{3})*", cell):
        raise ValueError(f"Valor inválido em reais inteiros: {cell!r}")
    return int(cell.replace(".", "").replace("−", "-"))


def validate(markdown: str) -> None:
    rows = {}
    for line in markdown.splitlines():
        if not line.startswith("| ") or line.startswith(("| Cenário moderado ", "| Lojas / MAU ")):
            continue
        label, *cells = [cell.strip() for cell in line.strip("|").split("|")]
        if label in rows:
            raise ValueError(f"Cenário duplicado: {label}")
        rows[label] = tuple(map(reais, cells))

    expected = set(PDV_DELTAS) | {"Com Clube", "Sem Clube"}
    if rows.keys() != expected:
        raise ValueError(f"Verifique os cenários: {expected ^ rows.keys()}")
    for label, delta in PDV_DELTAS.items():
        gmv, gross, margin, other, before, team, b2c, pdv, ecosystem = rows[label]
        if margin - other != before or before - team != b2c:
            raise ValueError(f"{label} tem divergência nas despesas ou no resultado B2C")
        if pdv != delta or b2c + pdv != ecosystem:
            raise ValueError(f"{label} tem divergência na parcela PDV ou no ecossistema")
        if label == "40 / 1.000 Mod" and rows["Com Clube"] != (gmv, gross, before, team, b2c):
            raise ValueError("Cenário com Clube difere da referência moderada de 40 lojas")

    gmv, gross, before, team, b2c = rows["Sem Clube"]
    if (gmv, team) != (rows["Com Clube"][0], rows["Com Clube"][3]):
        raise ValueError("GMV e equipe devem coincidir na comparação com e sem Clube")
    if (gross, before) != (6336, 3062) or before - team != b2c:
        raise ValueError("Verifique a hipótese sem Clube e o resultado após equipe")


def test_financial_model() -> None:
    validate(MODEL.read_text(encoding="utf-8"))


if __name__ == "__main__":
    test_financial_model()
    print("OK · 10 cenários de escala e comparação com e sem Clube")
