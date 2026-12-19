# Tier-Daumenkino: macht aus EINEM Posenblatt (Seitenansicht, weißer Grund) ein Daumenkino aus Vektorflächen für varianten.html.
# Schritte: Hintergrund abschneiden, Figuren als Zusammenhangskomponenten trennen (graue Bewegungsstriche fallen weg), nach Zeilen und
# von links nach rechts ordnen, Zahl prüfen, jedes Bild auf die Farbrollen runden, mit vtracer vektorisieren, als JS-Block schreiben.
# Alle Bilder teilen einen Maßstab (scale = Ausgabe-Pixel je Blatt-Pixel); y=0 ist der Boden (unterster Pixel), ax der Schwerpunkt-x
# der Fläche (stabiler Anker, kein Zittern beim Gehen); q = Ausschnitt im Posenblatt (für Vergleichsbilder). Pfade: [[Rolle, d], ...] in Bild-Pixeln, y nach unten.
# Braucht: pip install vtracer scipy numpy pillow.
# Aufruf: python3 tests/stil/tier-daumenkino.py tests/stil/dackel-daumenkino.json [--seite docs/stil/c1-varianten/varianten.html]
# Mit --seite ersetzt das Skript den Block zwischen den Zeilen  // TIER_DACKEL anfang  und  // TIER_DACKEL ende.
import numpy as np, vtracer, re, json, os, sys, tempfile
from PIL import Image, ImageFilter
from scipy import ndimage as nd
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
args = sys.argv[1:]; seite = None
if '--seite' in args: i = args.index('--seite'); seite = args[i + 1]; del args[i:i + 2]
cfg = json.load(open(args[0])); TMP = tempfile.mkdtemp(); UP = cfg.get('hochskala', 2)
im = np.asarray(Image.open(ROOT + cfg['bild']).convert('RGB')).astype(float)
# --- Figuren finden ---
dist = np.sqrt(((im - 255) ** 2).sum(2)); fg = dist > 35
mx, mn = im.max(2), im.min(2); sat = (mx - mn) / np.maximum(mx, 1); val = mx / 255
grau = (sat < 0.3) & (val > 0.35) & (val < 0.88)          # graue Bewegungsstriche (und Kantenverlauf)
kern = (dist > 90) & ~grau                                  # sicherer Figurenkern
lab, n = nd.label(nd.binary_dilation(kern, iterations=6))
area = nd.sum(kern, lab, range(1, n + 1)); med = np.median(area)
keep = [i + 1 for i in range(n) if area[i] > 0.1 * med]
print('Komponenten', n, 'behalten', len(keep), 'verworfen (klein/grau)', n - len(keep))
figs = [dict(i=i, cy=nd.center_of_mass((lab == i) & kern)[0], cx=nd.center_of_mass((lab == i) & kern)[1]) for i in keep]
figs.sort(key=lambda f: f['cy']); rows = []
for f in figs:                                              # Zeilen: Lücke in y
    if rows and f['cy'] - rows[-1][-1]['cy'] < 120: rows[-1].append(f)
    else: rows.append([f])
assert [len(r) for r in rows] == cfg['zeilen'], 'Zeilen %s, erwartet %s' % ([len(r) for r in rows], cfg['zeilen'])
ordered = [f for r in rows for f in sorted(r, key=lambda f: f['cx'])]
assert len(ordered) == len(cfg['namen']), 'Bilderzahl'
# --- Farbrollen ---
PAL = cfg['palette']; ROLES = [r for r, _ in PAL]
rc = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for _, h in PAL], float)
def quant(rgb, mask):
    d = ((rgb[:, :, None, :] - rc[None, None]) ** 2).sum(3); L = d.argmin(2).astype(np.uint8)
    L = np.asarray(Image.fromarray(L, 'L').filter(ImageFilter.ModeFilter(5))).copy()
    inner = nd.binary_erosion(mask, iterations=3); idx = nd.distance_transform_edt(~inner, return_indices=True)[1]
    L = L[idx[0], idx[1]]                                   # Kantenring (Mischfarbe zum Weiß) bekommt die Rolle des nächsten Innenpixels
    for _ in range(2):                                      # kleine Inseln der Nachbarfläche zuschlagen
        for k in range(len(ROLES)):
            cc, nn = nd.label((L == k) & mask)
            if nn == 0: continue
            ar = nd.sum(np.ones_like(cc), cc, range(1, nn + 1))
            for ci in np.where(ar < 14)[0] + 1:
                m = cc == ci; ring = nd.binary_dilation(m, iterations=2) & ~m & mask; v = L[ring]
                if len(v): L[m] = np.bincount(v, minlength=len(ROLES)).argmax()
    return L, np.sqrt(d.min(2))
