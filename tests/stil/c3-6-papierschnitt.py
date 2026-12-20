#!/usr/bin/env python3
# C3-6 Bogen: dieselbe Szene bei Papierschnitt-Stärke 0, 1 und 2. Aufruf:  python3 tests/stil/c3-6-papierschnitt.py <Ordner mit staerke-N.png> <Ausgabe.jpg>
import sys, os
from PIL import Image, ImageDraw
d0, out = sys.argv[1:3]
ims = [(q, Image.open(os.path.join(d0, f'staerke-{q}.png')).convert('RGB')) for q in (0, 1, 2)]
w, h = ims[0][1].size; B = Image.new('RGB', (3 * w + 20, h + 22), (251, 242, 218)); dr = ImageDraw.Draw(B)
for i, (q, im) in enumerate(ims):
    dr.text((8 + i * (w + 10), 4), 'staerke %d (%s)' % (q, ['aus', 'Standard', 'doppelt'][q]), fill=(30, 20, 20)); B.paste(im, (5 + i * (w + 10), 18))
B.save(out, quality=86); print(out, B.size)
