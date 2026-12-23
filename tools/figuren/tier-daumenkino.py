# Tier-Daumenkino: macht aus EINEM Posenblatt (Seitenansicht, weißer Grund) ein Daumenkino aus Vektorflächen für varianten.html.
# Schritte: Hintergrund abschneiden, Figuren als Zusammenhangskomponenten trennen (graue Bewegungsstriche fallen weg), nach Zeilen und
# von links nach rechts ordnen, Zahl prüfen, jedes Bild ausschneiden und 4-fach hochrechnen (Lanczos), im Lab-Raum auf die Farbrollen runden,
# glätten, kleine Inseln zuschlagen (geschlossene Inseln wie Augenlichter bleiben), mit vtracer vektorisieren, als JS-Block schreiben.
# Rollen mit dritter Angabe "messen" in der Palette bekommen als Farbe den Median ihrer Pixel im Blatt (Tier-eigene Rollen, z. B. helles Fell).
# Zum Schluss Prüfung: Vektorbild mit cairosvg zurückrechnen, Anteil je Rolle und Übereinstimmung je Bild ausgeben.
# Alle Bilder teilen einen Maßstab (scale = Ausgabe-Pixel je Blatt-Pixel); y=0 ist der Boden (unterster Pixel), ax der Schwerpunkt-x
# der Fläche (stabiler Anker, kein Zittern beim Gehen); q = Ausschnitt im Posenblatt (für Vergleichsbilder). Pfade: [[Rolle, d], ...] in Bild-Pixeln, y nach unten.
# Braucht: pip install vtracer scipy numpy pillow.
# Aufruf: python3 tools/figuren/tier-daumenkino.py tools/figuren/dackel-daumenkino.json [--seite docs/stil/c1-varianten/varianten.html]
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
kern2 = (dist > 60) & ~grau                                 # blasse Flächen (Creme), nur wenn sie am Kern hängen
lab_cc, n = nd.label(nd.binary_dilation(kern, iterations=6))
area = nd.sum(kern, lab_cc, range(1, n + 1)); med = np.median(area)
keep = [i + 1 for i in range(n) if area[i] > 0.1 * med]
print('Komponenten', n, 'behalten', len(keep), 'verworfen (klein/grau)', n - len(keep))
figs = [dict(i=i, cy=nd.center_of_mass((lab_cc == i) & kern)[0], cx=nd.center_of_mass((lab_cc == i) & kern)[1]) for i in keep]
figs.sort(key=lambda f: f['cy']); rows = []
for f in figs:                                              # Zeilen: Lücke in y
    if rows and f['cy'] - rows[-1][-1]['cy'] < 120: rows[-1].append(f)
    else: rows.append([f])