# --- Bilder ---
KEY = [(k * 37 % 256, (k * 91 + 40) % 256, (k * 151 + 80) % 256) for k in range(len(ROLES))]; keyhex = {'%02X%02X%02X' % k: r for k, r in zip(KEY, ROLES)}
frames = {}; PAD = 3; tot = 0
for name, f in zip(cfg['namen'], ordered):
    if name in cfg.get('weglassen', []): continue
    own = lab == f['i']; m = nd.binary_dilation(own & kern, iterations=3) & fg & own
    m = nd.binary_fill_holes(m); ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min() - PAD, xs.max() + 1 + PAD
    sub = im[y0:y1, x0:x1]; mm = m[y0:y1, x0:x1]                # unten kein Rand: letzte Zeile = Boden
    L, dmin = quant(sub, mm); ax = float(np.where(mm)[1].mean())
    Lb = np.kron(L, np.ones((UP, UP), np.uint8)); Mb = np.kron(mm, np.ones((UP, UP), bool))
    Mb = np.asarray(Image.fromarray((Mb * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(UP * 0.7))) > 127   # glatterer Rand
    rgb = np.array(KEY, np.uint8)[Lb]; rgb[~Mb] = (255, 0, 255); Image.fromarray(rgb).save(TMP + '/k.png'); os.environ.get('DK_DEBUG') and Image.fromarray(rgb).save(os.environ['DK_DEBUG'] + '/%s.png' % name)
    c = vtracer.Config(hierarchical='cutout', mode='spline', filter_speckle=10, color_precision=8, layer_difference=4, corner_threshold=60, length_threshold=6.0, splice_threshold=45, path_precision=0)
    c.convert_file(TMP + '/k.png', TMP + '/k.svg'); s = open(TMP + '/k.svg').read(); out = []
    for d, fl, tx, ty in re.findall(r'<path d="([^"]+)" fill="#([0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?\s*/>', s):
        near = lambda k: sum((int(fl[j:j + 2], 16) - k[j // 2]) ** 2 for j in (0, 2, 4))
        if near((255, 0, 255)) <= min(near(k) for k in KEY): continue   # Hintergrundfläche (auch leicht abweichende Farbe)
        r = keyhex.get(fl.upper()) or ROLES[int(np.argmin([near(k) for k in KEY]))]
        if tx:                                              # translate in den Startpunkt einrechnen
            mt = re.match(r'M(-?[\d.]+),(-?[\d.]+)', d); d = 'M%s,%s' % (round(float(mt.group(1)) + float(tx), 1), round(float(mt.group(2)) + float(ty), 1)) + d[mt.end():]
        out.append([r, d])
    h, w = L.shape[0] * UP, L.shape[1] * UP; frames[name] = dict(w=w, h=h, ax=round(ax * UP, 1), q=[int(x0), int(y0), int(x1 - x0), int(y1 - y0)], paths=out); sz = len(json.dumps(out)); tot += sz
    print('%-12s Pfade %3d  mittlerer Farbabstand %5.1f  %6d B  (%dx%d)' % (name, len(out), float(dmin[mm].mean()), sz, w, h))
js = 'const TIER_%s = ' % cfg['tier'] + json.dumps(dict(scale=UP, frames=frames), separators=(',', ':'), ensure_ascii=False) + ';'
print('Block %d KB' % (len(js) // 1024))
if seite:
    page = open(seite).read(); a = '// TIER_%s anfang\n' % cfg['tier']; b = '\n// TIER_%s ende' % cfg['tier']
    i = page.index(a) + len(a); j = page.index(b); open(seite, 'w').write(page[:i] + js + page[j:]); print('Seite aktualisiert')
else: open(TMP + '/block.js', 'w').write(js); print('ohne --seite: Block in', TMP + '/block.js')
