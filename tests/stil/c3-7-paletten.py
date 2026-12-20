#!/usr/bin/env python3
# C3-7 Vergleichsblatt: dieselben Szenen in papier-Standard, „acht“ und „acht-flach“ nebeneinander.
# Aufruf (aus tests/):  python3 stil/c3-7-paletten.py [--aufnehmen] [Arbeitsordner] [Ausgabe.jpg]
#   --aufnehmen: nimmt die Szenen für „acht“ und „acht-flach“ neu auf (bildvergleich.js aufnehmen --stil papier, BV_PALETTE=NAME, rund 40 s je Szene,
#   nie gleichzeitig mit einem anderen Playwright- oder Bildvergleich-Lauf: Port 4173). Die Spalte „Standard“ ist die eingecheckte Referenz stil/bildvergleich/papier/.
#   Ohne --aufnehmen werden die schon aufgenommenen Bilder aus dem Arbeitsordner (<Ordner>/<Palette>/<Szene>.png) zusammengesetzt.
import sys, os, subprocess
from PIL import Image, ImageDraw
args = [a for a in sys.argv[1:] if not a.startswith('--')]; rec = '--aufnehmen' in sys.argv
D = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(D)
ordner = args[0] if args else '/tmp/c3-7'; out = args[1] if len(args) > 1 else os.path.join(T, '..', 'docs/stil/c3-7-paletten.jpg')
SZENEN = [('sued-sommer', 'Garten Übersicht Sommer'), ('sued-beet-nah', 'Beet nah'), ('sued-herbst', 'Herbst'), ('sued-nacht', 'Nacht')]
PAL = [('standard', 'papier (Standard)'), ('acht', 'acht (8 Farben)'), ('acht-flach', 'acht-flach (8 Farben, Effekte flach)')]
if rec:
    for p, _ in PAL[1:]:
        for s, _ in SZENEN:
            env = dict(os.environ, BV_PALETTE=p, BV_OUT=os.path.join(ordner, p))
            subprocess.check_call(['node', 'stil/bildvergleich.js', 'aufnehmen', '--stil', 'papier', s], cwd=T, env=env)
def bild(p, s): return os.path.join(T, 'stil/bildvergleich/papier' if p == 'standard' else os.path.join(ordner, p), s + '.png')
Z = 0.34; ims = [[Image.open(bild(p, s)).convert('RGB') for p, _ in PAL] for s, _ in SZENEN]
w, h = [int(v * Z) for v in ims[0][0].size]; K = 22
B = Image.new('RGB', (3 * w + 4 * 6, len(SZENEN) * (h + K) + K + 6), (251, 242, 218)); dr = ImageDraw.Draw(B)
for j, (_, t) in enumerate(PAL): dr.text((6 + j * (w + 6), 5), t, fill=(30, 20, 20))
for i, (s, t) in enumerate(SZENEN):
    y = K + 6 + i * (h + K)
    dr.text((6, y - 1), t, fill=(30, 20, 20))
    for j in range(3): B.paste(ims[i][j].resize((w, h), Image.LANCZOS), (6 + j * (w + 6), y + 14))
B.save(out, quality=84); print(out, B.size)
