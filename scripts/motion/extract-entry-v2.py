"""Keep the approved wordmark intact while making its parts independently animatable.

Every nontransparent source pixel belongs to exactly one still layer. The ember is
intro-only art; it is not part of the reassembled brand. No frames are interpolated.
"""
from pathlib import Path
from PIL import Image, ImageChops
import math

root = Path(__file__).resolve().parents[2]
brand = root / "apps/web/public/brand"
source = Image.open(brand / "komi/komi-wordmark-dark.png").convert("RGBA")
assert source.size == (320, 146)
out = brand / "entry-v2"
out.mkdir(exist_ok=True)
roles = ("smoke", "face", "left", "right", "accents")
layers = {role: Image.new("RGBA", source.size) for role in roles}

art = source.load()
w, h = source.size

# Above this alpha threshold all the main shapes are distinct. Assigning connected
# components avoids slicing through the letter K while its pieces are in motion.
active = {(x, y) for y in range(h) for x in range(w) if art[x, y][3] >= 8}
components = []
while active:
    seed = active.pop()
    component, queue = [seed], [seed]
    while queue:
        x, y = queue.pop()
        for dx, dy in ((1, 0), (0, 1), (0, -1), (-1, 0)):
            point = (x + dx, y + dy)
            if point in active:
                active.remove(point)
                queue.append(point)
                component.append(point)
    components.append(component)
components.sort(key=len, reverse=True)
order = ("right", "face", "left", "left", "right", "smoke", "right", "smoke")
assert [len(c) for c in components[:len(order)]] == [6105, 3758, 3483, 2404, 2031, 1208, 950, 558]
labels = {}
for index, component in enumerate(components):
    role = order[index] if index < len(order) else "accents"
    labels.update((point, role) for point in component)

halo = sorted((dx * dx + dy * dy, dx, dy) for dx in range(-4, 5) for dy in range(-4, 5))
for y in range(h):
    for x in range(w):
        pixel = art[x, y]
        if not pixel[3]:
            continue
        role = labels.get((x, y))
        if role is None:
            role = next((labels[x + dx, y + dy] for _, dx, dy in halo if (x + dx, y + dy) in labels), "accents")
        layers[role].putpixel((x, y), pixel)

surface = Image.new("RGBA", source.size, "#100d0f")
combined = surface.copy()
for role, layer in layers.items():
    combined.alpha_composite(layer)
    layer.save(out / f"{role}.png", optimize=True)
surface.alpha_composite(source)
assert ImageChops.difference(surface, combined).convert("RGB").getbbox() is None
assert sum(sum(1 for a in layer.getchannel("A").getdata() if a) for layer in layers.values()) == sum(
    1 for a in source.getchannel("A").getdata() if a
)

spark = Image.new("RGBA", source.size)
for y in range(34, 112):
    for x in range(121, 199):
        dx, dy = x - 160, y - 72
        core = math.exp(-((dx / 3.9) ** 2 + (dy / 2.9) ** 2))
        halo = math.exp(-((dx / 12.2) ** 2 + (dy / 10.7) ** 2))
        a = round(min(255, (228 * core) + (66 * halo)))
        if a:
            spark.putpixel((x, y), (250, round(109 + 92 * core), round(24 + 77 * core), a))
spark.save(out / "spark.png", optimize=True)
