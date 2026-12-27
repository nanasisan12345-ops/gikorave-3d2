"""The paintings of the great votive tablet, from the PNGs drawn by ChatGPT (docs/EMA_PROMPT.md) to assets/ema. Needs Pillow.
ema-pictures.py picture <drawing.png> <0 to 11>          one animal: 0 is 子, 7 is 未
ema-pictures.py letters <letters.png> <seals.png>        36 brush letters in even cells, and the two seals"""
from pathlib import Path
import sys
from PIL import Image, ImageChops
out = Path(__file__).parent.parent/'assets'/'ema'


def clean(im, lo, hi):
    return im.point(lambda v: 0 if v <= lo else 255 if v >= hi else round((v-lo)*255/(hi-lo)))
def bbox(im): return ImageChops.invert(im.convert('L')).point(lambda v: 255 if v > 40 else 0).getbbox()
def light(im, axis):
    """How light the picture is on average in every column (0) or row (1)."""
    return list(im.resize((im.width, 1) if axis == 0 else (1, im.height), Image.BOX).tobytes())
def bands(gray, axis, n):
    """The n bands of ink along an axis, cut in the emptiest place between them."""
    box = bbox(gray); a, b = box[axis], box[axis+2]; v = light(gray, axis); step = (b-a)/n; cuts = [max(0, a-6)]
    for i in range(1, n):
        c = a+i*step; w = int(step*.22); cuts.append(max(range(int(c-w), int(c+w)), key=lambda x: (v[x], -abs(x-c))))
    return cuts+[min(gray.size[axis], b+6)]


def picture(source, animal):
    im = Image.open(source).convert('RGB')
    im.resize((1250, round(1250*im.height/im.width)), Image.LANCZOS).save(out/f'{int(animal)}.webp', 'WEBP', quality=84, method=6)
def letters(source, seals, cell=150):
    im = clean(Image.open(source).convert('L'), 12, 236); rows = bands(im, 1, 6); found = []
    for j in range(6):
        band = im.crop((0, rows[j], im.width, rows[j+1])); cols = bands(band, 0, 6)
        for i in range(6):
            g = band.crop((cols[i], 0, cols[i+1], band.height))
            # The end of a stroke from the row above, cut off by the edge of the band, does not belong to this letter.
            v = light(g, 1); first = bbox(g)[1]; gap = [y for y in range(2, g.height//4) if v[y] >= 255 and y > first]
            if gap: g.paste(255, (0, 0, g.width, gap[-1]+1))
            found.append((i, j, g.crop(bbox(g))))
    k = (cell-8)/max(max(g.size) for _, _, g in found); sheet = Image.new('L', (6*cell, 6*cell), 255)
    for i, j, g in found:
        g = g.resize((round(g.width*k), round(g.height*k)), Image.LANCZOS)
        sheet.paste(g, (i*cell+(cell-g.width)//2, j*cell+(cell-g.height)//2))
    sheet.convert('RGB').save(out/'letters.webp', 'WEBP', quality=82, method=6)
    s = Image.merge('RGB', [clean(c, 0, 240) for c in Image.open(seals).convert('RGB').split()]); two = Image.new('RGB', (440, 220), (255, 255, 255))
    for i in range(2):
        h = s.crop((i*s.width//2, 0, (i+1)*s.width//2, s.height)); h = h.crop(bbox(h)); h = h.resize((212, round(212*h.height/h.width)), Image.LANCZOS)
        two.paste(h, (i*220+4, (220-h.height)//2))
    two.save(out/'seals.webp', 'WEBP', quality=86, method=6)


{'picture': picture, 'letters': letters}[sys.argv[1]](*sys.argv[2:4])
