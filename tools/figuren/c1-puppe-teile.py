# Zerlegt das Teileblatt der Gärtnerin (docs/stil/entwuerfe/gaertnerin-extern-teile.jpg) in Einzelteile je Ansicht (vorn f, dreiviertel q,
# Seite s), ordnet jedes Pixel der nächsten Farbrolle zu und vektorisiert jedes Teil einzeln mit vtracer. Schreibt das Ergebnis als
# const PUP in docs/stil/c1-varianten/varianten.html: PUP[ansicht][teil] = [x, y, b, h, svg] in Koordinaten des Teileblatts.
# Zusammensetzen und Gelenke: RIG in varianten.html.  Braucht: pip install vtracer scipy numpy pillow.
import numpy as np, vtracer, re, json, os, tempfile
from PIL import Image, ImageFilter
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'; TMP = tempfile.mkdtemp()
im = Image.open(ROOT + 'docs/stil/entwuerfe/gaertnerin-extern-teile.jpg').convert('RGB'); a = np.asarray(im).astype(float)
REF = [('BG', 'ffffff'), ('BG', 'f4f0ea'), ('S', 'f3c68e'), ('S', 'f2cd9e'), ('Sd', 'de987a'), ('Sd', 'e29373'), ('Sd', 'd9907a'), ('B', '91502c'), ('B', '9d6239'), ('B', '82502a'),
       ('Bd', '774120'), ('Bd', '6e3a1c'), ('G', '2f6a1e'), ('Gl', '507e37'), ('Gd', '24501a'), ('Gd', '1f4a18'), ('R', 'e62a1c'), ('R', 'cd340f'), ('R', 'b82a20'), ('R', 'c2281f'),
       ('Y', 'f3a435'), ('P', 'de8e95'), ('P', 'e89aa0'), ('K', '291c13'), ('Bl', 'c69060'), ('Bl', 'd8b98a'), ('Cd', '927b60'), ('Cd', 'a79981'), ('C', 'fbf4e8')]
ROLES = sorted(set(r for r, _ in REF), key=[r for r, _ in REF].index)
rc = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for _, h in REF], float); ri = np.array([ROLES.index(r) for r, _ in REF]); BG = ROLES.index('BG')
# Teile finden: alles, was nicht Hintergrund ist, mit kleinem Saum zu Zusammenhängen verbinden
bg = np.linalg.norm(a - 255, axis=2) < 40
m = ndimage.binary_closing(ndimage.binary_opening(~bg, iterations=1), iterations=3)
cc, n = ndimage.label(ndimage.binary_dilation(m, iterations=4)); boxes = []
for i, sl in enumerate(ndimage.find_objects(cc)):
    if (cc[sl] == i + 1).sum() >= 400: boxes.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, i + 1))
