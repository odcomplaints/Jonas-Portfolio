"""Zeichnet das Tribal-Poster und die Polaroids (eigene Motive bzw. Jonas' Fotos)."""
from PIL import Image, ImageDraw, ImageOps
import math, os
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../src/components/photography/'

def blade(p0, p1, p2, p3, w, n=60):
    """Klinge entlang einer Bezierkurve: spitz, bauchig, spitz."""
    L, R = [], []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        x = u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0]
        y = u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]
        dx = 3*u*u*(p1[0]-p0[0]) + 6*u*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0])
        dy = 3*u*u*(p1[1]-p0[1]) + 6*u*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1])
        l = math.hypot(dx, dy) or 1; h = w * math.sin(math.pi * t**.75)**.9
        L.append((x - dy/l*h, y + dx/l*h)); R.append((x + dy/l*h, y - dx/l*h))
    return L + R[::-1]

def tribal(size=1024, bg='#efece8', ink='#141414', accent='#e5322d'):
    S = 2; W, Hh = size * S, int(size * 1.35) * S
    im = Image.new('RGB', (W, Hh), bg); d = ImageDraw.Draw(im); k = W / 1000
    B = [((0,-560),(60,-400),(40,-260),(0,-120),26), ((0,-420),(150,-470),(300,-420),(330,-250),24),
         ((330,-250),(330,-120),(200,-90),(60,-170),20), ((20,-200),(180,-200),(330,-60),(400,130),30),
         ((60,-60),(220,-40),(250,120),(130,230),28), ((400,-180),(330,-20),(260,40),(140,50),18),
         ((0,-60),(90,60),(80,220),(0,420),30), ((130,230),(60,300),(50,400),(110,520),18),
         ((60,150),(240,220),(300,330),(230,480),20), ((180,-330),(240,-300),(240,-230),(170,-210),12)]
    for i, b in enumerate(B):
        for s in (1, -1):
            pts = [(W/2 + s*x*k, Hh/2 + y*k*1.02) for x, y in b[:4]]
            d.polygon(blade(*pts, b[4]*k), fill=accent if i in (5, 9) else ink)
    return im.resize((W // S, Hh // S), Image.LANCZOS)

tribal().save(H + '/tex/poster.png')
for i, f in enumerate(['IMG_6575.webp', 'IMG_6190 2.webp', 'IMG_9226.webp']):
    c = Image.new('RGB', (400, 480), '#fbf9f6')
    c.paste(ImageOps.fit(Image.open(P + f).convert('RGB'), (344, 344)), (28, 28)); c.save(H + f'/tex/pola{i}.png')
