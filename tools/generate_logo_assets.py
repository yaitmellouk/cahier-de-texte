from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

NAVY = "#071A2F"
TEAL = "#18B7A5"
GOLD = "#C8A24A"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf")
    if path.exists():
        return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()


def draw_mark(draw: ImageDraw.ImageDraw, x: int, y: int, size: int):
    s = size / 1024
    def r(v): return int(round(v * s))
    def box(x1, y1, x2, y2): return (x + r(x1), y + r(y1), x + r(x2), y + r(y2))

    # Custom "C" ledger frame: Cahier + structured class record.
    stroke = r(104)
    radius = r(52)
    draw.rounded_rectangle(box(190, 188, 810, 292), radius=radius, fill=NAVY)
    draw.rounded_rectangle(box(190, 188, 294, 836), radius=radius, fill=NAVY)
    draw.rounded_rectangle(box(190, 732, 810, 836), radius=radius, fill=NAVY)

    # Crisp right terminals, so the mark feels engineered instead of cartoon-like.
    draw.rectangle(box(706, 188, 810, 292), fill=NAVY)
    draw.rectangle(box(706, 732, 810, 836), fill=NAVY)

    # Inner lesson rhythm: "texte" as structured records, not a generic notebook page.
    draw.rounded_rectangle(box(390, 374, 724, 438), radius=r(32), fill=TEAL)
    draw.rounded_rectangle(box(390, 510, 642, 574), radius=r(32), fill=NAVY)
    draw.rounded_rectangle(box(390, 646, 724, 710), radius=r(32), fill=TEAL)

    # Restrained academic accent.
    draw.rounded_rectangle(box(742, 374, 806, 574), radius=r(32), fill=GOLD)
    draw.rectangle(box(742, 374, 806, 406), fill=GOLD)


def make_mark():
    scale = 4
    image = Image.new("RGBA", (1024 * scale, 1024 * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_mark(draw, 0, 0, 1024 * scale)
    image = image.resize((1024, 1024), Image.Resampling.LANCZOS)
    image.save(OUT / "cahier-de-texte-premium-mark.png")
    white = Image.new("RGBA", image.size, "#FFFFFF")
    white.alpha_composite(image)
    white.save(OUT / "cahier-de-texte-premium-mark-white.png")


def make_lockup():
    scale = 4
    image = Image.new("RGBA", (2200 * scale, 620 * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_mark(draw, 96 * scale, 66 * scale, 488 * scale)
    draw.text((690 * scale, 214 * scale), "Cahier de Texte", font=font(126 * scale, True), fill=NAVY)
    image = image.resize((2200, 620), Image.Resampling.LANCZOS)
    image.save(OUT / "cahier-de-texte-premium-lockup.png")
    white = Image.new("RGBA", image.size, "#FFFFFF")
    white.alpha_composite(image)
    white.save(OUT / "cahier-de-texte-premium-lockup-white.png")


def make_svg():
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="620" viewBox="0 0 2200 620" fill="none">
  <title>Cahier de Texte premium logo</title>
  <g transform="translate(96 66) scale(.4765625)">
    <rect x="190" y="188" width="620" height="104" rx="52" fill="{NAVY}"/>
    <rect x="190" y="188" width="104" height="648" rx="52" fill="{NAVY}"/>
    <rect x="190" y="732" width="620" height="104" rx="52" fill="{NAVY}"/>
    <rect x="706" y="188" width="104" height="104" fill="{NAVY}"/>
    <rect x="706" y="732" width="104" height="104" fill="{NAVY}"/>
    <rect x="390" y="374" width="334" height="64" rx="32" fill="{TEAL}"/>
    <rect x="390" y="510" width="252" height="64" rx="32" fill="{NAVY}"/>
    <rect x="390" y="646" width="334" height="64" rx="32" fill="{TEAL}"/>
    <rect x="742" y="374" width="64" height="200" rx="32" fill="{GOLD}"/>
    <rect x="742" y="374" width="64" height="32" fill="{GOLD}"/>
  </g>
  <text x="690" y="337" fill="{NAVY}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="126" font-weight="700">Cahier de Texte</text>
</svg>
'''
    (OUT / "cahier-de-texte-premium-lockup.svg").write_text(svg, encoding="utf-8")


if __name__ == "__main__":
    make_mark()
    make_lockup()
    make_svg()
