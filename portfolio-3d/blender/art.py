"""Zeichnet die Polaroids aus Jonas' Fotos."""
from PIL import Image, ImageDraw, ImageOps
import os
H = os.path.dirname(os.path.abspath(__file__)); P = H + '/../../src/components/photography/'

for i, f in enumerate(['IMG_6575.webp', 'IMG_6190 2.webp', 'IMG_9226.webp']):
    c = Image.new('RGB', (400, 480), '#fbf9f6')
    c.paste(ImageOps.fit(Image.open(P + f).convert('RGB'), (344, 344)), (28, 28)); c.save(H + f'/tex/pola{i}.png')
