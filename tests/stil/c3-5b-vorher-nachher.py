#!/usr/bin/env python3
# C3-5b Bögen. Aufruf:  python3 tests/stil/c3-5b-vorher-nachher.py <vorher> <nachher> <vn.jpg> [<baeume.jpg>]
#  vn.jpg: Spielszenen vorher (links) gegen nachher (rechts); baeume.jpg: nur nachher: Wachstumsstufen x Jahreszeiten, Hecke, Wiese, Reste.
import sys, os
from PIL import Image, ImageDraw
v, n, out = sys.argv[1:4]; out2 = sys.argv[4] if len(sys.argv) > 4 else None
BG = (251, 242, 218)
def lade(o, k):
    f = os.path.join(o, k + '.png'); return Image.open(f).convert('RGB') if os.path.exists(f) else None
vn = ['obst-sommer', 'obst-herbst', 'obst-winter', 'obstgarten', 'hecke-sommer', 'wiese', 'herbst', 'winter', 'igel', 'laub', 'nistkasten', 'futterhaus']
paare = [(k, lade(v, k), lade(n, k)) for k in vn]; paare = [p for p in paare if p[1] and p[2]]
S = 0.8; h = int(max(max(a.height, b.height) for _, a, b in paare) * S) + 22; w = int(max(max(a.width, b.width) for _, a, b in paare) * S)
B = Image.new('RGB', (2 * w + 30, len(paare) * h + 6), BG); d = ImageDraw.Draw(B)
for i, (k, a, b) in enumerate(paare):
    y = 4 + i * h; d.text((8, y), k + ' vorher', fill=(30, 20, 20)); d.text((w + 20, y), k + ' nachher', fill=(30, 20, 20))
    for j, im in enumerate((a, b)): B.paste(im.resize((int(im.width * S), int(im.height * S))), (8 + j * (w + 12), y + 14))
B.save(out, quality=84); print(out, B.size)
if out2:
    ks = ['stufen-fruehling', 'stufen-sommer', 'stufen-herbst', 'stufen-winter', 'obst-fruehling', 'obst-sommer', 'obst-herbst', 'obst-winter', 'hecke-sommer', 'hecke-winter', 'wiese', 'igel', 'laub', 'nistkasten', 'futterhaus']
    ims = [(k, lade(n, k)) for k in ks]; ims = [(k, i) for k, i in ims if i]
    cols = 2; cw = max(i.width for _, i in ims); chh = max(i.height for _, i in ims) + 16
    rows = (len(ims) + cols - 1) // cols; C = Image.new('RGB', (cols * (cw + 8), rows * chh), BG); d = ImageDraw.Draw(C)
    for i, (k, im) in enumerate(ims):
        x, y = (i % cols) * (cw + 8), (i // cols) * chh; d.text((x + 4, y + 2), k, fill=(30, 20, 20)); C.paste(im, (x + 4, y + 16))
    C.save(out2, quality=84); print(out2, C.size)
