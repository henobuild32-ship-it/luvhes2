"""Crée 3 images de test aux couleurs de la marque LUVHES pour simuler
des publications Facebook pendant la vérification du rendu."""
from PIL import Image, ImageDraw
import os

OUT = '/home/z/my-project/public/images/demo'
os.makedirs(OUT, exist_ok=True)

PALETTE = [
    [(20, 33, 61), (200, 16, 46), (245, 179, 1)],   # bleu nuit -> rouge -> jaune
    [(30, 79, 163), (30, 144, 255), (245, 179, 1)], # bleus -> jaune
    [(200, 16, 46), (233, 57, 70), (255, 183, 94)], # rouges -> orange
]

for i, (c1, c2, c3) in enumerate(PALETTE, start=1):
    w, h = 800, 600
    img = Image.new('RGB', (w, h), c1)
    d = ImageDraw.Draw(img)
    # dégradé vertical simple
    for y in range(h):
        t = y / h
        r = int(c1[0] * (1 - t) + c2[0] * t)
        g = int(c1[1] * (1 - t) + c2[1] * t)
        b = int(c1[2] * (1 - t) + c2[2] * t)
        d.line([(0, y), (w, y)], fill=(r, g, b))
    # disque décoratif
    d.ellipse([w - 260, 60, w - 60, 260], fill=c3)
    d.ellipse([60, h - 220, 220, h - 60], fill=(255, 255, 255))
    img.save(f'{OUT}/test-{i}.jpg', quality=88)

print('OK:', os.listdir(OUT))
