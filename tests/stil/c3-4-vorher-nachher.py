#!/usr/bin/env python3
# Setzt das Vorher-Nachher-Blatt der Tiere zusammen: python3 stil/c3-4-vorher-nachher.py <Ordner alt> <Ordner neu> <Ausgabe.jpg>
import sys, os
from PIL import Image, ImageDraw, ImageFont
A, N, OUT = sys.argv[1:4]
FONT = None
for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
    if os.path.exists(f): FONT = ImageFont.truetype(f, 14); break
BG = (245, 232, 198)
T = [('uebersicht', 'Übersicht'), ('hund', 'Hund'), ('katze', 'Katze'), ('vogel', 'Vogel'), ('schwalbe', 'Schwalbe'), ('falter', 'Falter'), ('hummel', 'Hummel'), ('schnecke', 'Schnecke'), ('wurm', 'Regenwurm')]
T = [t for t in T if os.path.exists(os.path.join(A, t[0] + '.png')) and os.path.exists(os.path.join(N, t[0] + '.png'))]
w, h, cols = 260, 190, 3
ue = [t for t in T if t[0] == 'uebersicht']; rest = [t for t in T if t[0] != 'uebersicht']
rows = (len(rest) + cols - 1) // cols
S = Image.new('RGB', (2 * 520 + 30, 26 + 380 + 8 + rows * (2 * h + 30)), BG); d = ImageDraw.Draw(S)
d.text((10, 4), 'papier vorher (C3-3b, 40f817c)', fill=(40, 30, 20), font=FONT); d.text((540, 4), 'papier nachher (C3-4)', fill=(40, 30, 20), font=FONT)
if ue: S.paste(Image.open(os.path.join(A, 'uebersicht.png')), (10, 26)); S.paste(Image.open(os.path.join(N, 'uebersicht.png')), (540, 26))
y0 = 26 + 380 + 8
for i, (k, name) in enumerate(rest):
    x = 10 + (i % cols) * (w + 6) * 1; y = y0 + (i // cols) * (2 * h + 30)
    S.paste(Image.open(os.path.join(A, k + '.png')), (x, y + 18)); S.paste(Image.open(os.path.join(N, k + '.png')), (x, y + 18 + h + 2))
    d.text((x, y), name + ' (oben vorher)', fill=(40, 30, 20), font=FONT)
S = S.crop((0, 0, 10 + cols * (w + 6) + 520 if False else 1070, S.height)); S.save(OUT, quality=88); print(OUT, S.size)