boxes.sort(key=lambda b: (b[0] // 860, b[1]))
NF = ['bun', 'hairB', 'hairF', 'head', 'glasses', 'torso', 'sleeveL', 'sleeveR', 'armL', 'armR', 'belt', 'shorts', 'trowel', 'scissors', 'spool', 'legL', 'legR', 'footL', 'footR']
NQ = ['bun', 'hairB', 'hairF', 'head', 'glasses', 'torso', 'sleeveL', 'sleeveR', 'armL', 'armR', 'belt', 'shortsR', 'shortsL', 'trowel', 'scissors', 'spool', 'legR', 'legL', 'footR', 'footL']
assert len(boxes) == 59, len(boxes)
VIEWS = {'f': dict(zip(NF, boxes[0:19])), 'q': dict(zip(NQ, boxes[19:39])), 's': dict(zip(NQ, boxes[39:59]))}
KEY = [(i * 37 % 256, (i * 91 + 40) % 256, (i * 151 + 80) % 256) for i in range(len(ROLES))]; keyhex = {'%02X%02X%02X' % k: r for k, r in zip(KEY, ROLES)}
def quant(A):
    """Farbrolle (Index in ROLES) je Pixel: nächste Referenzfarbe."""
    return ri[np.argmin(((A[:, :, None, :] - rc[None, None]) ** 2).sum(3), 2)].astype(np.uint8)
def vec(x0, y0, x1, y1, lb, fill):
    mk = ~bg[y0:y1, x0:x1] & (cc[y0:y1, x0:x1] == lb)
    return vec_kern(a[y0:y1, x0:x1], mk, x0, y0, fill)
def vec_kern(Ac, mk, x0, y0, fill, tausch=None):
    """Ein Teil (RGB-Ausschnitt Ac, Maske mk, links oben bei x0, y0) auf Farbrollen bringen und mit vtracer vektorisieren."""
    y1, x1 = y0 + mk.shape[0], x0 + mk.shape[1]; mk = ndimage.binary_closing(mk, iterations=2)
    if fill: mk = ndimage.binary_fill_holes(mk)
    p = 6; A = np.pad(Ac, ((p, p), (p, p), (0, 0)), constant_values=255); mk = np.pad(mk, p)
    lab = quant(A)
    if tausch:      # Rollen tauschen (ferne Seite: G -> Gd, S -> Sd), gleichzeitig
        lut = np.arange(len(ROLES), dtype=np.uint8)
        for r0, r1 in tausch.items(): lut[ROLES.index(r0)] = ROLES.index(r1)
        lab = lut[lab]
    lab[~mk] = BG; lab[mk & (lab == BG)] = ROLES.index('C')
    lab = np.asarray(Image.fromarray(lab, 'L').filter(ImageFilter.ModeFilter(5))).copy(); lab[~mk] = BG
    for k in range(len(ROLES)):
        if k == BG: continue
        c2, n2 = ndimage.label(lab == k)
        if not n2: continue
        area = ndimage.sum(np.ones_like(c2), c2, range(1, n2 + 1))
        for ci in np.where(area < 40)[0] + 1:
            mm = c2 == ci; v = lab[ndimage.binary_dilation(mm, iterations=2) & ~mm]; v = v[v != BG]
            if len(v): lab[mm] = np.bincount(v, minlength=len(ROLES)).argmax()
    f = TMP + '/p.png'; Image.fromarray(np.array(KEY, np.uint8)[lab]).save(f)
    vtracer.Config(hierarchical='cutout', mode='spline', filter_speckle=4, color_precision=8, layer_difference=4, corner_threshold=60, length_threshold=4.0, splice_threshold=45, path_precision=1).convert_file(f, TMP + '/p.svg')
    body = []
    for d, col, tx, ty in re.findall(r'<path d="([^"]+)" fill="#([0-9A-Fa-f]{6})"(?: transform="translate\(([-\d.]+),([-\d.]+)\)")?\s*/>', open(TMP + '/p.svg').read()):
        r = keyhex.get(col.upper()) or ROLES[int(np.argmin([sum((int(col[j:j + 2], 16) - k[j // 2]) ** 2 for j in (0, 2, 4)) for k in KEY]))]
        if r != 'BG': body.append(f"<path fill='{{{r}}}'" + (f" transform='translate({tx},{ty})'" if tx else '') + f" d='{d}'/>")
    return [int(x0 - p), int(y0 - p), int(x1 - x0 + 2 * p), int(y1 - y0 + 2 * p), ''.join(body)]
if __name__ == '__main__':
    PUP = {}
    for v, parts in VIEWS.items():
        PUP[v] = {}
        for name, (x0, y0, x1, y1, lb) in parts.items():
            if v != 'f' and name in ('trowel', 'scissors', 'spool', 'glasses') and not (v == 'q' and name == 'glasses'): continue
            PUP[v][name] = vec(x0, y0, x1, y1, lb, name != 'glasses')
        print(v, len(PUP[v]), sum(len(p[4]) for p in PUP[v].values()))
    page = ROOT + 'docs/stil/c1-varianten/varianten.html'; H0 = open(page).read()
    i = H0.index('const PUP = '); j = H0.index('\n', i)
    old = json.loads(H0[i + 12:j].rstrip(';'))
    if 'b' in old: PUP['b'] = old['b']      # Rückansicht kommt aus c1-puppe-teile-hinten.py und bleibt erhalten
    open(page, 'w').write(H0[:i] + 'const PUP = ' + json.dumps(PUP, ensure_ascii=False, separators=(',', ':')) + ';' + H0[j:])
