"""Make Elipbe's app icons (python tools/make_icons.py): the orange-pink-purple tile with the first
letter ئا in white, and the white crescent and star of the Kök Bayraq (East Turkistan flag)."""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, 'fonts', 'UKIJTuzQB.ttf')
# "ئا" drawn with presentation forms in visual order (left to right): alef final, then yeh-hamza initial.
TEXT = 'ﺎﺋ'
SHADOW = (120, 30, 70, 110)


def gradient(size):
    img = Image.new('RGB', (size, size))
    px = img.load()
    stops = [(0.0, (255, 154, 61)), (0.6, (255, 94, 126)), (1.0, (184, 92, 255))]
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
                if t <= t1:
                    k = (t - t0) / (t1 - t0)
                    px[x, y] = tuple(round(a + (b - a) * k) for a, b in zip(c0, c1))
                    break
    return img


def emblem_mask(S, cx, cy, R):
    """The crescent and star of the Kök Bayraq: a crescent opening to the right and a five-pointed
    star beside it, one point towards the crescent (proportions as in the flag)."""
    m = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(m)
    d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=255)
    ix, r = cx + 0.25 * R, 0.8 * R
    d.ellipse((ix - r, cy - r, ix + r, cy + r), fill=0)
    sx, so = cx + 1.5 * R, 0.48 * R
    pts = []
    for i in range(10):
        a = math.pi + i * math.pi / 5
        rr = so if i % 2 == 0 else so * 0.382
        pts.append((sx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=255)
    return m


def tile(size, letter_scale, rounded, emblem=None):
    """emblem: (x, y, R) as parts of the size: where the middle of the crescent-and-star sits, and
    the crescent's radius. None: no emblem (the tiny favicon)."""
    S = size * 4  # draw big, then shrink for smooth edges
    bg = gradient(S // 4).resize((S, S), Image.BICUBIC)
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    mask = Image.new('L', (S, S), 0)
    md = ImageDraw.Draw(mask)
    if rounded:
        md.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.22), fill=255)
    else:
        md.rectangle((0, 0, S, S), fill=255)
    img.paste(bg, (0, 0), mask)
    d = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT, int(S * letter_scale))
    l, t, r, b = d.textbbox((0, 0), TEXT, font=font)
    x = (S - (r - l)) / 2 - l
    y = (S - (b - t)) / 2 - t + S * 0.02
    shadow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).text((x, y + S * 0.025), TEXT, font=font, fill=SHADOW)
    if emblem:
        ex, ey, er = emblem
        R = S * er
        cx = S * ex - 0.49 * R  # the emblem reaches from cx - R to cx + 1.98 R
        em = emblem_mask(S, cx, S * ey, R)
        low = Image.new('L', (S, S), 0)
        low.paste(em, (0, int(S * 0.012)))  # the emblem's shadow, a little lower
        shadow.paste(SHADOW, (0, 0), low)
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(S * 0.01)))
    d.text((x, y), TEXT, font=font, fill=(255, 255, 255, 255))
    if emblem:
        img.paste((255, 255, 255, 255), (0, 0), em)
    return img.resize((size, size), Image.LANCZOS)


out = os.path.join(ROOT, 'icons')
CORNER = (0.75, 0.24, 0.075)  # top right, where the old yellow star was
tile(512, 0.50, True, CORNER).save(os.path.join(out, 'icon-512.png'))
tile(192, 0.50, True, CORNER).save(os.path.join(out, 'icon-192.png'))
tile(512, 0.38, False, (0.68, 0.30, 0.06)).save(os.path.join(out, 'maskable-512.png'))  # inside the safe circle
tile(180, 0.46, False, CORNER).convert('RGB').save(os.path.join(out, 'apple-touch-icon.png'))
tile(32, 0.62, True).save(os.path.join(out, 'favicon-32.png'))
print('icons written')
