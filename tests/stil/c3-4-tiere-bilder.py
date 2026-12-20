#!/usr/bin/env python3
# Setzt das Tierblatt (docs/stil/c3-4-tiere.jpg) aus den Ausschnitten von c3-4-tiere-bilder.js zusammen.
# Aufruf: python3 stil/c3-4-tiere-bilder.py <Ordner> <Ausgabe.jpg>
import sys, os
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1], sys.argv[2]
ARTEN = ['marienkaefer', 'biene', 'hummel', 'schnecke', 'wurm', 'zitronenfalter', 'pfau', 'kohl']
NAME = {'marienkaefer': 'Marienkäfer', 'biene': 'Biene', 'hummel': 'Hummel', 'schnecke': 'Schnecke', 'wurm': 'Regenwurm', 'zitronenfalter': 'Zitronenfalter', 'pfau': 'Tagpfauenauge', 'kohl': 'Kohlweißling'}
BG = (245, 232, 198); B = 1800
for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
    if os.path.exists(f): FONT = ImageFont.truetype(f, 15); break
else: FONT = None
def kopf(img, text, y):
    ImageDraw.Draw(img).text((12, y + 5), text, fill=(40, 30, 20), font=FONT); return y + 28
def lade(n): return Image.open(os.path.join(D, n + '.png')).convert('RGB')
teile = []
# Kleintiere: je Art zwei große Zustände und drei Detailstufen in echter Größe (3, 10, 24 Pixel, 4-fach vergrößert)
z1 = Image.new('RGB', (B, 8 * 190), BG)
for r, a in enumerate(ARTEN):
    y = r * 190
    ImageDraw.Draw(z1).text((8, y + 4), NAME[a], fill=(40, 30, 20), font=FONT)
    for k in (0, 1): z1.paste(lade(f'{a}-gross{k}').resize((300, 240)).crop((0, 20, 300, 210)), (110 + k * 300, y))
    for k in range(3):
        im = lade(f'{a}-px{k}').resize((40 * 6, 30 * 6), Image.NEAREST); z1.paste(im, (740 + k * 340, y + 4))
teile.append(('Kleintiere in papier: groß (ruhig, Aktion) und in echter Bildschirmgröße 3 / 10 / 24 Pixel (Punkt, einfach, voll), 4-fach vergrößert', z1))
# Hund: alle Bilder des Spiels
hb = [n[:-4] for n in sorted(os.listdir(D)) if n.startswith('hund-')]
cols = 6; rows = (len(hb) + cols - 1) // cols; z2 = Image.new('RGB', (B, rows * 230), BG)
for i, n in enumerate(hb):
    z2.paste(lade(n), ((i % cols) * 300, (i // cols) * 230)); ImageDraw.Draw(z2).text(((i % cols) * 300 + 6, (i // cols) * 230 + 4), n[5:], fill=(40, 30, 20), font=FONT)
teile.append(('Hund (Dackel-Daumenkino): alle Posen des Spiels (walk = gehen, run = traben, pee = schnuppern, dig = schnuppern mit Wippen, belly = wedeln, beg = betteln, bark = bellen)', z2))
fl = [n[:-4] for n in sorted(os.listdir(D)) if n.startswith('fell-')]
z3 = Image.new('RGB', (B, 230), BG)
for i, n in enumerate(fl):
    z3.paste(lade(n), (i * 300, 0)); ImageDraw.Draw(z3).text((i * 300 + 6, 4), n[5:], fill=(40, 30, 20), font=FONT)
teile.append(('Hund in allen Fellvarianten des Charaktermenüs', z3))
for art, t in (('katzen', 'Katzen: Nachbarskatzen (Willy, Luna, Bo, Nala) und eigene Katze in allen Fellen; Posen gehen, sitzen, blinzeln, schlafen, scharren, Bauch'), ('voegel', 'Vögel (stehen, picken, fliegen, zwei Flügelstellungen) und Schwalben')):
    im = lade('parade-' + art); k = B / im.width; teile.append((t, im.resize((B, int(im.height * k)), Image.LANCZOS)))
H = sum(28 + im.height + 10 for _, im in teile); S = Image.new('RGB', (B, H), BG); y = 0
for t, im in teile:
    y = kopf(S, t, y); S.paste(im, (0, y)); y += im.height + 10
S.save(OUT, quality=88); print(OUT, S.size)
