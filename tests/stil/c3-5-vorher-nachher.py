# C3-5 Vorher-Nachher-Bogen: Spielszenen in papier, links Stand vor C3-5 (40f817c), rechts jetzt.
# Aufnahmen (aus tests/, Cozy-Modus, je Stand einmal; BV_DIR zeigt auf den Ordner prototype des alten Stands):
#   BV_COZY=1 BV_PORT=4174 BV_OUT=/tmp/vorher BV_DIR=<alt>/prototype node stil/bildvergleich.js aufnehmen <Szene> --stil papier
#   BV_COZY=1 BV_PORT=4174 BV_OUT=/tmp/nachher node stil/bildvergleich.js aufnehmen <Szene> --stil papier
# Aufruf:  python3 tests/stil/c3-5-vorher-nachher.py <vorher> <nachher> <ausgabe.jpg> Szene1 Szene2 ...
import sys
from PIL import Image, ImageDraw
v, n, out, *szenen = sys.argv[1:]
W, H = 910, 800; S = 0.62
w, h = int(W * S), int(H * S)
bogen = Image.new('RGB', (2 * w + 30, len(szenen) * (h + 30) + 10), '#fbf2da'); d = ImageDraw.Draw(bogen)
for i, s in enumerate(szenen):
    y = 10 + i * (h + 30)
    for j, (ord_, t) in enumerate(((v, 'vorher (40f817c)'), (n, 'nachher (C3-5)'))):
        im = Image.open(f'{ord_}/{s}.png').convert('RGB').crop((0, 0, W, H)).resize((w, h), Image.LANCZOS)
        bogen.paste(im, (10 + j * (w + 10), y + 18)); d.text((12 + j * (w + 10), y + 3), f'{s}: {t}', fill='#1c1716')
bogen.save(out, quality=88)
