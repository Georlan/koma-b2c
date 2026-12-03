"""Generates 6 print-ready SVG marketing pieces with software-generated QR codes (never AI-drawn QRs)."""
from pathlib import Path
import xml.etree.ElementTree as ET
import qrcode
import qrcode.image.svg

OUT = Path(__file__).resolve().parent / "generated"
OUT.mkdir(parents=True, exist_ok=True)

SPECS = [
    ("adesivo_p_camp_a.svg", "a001", "Você conhece mesmo sua cidade?", "Descubra o que você ainda não provou.", "Komandinha Investigador", "Adesivo P (8x8cm)", "#05c49d"),
    ("adesivo_m_camp_b.svg", "b001", "Tá com fome?", "Tem coisa boa mais perto do que você imagina.", "Komandinha Faminto", "Adesivo M (12x12cm)", "#10b981"),
    ("cartaz_a5_camp_c.svg", "c001", "Venda mais sem trocar de sistema.", "Conheça o KÔMA Local.", "Komandinha Empresário", "Cartaz A5", "#05c49d"),
    ("cartaz_a4_camp_d.svg", "d001", "Seu sistema complica mais do que ajuda?", "Conheça uma alternativa.", "Komandinha Explorador", "Cartaz A4", "#00875f"),
    ("display_balcao_camp_e.svg", "e001", "Comer bem não precisa custar tanto.", "Conheça o KÔMA Clube.", "Komandinha Econômico", "Display de Balcão", "#10b981"),
    ("display_mesa_camp_f.svg", "f001", "Algo está chegando à sua cidade.", "Escaneie e entre na lista.", "Komandinha Misterioso", "Display de Mesa", "#05c49d"),
]


def qr_path_data(url: str) -> tuple[str, str]:
    img = qrcode.make(
        url,
        image_factory=qrcode.image.svg.SvgPathImage,
        border=4,
        box_size=10,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
    )
    raw = img.to_string().decode("utf-8")
    root = ET.fromstring(raw)
    viewbox = root.attrib.get("viewBox", "0 0 410 410")
    path_el = root.find("{http://www.w3.org/2000/svg}path")
    d = path_el.attrib["d"] if path_el is not None else ""
    return viewbox, d


def komandinha_badge(accent: str, role: str) -> str:
    # Original minimalist geometric Komandinha mascot emblem (hat/bowl silhouette + eyes)
    return f"""
    <g transform="translate(36, 36)">
      <circle cx="32" cy="32" r="30" fill="{accent}" fill-opacity="0.16" stroke="{accent}" stroke-width="2.5"/>
      <path d="M16 36 C16 24, 48 24, 48 36 Z" fill="{accent}"/>
      <rect x="20" y="36" width="24" height="10" rx="5" fill="#ffffff"/>
      <circle cx="27" cy="41" r="2" fill="#071c17"/>
      <circle cx="37" cy="41" r="2" fill="#071c17"/>
      <text x="76" y="28" fill="#81dfcb" font-family="Space Grotesk, sans-serif" font-size="14" font-weight="700">KÔMA</text>
      <text x="76" y="47" fill="#d6e2dc" font-family="Inter, sans-serif" font-size="11">{role}</text>
    </g>"""


for filename, code, title, subtitle, role, fmt_label, accent in SPECS:
    qr_url = f"https://komafood.com.br/q/{code}"
    vb, d = qr_path_data(qr_url)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <rect width="600" height="800" rx="28" fill="#0a0d0c"/>
  <rect x="16" y="16" width="568" height="768" rx="22" fill="#121614" stroke="{accent}" stroke-opacity="0.35" stroke-width="2"/>
  {komandinha_badge(accent, role)}
  <text x="564" y="58" text-anchor="end" fill="#889c93" font-family="Inter, sans-serif" font-size="12">{fmt_label} · ID {code}</text>

  <foreignObject x="40" y="130" width="520" height="220">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#ffffff;font-family:'Space Grotesk',Inter,sans-serif;">
      <div style="font-size:38px;font-weight:700;line-height:1.15;margin-bottom:16px;">{title}</div>
      <div style="font-size:22px;color:#d6e2dc;font-family:Inter,sans-serif;line-height:1.35;">{subtitle}</div>
    </div>
  </foreignObject>

  <!-- Quiet-zone container for functional software-generated QR Code -->
  <rect x="140" y="365" width="320" height="320" rx="20" fill="#ffffff"/>
  <svg x="160" y="385" width="280" height="280" viewBox="{vb}">
    <path d="{d}" fill="#071c17"/>
  </svg>

  <text x="300" y="728" text-anchor="middle" fill="#81dfcb" font-family="Space Grotesk, sans-serif" font-size="18" font-weight="700">komafood.com.br/q/{code}</text>
  <text x="300" y="756" text-anchor="middle" fill="#889c93" font-family="Inter, sans-serif" font-size="12">Aponte a câmera · Material oficial KÔMA · Uso autorizado</text>
</svg>
"""
    (OUT / filename).write_text(svg, encoding="utf-8")

print(f"GENERATED_{len(SPECS)}_SVG_MATERIALS")
