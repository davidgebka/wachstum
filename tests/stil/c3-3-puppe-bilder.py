#!/usr/bin/env python3
# Setzt die Ausschnitte von c3-3-puppe-bilder.js zum Posenblatt zusammen: je Pose eine Zeile mit f, q, s, qb, b; unten die Kleidung.
# Aufruf: python3 tests/stil/c3-3-puppe-bilder.py <Ordner mit pose-*.png> <Ziel.jpg> [Breite je Bild]
import sys, os, re
from PIL import Image, ImageDraw
ordner, ziel = sys.argv[1], sys.argv[2]; B = int(sys.argv[3]) if len(sys.argv) > 3 else 150
ANS = ['f', 'q', 's', 'qb', 'b']
def zeilen(pref):
    n = sorted({re.match(rf'{pref}-(.+)-(f|q|s|qb|b)\.png$', f).group(1) for f in os.listdir(ordner) if re.match(rf'{pref}-(.+)-(f|q|s|qb|b)\.png$', f)})
    return n
P, K = zeilen('pose'), zeilen('kleid')
if not P and not K: raise SystemExit('keine Bilder')
w0, h0 = Image.open(os.path.join(ordner, f'{"pose-"+P[0] if P else "kleid-"+K[0]}-f.png')).size
H = round(h0 * B / w0); L = 110; R = len(P) + len(K); spalten = 2 if R > 10 else 1
je = (R + spalten - 1) // spalten
sheet = Image.new('RGB', (spalten * (L + 5 * B + 8), je * H + 24), '#ffffff'); d = ImageDraw.Draw(sheet)
d.text((6, 4), 'Spalten: f, q, s, qb, b (Blick zur Kamera, dreiviertel, Seite, dreiviertel hinten, hinten)', fill='#333')
for i, name in enumerate(P + K):
    pref = 'pose' if i < len(P) else 'kleid'; c, r = divmod(i, je); x0 = c * (L + 5 * B + 8); y0 = 24 + r * H
    d.text((x0 + 4, y0 + H // 2 - 6), name, fill='#000')
    for j, v in enumerate(ANS):
        f = os.path.join(ordner, f'{pref}-{name}-{v}.png')
        if os.path.exists(f): sheet.paste(Image.open(f).convert('RGB').resize((B, H)), (x0 + L + j * B, y0))
sheet.save(ziel, quality=88); print(ziel, sheet.size)
