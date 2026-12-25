"""Gebackene Bilder verkleinern und Schatten freistellen."""
import sys, os, shutil, numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); B, O = sys.argv[1] + '/', H + '/../public/models/'
os.makedirs(O, exist_ok=True)
NAME = 'name_wall' if os.path.exists(B + 'glow.webp') else 'studio' if os.path.exists(B + 'studio.glb') else 'name_floor'   # Ordner aus name.py oder studio.py
for n in ('room_a', 'room_b', 'boxes'):
    if os.path.exists(B + n + '.png') and Image.open(B + n + '.png').size[0] == 2048: Image.open(B + n + '.png').convert('RGB').save(O + n + '.webp', quality=88, method=5)
f = lambda p: np.asarray(Image.open(p).convert('RGB').filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
def L(x): return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
def G(x): return np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1/2.4) - .055)
if os.path.exists(B + 'chair.png'): Image.open(B + 'chair.png').convert('RGB').save(O + 'chair.webp', quality=88, method=5)
for n in ('floor', 'wall', 'bfloor', 'shade'):
    if not os.path.exists(B + n + '1.png') or not os.path.exists(B + n + '0.png'): continue
    r = G(np.clip(L(f(B + n + '1.png')) / np.maximum(L(f(B + n + '0.png')), .02), 0, 1)); r = np.clip((r - .015) / .975, 0, 1)
    a = 1 - r.max(2); a = np.maximum(a, (1 - r).max(2) * .9); c = np.clip((r - (1 - a[..., None])) / np.maximum(a[..., None], 1e-3), 0, 1)
    h, w = a.shape; y, x = np.mgrid[0:h, 0:w]; top = y if n != 'floor' else y + w; bot = h-1-y if n != 'wall' else h-1-y + w   # an der Raumkante nicht ausblenden
    e = np.minimum.reduce([x, top, w-1-x, bot]) / (w * (.12 if n == 'shade' else .06)); a = a * np.clip(e, 0, 1)
    Image.fromarray((np.dstack([c, a]) * 255).astype('uint8'), 'RGBA').save(O + (NAME + '_shade' if n == 'shade' else 's' + n if NAME == 'studio' else n) + '.webp', quality=90, method=5, exact=True)
if NAME == 'studio':
    for n in ('studio', 'rug', 'shirt_light', 'shirt_back', 'hanger'): Image.open(B + n + '.png').convert('RGB').save(O + n + '.webp', quality=88, method=5)
    for n in ('studio', 'shirt', 'can'): shutil.copy(B + n + '.glb', O)
    sys.exit()
if os.path.exists(B + 'letters.png'):
    Image.open(B + 'letters.png').convert('RGB').save(O + NAME + '.webp', quality=88, method=5); shutil.copy(B + 'name.glb', O + NAME + '.glb')
    if os.path.exists(B + 'bin.png'): Image.open(B + 'bin.png').convert('RGB').save(O + 'bin.webp', quality=88, method=5)
    if os.path.exists(B + 'glow.webp'): shutil.copy(B + 'glow.webp', O + 'name_glow.webp')
    sys.exit()
for n in ('poster', 'pola0', 'pola1', 'pola2'): Image.open(H + f'/tex/{n}.png').save(O + n + '.webp', quality=88)
for n in ('room.glb', 'boxes.glb'):
    if os.path.exists(B + n): shutil.copy(B + n, O + n)
