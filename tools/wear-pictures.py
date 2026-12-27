"""Puts the layers rendered by tools/blender/wear.py into assets/wear/, small enough to travel in the page.
Run: python tools/wear-pictures.py <folder with the png files>"""
import sys
from pathlib import Path
from PIL import Image

source, target = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'assets' / 'wear'
target.mkdir(parents=True, exist_ok=True)
total = 0
for f in sorted(source.glob('*-*.png')):
    im = Image.open(f).convert('RGBa')
    # Three dots for a unit of the drawings; the thin glasses keep a few more.
    if not f.name.startswith(('glasses-', 'shades-')): im = im.resize((im.width * 3 // 4, im.height * 3 // 4), Image.LANCZOS)
    else: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    to = target / (f.stem + '.webp')
    im.convert('RGBA').save(to, quality=86, alpha_quality=95, method=6)
    total += to.stat().st_size
print(round(total / 1024), 'KiB')
