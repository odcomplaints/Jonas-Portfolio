"""Drucke für die Shirts im Fotostudio und das Etikett der Cola-Dose.  python shirts.py
Eigenes Shirt: freigestelltes Foto (PNG mit Transparenz, Vorderseite) nach blender/shirts/<id>.png legen und unten in SHIRTS eintragen.
Einträge mit draw=... sind Platzhalter, bis es das echte Shirt gibt."""
import os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../public/models/'; N = 1024
BLK, BONE, RED, GRY = (36, 34, 39), (236, 228, 216), (214, 44, 38), (196, 190, 186)

def photo(name):
    """Foto auf den Umriss zuschneiden; ganz dunkle Stellen auf Stoffschwarz anheben, der Rand wird aufgefüllt."""
    im = cv2.imread(f'{H}/shirts/{name}.png', cv2.IMREAD_UNCHANGED); a = (im[..., 3] > 127).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(a); k = 1 + st[1:, 4].argmax(); a = (lab == k).astype(np.uint8); x, y, w, h = st[k][:4]
    a, c = a[y:y + h, x:x + w], im[y:y + h, x:x + w, :3]; inner = cv2.erode(cv2.copyMakeBorder(a, 1, 1, 1, 1, cv2.BORDER_CONSTANT), np.ones((5, 5), np.uint8))[1:-1, 1:-1]
    base = np.median(c[inner > 0], 0); c = c.copy(); c[inner == 0] = base; c = np.maximum(c, np.array(BLK[::-1], np.uint8))
    return Image.fromarray(cv2.cvtColor(cv2.resize(c, (N, N), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB))

# Pixelschrift: 5x7-Raster, breit gezogen wie auf dem ersten Shirt
F = {k: v.split() for k, v in {
 'a': '00000 00000 01110 00001 01111 10001 01111', 'b': '10000 10000 11110 10001 10001 10001 11110', 'c': '00000 00000 01110 10000 10000 10001 01110', 'd': '00001 00001 01111 10001 10001 10001 01111', 'e': '00000 00000 01110 10001 11111 10000 01110',
 'f': '00110 01001 01000 11100 01000 01000 01000', 'g': '00000 01111 10001 10001 01111 00001 01110', 'h': '10000 10000 11110 10001 10001 10001 10001', 'i': '00100 00000 01100 00100 00100 00100 01110', 'k': '10000 10010 10100 11000 10100 10010 10001', 'l': '01100 00100 00100 00100 00100 00100 01110',
 'm': '00000 00000 11010 10101 10101 10101 10101', 'n': '00000 00000 11110 10001 10001 10001 10001', 'o': '00000 00000 01110 10001 10001 10001 01110', 'p': '00000 11110 10001 10001 11110 10000 10000', 'r': '00000 00000 10110 11001 10000 10000 10000', 's': '00000 00000 01111 10000 01110 00001 11110',
 't': '01000 01000 11100 01000 01000 01001 00110', 'u': '00000 00000 10001 10001 10001 10011 01101', 'w': '00000 00000 10001 10101 10101 10101 01010', 'y': '00000 10001 10001 10001 01111 00001 01110', '-': '00000 00000 00000 11111 00000 00000 00000', '$': '00100 01111 10100 01110 00101 11110 00100',
 '0': '01110 10001 10011 10101 11001 10001 01110', '4': '00010 00110 01010 10010 11111 00010 00010', ':': '00000 00100 00100 00000 00100 00100 00000', '_': '00000 00000 00000 00000 00000 00000 11111'}.items()}
def text(d, x, y, t, col, px=7, py=5):
    for ch in t:
        for j, row in enumerate(F.get(ch, [])):
            for i, b in enumerate(row):
                if b == '1': d.rectangle([x + i * px, y + j * py, x + (i + 1) * px - 1, y + (j + 1) * py - 1], fill=col)
        x += 6 * px
def wide(t, px): return len(t) * 6 * px - px
def lines(col, *ls, y=300, px=8, py=9, gap=30):
    def go(im):
        d = ImageDraw.Draw(im); x = (N - max(wide(l, px) for l in ls)) // 2 + 6
        for i, l in enumerate(ls): text(d, x, y + i * (7 * py + gap), l, col, px, py)
    return go
def globe(im):
    """Weltkugel aus Jonas' OD-Complaints-Projekt"""
    g = np.asarray(Image.open(H + '/../public/projects/od-complaints.webp').convert('RGB').resize((520, 560), Image.LANCZOS), np.float32) / 255
    a = g.max(2, keepdims=True); b = np.asarray(im, np.float32); x, y = (N - 520) // 2, 250; p = b[y:y + 560, x:x + 520]; b[y:y + 560, x:x + 520] = p * (1 - a) + g / np.maximum(a, 1e-3) * a * np.array([238, 230, 222]); im.paste(Image.fromarray(b.astype('uint8')))
def loop(im):
    d = ImageDraw.Draw(im)   # gestapeltes Fehlerfenster
    for i in range(4):
        x, y = 330 + i * 40, 270 + i * 58; d.rectangle([x, y, x + 260, y + 175], fill=BONE, outline=BLK, width=7); d.rectangle([x, y, x + 260, y + 38], fill=BLK)
    text(d, x + 40, y + 78, 'ok', RED, 9, 9); text(d, x + 160, y + 78, 'no', BLK, 6, 9)

SHIRTS = [('npm-run-dev', None, None), ('git-push', BONE, lines(RED, 'git push', '--force')), ('od-world', BLK, globe), ('404-sleep', RED, lines(BONE, '404', 'sleep not found', px=6, py=9)), ('dialog', GRY, loop), ('sudo-coffee', BLK, lines(BONE, '$ sudo make', 'coffee_', px=7))]

def shirt(name, base, draw):
    if not draw: im = photo(name)
    else:
        im = Image.new('RGB', (N, N), base); draw(im); d = ImageDraw.Draw(im)
        # Naht am Kragen, an den Ärmeln und am Saum
        c = tuple(int(v * .86) if sum(base) > 200 else v + 12 for v in base); d.arc([396, -120, 640, 118], 0, 180, fill=c, width=5); d.line([0, N - 26, N, N - 26], fill=c, width=4)
    im.save(f'{O}shirt_{name}.webp', quality=90, method=6)

def can():
    W, Q = 1536, 768; im = Image.new('RGB', (W, Q), (24, 23, 25)); d = ImageDraw.Draw(im); f = lambda s: ImageFont.truetype(os.environ['CANFONT'], s)
    # Reihenfolge wie die UV-Streifen in studio.py, v läuft von unten nach oben
    metal = lambda a, b: d.rectangle([0, Q * (1 - b), W, Q * (1 - a)], fill=(196, 192, 190)); metal(0, .1); metal(.88, 1); d.rectangle([0, Q * (1 - .125), W, Q * (1 - .11)], fill=RED); d.rectangle([0, Q * (1 - .845), W, Q * (1 - .83)], fill=RED)
    for x in (0, W // 2):
        t = Image.new('L', (760, 420)); q = ImageDraw.Draw(t); q.text((380, 150), 'Cola', font=f(185), fill=255, anchor='mm'); t = t.transform(t.size, Image.AFFINE, (1, .22, -46, 0, 1, 0), Image.BICUBIC); im.paste(Image.new('RGB', t.size, (236, 42, 34)), (x + 102, 190), t)
        q = [(x + 290 + i * 3.9, 430 + 16 * np.sin(i / 96 * 6.28)) for i in range(97)]; d.line(q, fill=(236, 42, 34), width=12, joint='curve')
        d.text((x + 476, 520), 'ZERO', font=f(96), fill=(240, 236, 232), anchor='mm')
    # Licht von links vorn, dazu ein schmaler Glanzstreifen
    a = np.arange(W) / W * 2 * np.pi; n = np.cos(a - np.radians(225)); k = (.58 + .5 * np.maximum(n, 0))[None, :, None]; g = (np.exp(-((a - np.radians(268)) / .07) ** 2) * 60)[None, :, None]
    im = Image.fromarray(np.clip(np.asarray(im, np.float32) * k + g, 0, 255).astype('uint8'))
    im.save(O + 'can.webp', quality=92, method=6)

for a in SHIRTS: shirt(*a)
if os.environ.get('CANFONT'): can()