assert [len(r) for r in rows] == cfg['zeilen'], 'Zeilen %s, erwartet %s' % ([len(r) for r in rows], cfg['zeilen'])
ordered = [f for r in rows for f in sorted(r, key=lambda f: f['cx'])]
assert len(ordered) == len(cfg['namen']), 'Bilderzahl'
# --- Farbrollen (Lab-Abstand) ---
def lab(rgb):
    c = np.asarray(rgb, float) / 255; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]); x = c @ M.T / np.array([0.9505, 1, 1.089])
    f = np.where(x > 0.008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
PAL = [list(e) for e in cfg['palette']]; ROLES = [e[0] for e in PAL]; MESSEN = [e[0] for e in PAL if len(e) > 2]
rc = np.array([[int(e[1][i:i + 2], 16) for i in (0, 2, 4)] for e in PAL], float)
def raw(rgb):
    d = ((lab(rgb)[:, :, None, :] - lab(rc)[None, None]) ** 2).sum(3); return d.argmin(2).astype(np.uint8), np.sqrt(d.min(2))
# --- Bilder ausschneiden und hochrechnen ---
Q = UP; PAD = 3; prep = []
for name, f in zip(cfg['namen'], ordered):
    if name in cfg.get('weglassen', []): continue
    own = lab_cc == f['i']; fg60 = dist > 60
    m = nd.binary_propagation(own & kern, mask=own & kern2); m = nd.binary_dilation(m, iterations=2) & fg60 & own; m = nd.binary_fill_holes(m)
    if cfg.get('striche', True):                            # dünne Bewegungsstriche: Öffnen entfernt sie, nur am Körper hängende Reste (3 Pixel) kommen zurück
        op = nd.binary_opening(m, structure=nd.generate_binary_structure(2, 1), iterations=2); m = nd.binary_dilation(op, iterations=3) & m
        cl, ncl = nd.label(m); m = cl == (1 + int(np.argmax(nd.sum(m, cl, range(1, ncl + 1)))))
    ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min() - PAD, xs.max() + 1 + PAD
    sub = Image.fromarray(im[y0:y1, x0:x1].astype(np.uint8)).resize(((x1 - x0) * Q, (y1 - y0) * Q), Image.LANCZOS)
    mk = Image.fromarray((m[y0:y1, x0:x1] * 255).astype(np.uint8)).resize(sub.size, Image.LANCZOS)
    mm = np.asarray(mk) > 127; ax = float(np.where(m[y0:y1, x0:x1])[1].mean()) * Q
    prep.append(dict(name=name, rgb=np.asarray(sub).astype(float), mm=mm, ax=ax, q=[int(x0), int(y0), int(x1 - x0), int(y1 - y0)]))
# --- eigene Rollen messen: Median der zugeordneten Innenpixel, dreimal nachziehen ---
for _ in range(3 if MESSEN else 0):
    pool = {r: [] for r in MESSEN}
    for pf in prep:
        L0, _d = raw(pf['rgb']); inner = nd.binary_erosion(pf['mm'], iterations=2 * Q)
        for r in MESSEN: pool[r].append(pf['rgb'][inner & (L0 == ROLES.index(r))])
    for r in MESSEN:
        v = np.concatenate(pool[r]); 
        if len(v): rc[ROLES.index(r)] = np.median(v, 0)
HEX = {r: '%02x%02x%02x' % tuple(int(round(x)) for x in rc[i]) for i, r in enumerate(ROLES)}
for r in MESSEN: print('gemessene Rolle', r, '#' + HEX[r])
def quant(L, mask):
    L = np.asarray(Image.fromarray(L, 'L').filter(ImageFilter.ModeFilter(5))).copy()
    inner = nd.binary_erosion(mask, iterations=Q * 3 // 2); idx = nd.distance_transform_edt(~inner, return_indices=True)[1]
    L = L[idx[0], idx[1]]                                   # Kantenring (Mischfarbe zum Weiß) bekommt die Rolle des nächsten Innenpixels
    small, keepmin = 14 * Q * Q, 3 * Q * Q                  # Inseln relativ zur Hochrechnung: klein = unter 14 Blatt-Pixeln, geschlossene bleiben ab 3
    for _ in range(2):
        for k in range(len(ROLES)):
            cc, nn = nd.label((L == k) & mask)
            if nn == 0: continue
            ar = nd.sum(np.ones_like(cc), cc, range(1, nn + 1))
            for ci in np.where(ar < small)[0] + 1:
                m = cc == ci; ring = nd.binary_dilation(m, iterations=2) & ~m & mask; v = L[ring]
                if len(v) == 0: continue
                if ar[ci - 1] >= keepmin and len(np.unique(v)) == 1: continue   # von genau einer anderen Rolle umschlossen: Augenlicht, Marke
                L[m] = np.bincount(v, minlength=len(ROLES)).argmax()
    return L
# --- vektorisieren und prüfen ---
import cairosvg, io
KEY = [(k * 37 % 256, (k * 91 + 40) % 256, (k * 151 + 80) % 256) for k in range(len(ROLES))]; keyhex = {'%02X%02X%02X' % k: r for k, r in zip(KEY, ROLES)}
frames = {}; tot = 0; stat = []
for pf in prep:
    name, mm = pf['name'], pf['mm']; L0, dmin = raw(pf['rgb']); L = quant(L0, mm)
    st = Q // cfg.get('vektorskala', Q); o = st // 2; L, L0, mm = L[o::st, o::st], L0[o::st, o::st], mm[o::st, o::st]; pf['ax'] /= st; pf['q'] = pf['q']   # Pfade in kleinerer Auflösung als die Zuordnung
    Mb = np.asarray(Image.fromarray((mm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7 * Q / st))) > 127   # glatterer Rand
    rgb = np.array(KEY, np.uint8)[L]; rgb[~Mb] = (255, 0, 255); Image.fromarray(rgb).save(TMP + '/k.png'); os.environ.get('DK_DEBUG') and Image.fromarray(rgb).save(os.environ['DK_DEBUG'] + '/%s.png' % name)
    c = vtracer.Config(hierarchical='cutout', mode='spline', filter_speckle=cfg.get('speckle', 12), color_precision=8, layer_difference=4, corner_threshold=60, length_threshold=cfg.get('laenge', 8.0), splice_threshold=45, path_precision=0)
    c.convert_file(TMP + '/k.png', TMP + '/k.svg'); s = open(TMP + '/k.svg').read(); out = []
    for d, fl, tx, ty in re.findall(r'<path d="([^"]+)" fill="#([0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?\s*/>', s):
        near = lambda k: sum((int(fl[j:j + 2], 16) - k[j // 2]) ** 2 for j in (0, 2, 4))
        if near((255, 0, 255)) <= min(near(k) for k in KEY): continue   # Hintergrundfläche (auch leicht abweichende Farbe)
        r = keyhex.get(fl.upper()) or ROLES[int(np.argmin([near(k) for k in KEY]))]
        if tx:                                              # translate in den Startpunkt einrechnen
            mt = re.match(r'M(-?[\d.]+),(-?[\d.]+)', d); d = 'M%s,%s' % (round(float(mt.group(1)) + float(tx), 1), round(float(mt.group(2)) + float(ty), 1)) + d[mt.end():]
        out.append([r, d])
    h, w = L.shape; frames[name] = dict(w=w, h=h, ax=round(pf['ax'], 1), q=pf['q'], paths=out); sz = len(json.dumps(out)); tot += sz
    # Prüfung: Vektor zurückrechnen (Rollen als Schlüsselfarben) und mit der rohen Zuordnung im Innern vergleichen
    svg = '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d"><rect width="100%%" height="100%%" fill="#ff00ff"/>%s</svg>' % (w, h, ''.join('<path fill="#%02x%02x%02x" d="%s"/>' % (*KEY[ROLES.index(r)], d) for r, d in out))
    ras = np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGB')).astype(int)
    RL = np.full((h, w), 255, int)
    for k, kk in enumerate(KEY): RL[(ras == kk).all(2)] = k
    inner = nd.binary_erosion(mm, iterations=max(1, 2 * Q // st)); n = inner.sum()
    sh0 = np.bincount(L0[inner], minlength=len(ROLES)) / n * 100; sh1 = np.bincount(np.clip(RL[inner], 0, len(ROLES)), minlength=len(ROLES) + 1)[:len(ROLES)] / n * 100
    agree = float((RL[inner] == L0[inner]).mean() * 100); stat.append((name, sh0, sh1, agree))
    print('%-11s Pfade %3d  %6d B  Übereinstimmung %5.1f %%  Anteile Original/Vektor: ' % (name, len(out), sz, agree) + ' '.join('%s %.1f/%.1f' % (r, a, b) for r, a, b in zip(ROLES, sh0, sh1)))
print('Übereinstimmung: Mittel %.1f %%, Minimum %.1f %%' % (np.mean([a for *_, a in stat]), min(a for *_, a in stat)))
for r in ('C', 'Bh'):
    if r in ROLES:
        k = ROLES.index(r); dev = [abs(b[k] - a[k]) / max(a[k], 0.01) * 100 for _, a, b, _ in stat if a[k] > 0.5]; print('Anteil %s: größte Abweichung %.0f %% (Bilder mit Anteil > 0,5 %%)' % (r, max(dev)))
js = 'const TIER_%s = ' % cfg['tier'] + json.dumps(dict(scale=Q // (Q // cfg.get('vektorskala', Q)), rollen={r: '#' + HEX[r] for r in ROLES}, frames=frames), separators=(',', ':'), ensure_ascii=False) + ';'
print('Block %d KB' % (len(js) // 1024))
if seite:
    page = open(seite).read(); a = '// TIER_%s anfang\n' % cfg['tier']; b = '\n// TIER_%s ende' % cfg['tier']
    i = page.index(a) + len(a); j = page.index(b); open(seite, 'w').write(page[:i] + js + page[j:]); print('Seite aktualisiert')
else: open(TMP + '/block.js', 'w').write(js); print('ohne --seite: Block in', TMP + '/block.js')
