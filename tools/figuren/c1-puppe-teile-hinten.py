# Rückansicht (b) der Gärtnerin: zerlegt das Teileblatt hinten (docs/stil/entwuerfe/gaertnerin-extern-teile-hinten.jpg, 17 Teile),
# bringt es auf den Maßstab der Puppe, legt jedes Teil per Vorlagenabgleich auf die Rückfigur des Entwurfs
# (docs/stil/entwuerfe/gaertnerin-extern-hinten.jpg, Figur ganz rechts) und schreibt
#   - PUP.b in `const PUP` (wie f, q, s; Koordinaten des skalierten Blatts)
#   - den Block `// RUECK anfang … ende` mit OFF, PIV, ORD für b (Gelenke aus den Überlappungen der Teile)
# Funktionen (Farbrollen, Vektorisieren) kommen aus c1-puppe-teile.py.  Prüfbild: --bild x.jpg (Entwurf | Puppe | Überblendung, Teilumrisse im Entwurf).
# Aufruf aus dem Wurzelordner:  python3 tools/figuren/c1-puppe-teile-hinten.py [--bild x.png] [--trocken]
import importlib.util, os, sys, json, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..') + '/'
spec = importlib.util.spec_from_file_location('tf', HERE + '/c1-puppe-teile.py'); tf = importlib.util.module_from_spec(spec); spec.loader.exec_module(tf)
ED = ROOT + 'docs/stil/entwuerfe/'; SEITE = ROOT + 'docs/stil/c1-varianten/varianten.html'
BILD = '--bild' in sys.argv and sys.argv[sys.argv.index('--bild') + 1]
# --- Ansichten ----------------------------------------------------------------------------------------------------------
# b: Rückansicht (Entwurf: Figur ganz rechts), qb: dreiviertel hinten (Entwurf: vierte Figur, Blick nach rechts, wir sehen Rücken und ihre linke Seite).
# s = Maßstab Blatt (nach dem Hochrechnen um up) -> Figur im Entwurf; fig = Oberkante Dutt und Unterkante Sandalen der Figur im Entwurf (y);
# x0t, x1t = Ausschnitt der Figur im Entwurf; cx = Mitte der Figur in Puppenkoordinaten (f 395, q 1267, s 2085); wf = Weite der Suchfenster;
# fern = Rollen, die auf der fernen Seite (Teile mit R am Ende) tauschen, ohne Entwurf für die ferne Seite.
FIG_B = ['bun', 'hairF', 'head', 'torso', 'sleeveL', 'sleeveR', 'armL', 'armR', 'foreL', 'foreR', 'belt', 'shortsL', 'shortsR', 'legL', 'legR', 'footL', 'footR']
CFG = {
    'b': dict(dil=4, blatt='gaertnerin-extern-teile-hinten.jpg', up=1, bunfx=(-15, 15), namen=FIG_B, s=0.78, scale={'hairF': 0.86, 'torso': 0.85}, x0t=1960, x1t=2500, fig=(104, 1339), cx=2950, achse='mitte', wf=1.0, fern=None,
              ord=['propL', 'legL', 'legR', 'footL', 'footR', 'shortsL', 'shortsR', 'armL', 'armR', 'foreL', 'foreR', 'torso', 'sleeveL', 'sleeveR', 'belt', 'head', 'hairF', 'bun']),
    'qb': dict(dil=2, blatt='gaertnerin-extern-teile-dreiviertel-hinten.png', up=4, bunfx=(-120, 40), bunregel=True, namen=['bun', 'hairF', 'head', 'sleeveL', 'sleeveR', 'torso', 'armL', 'armR', 'foreL', 'foreR', 'belt', 'shortsL', 'shortsR', 'legL', 'legR', 'footL', 'footR'],
               s=0.42, scale={'hairF': 0.45}, x0t=1500, x1t=1980, fig=(122, 1341), cx=3830, achse='rumpf', wf=1.7, fern={'G': 'Gd', 'Gl': 'G', 'S': 'Sd'},
               ord=['legR', 'footR', 'shortsR', 'legL', 'footL', 'shortsL', 'armR', 'foreR', 'torso', 'sleeveR', 'belt', 'armL', 'foreL', 'sleeveL', 'head', 'hairF', 'bun', 'propL'])}
ANS = sys.argv[sys.argv.index('--ansicht') + 1] if '--ansicht' in sys.argv else 'b'
C = CFG[ANS]; UP = C['up']; S_BLATT = C['s']; FIG_ENTWURF = C['fig']; CXB = C['cx']; X0T = C['x0t']; NAMEN = C['namen']; WF = C['wf']
FIG_PUPPE = (324, 1187)     # Vorderansicht der Puppe, zusammengesetzt: Oberkante Dutt, Unterkante Sandalen
K = (FIG_PUPPE[1] - FIG_PUPPE[0]) / (FIG_ENTWURF[1] - FIG_ENTWURF[0])   # Entwurf -> Puppe
S = S_BLATT * K          # Blatt -> Puppe
SK = lambda nme: SCALE.get(nme, S_BLATT) * K
# armL/R = Oberarm (Gelenk shL/R), foreL/R = Unterarm mit Hand (Gelenk elL/R), legL/R = Unterschenkel (knL/R), footL/R = Sandale
# --- Blatt zerlegen (zusammenhängende Teile) --------------------------------------------------------------------------
# Teile werden auf dem Blatt in Originalgröße gefunden; bei up > 1 wird das Blatt danach um up hochgerechnet (Lanczos) und die Teile
# werden auf dem großen Bild beschnitten und in Farbrollen gebracht (glattere Kanten bei kleinen Blättern).
im0 = Image.open(ED + C['blatt'])
if im0.mode == 'RGBA': w0 = Image.new('RGB', im0.size, 'white'); w0.paste(im0, mask=im0.split()[3]); im0 = w0
sh0 = np.asarray(im0.convert('RGB')).astype(float)
bg0 = np.linalg.norm(sh0 - 255, axis=2) < 40
m = ndimage.binary_closing(ndimage.binary_opening(~bg0, iterations=1), iterations=3)
cc0, n = ndimage.label(ndimage.binary_dilation(m, iterations=C['dil']))
boxes = [(sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, i + 1) for i, sl in enumerate(ndimage.find_objects(cc0)) if (cc0[sl] == i + 1).sum() >= 400 / UP / UP]
assert len(boxes) == 17, len(boxes)
boxes.sort(key=lambda b: (b[1], b[0]))       # von oben nach unten, bei gleicher Höhe links vor rechts
P0 = dict(zip(NAMEN, boxes))
if UP > 1:
    sh = np.asarray(im0.convert('RGB').resize((im0.width * UP, im0.height * UP), Image.LANCZOS)); sh = sh.astype(np.float32)
    bg = (255 - sh).max(2) < 24; cc = np.kron(cc0, np.ones((UP, UP), cc0.dtype)); del sh0
    P = {k: (b[0] * UP, b[1] * UP, b[2] * UP, b[3] * UP, b[4]) for k, b in P0.items()}
else: sh, bg, cc, P = sh0, bg0, cc0, P0
FAM = {'S': 'S', 'Sd': 'S', 'P': 'S', 'Cd': 'S', 'C': 'S', 'B': 'B', 'Bd': 'Bd', 'Bl': 'B', 'G': 'G', 'Gl': 'G', 'Gd': 'G', 'R': 'R', 'Y': 'Y', 'K': 'K'}
FAMS = ['S', 'B', 'Bd', 'G', 'R', 'Y', 'K']
SCALE = C['scale']   # Teile, deren Maßstab vom Rest des Blatts abweicht (bei b: Haar und Rumpf sind im Entwurf größer als im Blatt)
SY = {}      # senkrechte Streckung einzelner Teile (die Unterschenkel des Blatts sind kürzer als im Entwurf)
def quantc(A):      # tf.quant blockweise (große Ausschnitte)
    return np.concatenate([tf.quant(A[i:i + 48].astype(float)) for i in range(0, A.shape[0], 48)], 0)
def fam_plane(L, f): return np.isin(L, [i for i, r in enumerate(tf.ROLES) if FAM.get(r) == f])
def prufe_farben():       # Namen nach Lage; Farbe gegenprüfen
    erwartet = {'bun': 'B', 'hairF': 'B', 'head': 'S', 'torso': 'R', 'sleeveL': 'R', 'sleeveR': 'R', 'armL': 'S', 'armR': 'S', 'foreL': 'S', 'foreR': 'S', 'belt': 'B', 'shortsL': 'G', 'shortsR': 'G', 'legL': 'S', 'legR': 'S'}
    for nme, f in erwartet.items():
        x0, y0, x1, y1, lb = P[nme]; mk = (cc[y0:y1, x0:x1] == lb) & ~bg[y0:y1, x0:x1]; L = quantc(sh[y0:y1, x0:x1])
        anteile = {g: (fam_plane(L, g) & mk).sum() for g in FAMS}
        assert max(anteile, key=anteile.get) == f or (nme in ('torso', 'sleeveL', 'sleeveR') and anteile['R'] + anteile['Y'] > anteile['S']), (nme, anteile)
    assert P['legL'][0] < P['legR'][0] and P['footL'][0] < P['footR'][0] and P['shortsL'][0] < P['shortsR'][0] and P['armL'][0] < P['armR'][0]
prufe_farben()
# --- Rückfigur im Entwurf auf Farbrollen bringen --------------------------------------------------------------------
tu = np.asarray(Image.open(ED + 'gaertnerin-extern-hinten.jpg').convert('RGB')).astype(float)[:, X0T:C['x1t']]
TL = tf.quant(tu); TP = {f: fam_plane(TL, f).astype(float) for f in FAMS}; TBG = (TL == tf.BG).astype(float)
TW = TL.shape[1]
_LC = {}
def blatt_teil(nme, s, sy=None):
    s = SCALE.get(nme, s)
    """Maske und Farbfamilien-Ebenen eines Blattteils, auf Maßstab s gebracht."""
    if nme not in _LC:
        x0, y0, x1, y1, lb = P[nme]; mk = ndimage.binary_fill_holes((cc[y0:y1, x0:x1] == lb) & ~bg[y0:y1, x0:x1]); _LC[nme] = (mk, np.where(mk, quantc(sh[y0:y1, x0:x1]), tf.BG))
    mk, L = _LC[nme]; h, w = mk.shape; sy = SY.get(nme, 1.0) if sy is None else sy; sz = (max(1, round(w * s)), max(1, round(h * s * sy)))
    rs = lambda b: np.asarray(Image.fromarray(b.astype(np.uint8) * 255).resize(sz, Image.BILINEAR)).astype(float) / 255
    return {f: rs(fam_plane(L, f)) for f in FAMS}, rs(mk)
def korr(a, b): return fftconvolve(b, a[::-1, ::-1], mode='valid')
def suche(nme, s, fx=None, fy=None, TPx=None):
    """Beste Verschiebung (links oben) im Entwurf: Treffer der Farbfamilie minus Fläche auf Hintergrund. fx, fy: erlaubte Bereiche (min, max) von links oben."""
    pl, mm = blatt_teil(nme, s); h, w = mm.shape
    sc = sum(korr(pl[f], (TPx or TP)[f]) for f in FAMS) - 1.5 * korr(mm, TBG)
    X = np.arange(sc.shape[1])[None, :]; Y = np.arange(sc.shape[0])[:, None]
    if fx: sc = np.where((X >= fx[0]) & (X <= fx[1]), sc, -1e9)
    if fy: sc = np.where((Y >= fy[0]) & (Y <= fy[1]), sc, -1e9)
    i = np.unravel_index(np.argmax(sc), sc.shape); return int(i[1]), int(i[0]), w, h, float(sc[i] / mm.sum())
def registrieren(s=S_BLATT):
    A = {}
    seite = lambda nme: (0, TW / 2 - 10) if nme.endswith('L') else (TW / 2 - 10, TW) if nme.endswith('R') else None
    def sp(nme, fx=None, fy=None):
        pl, mm = blatt_teil(nme, s); w = mm.shape[1]
        if fx is None and seite(nme): fx = (seite(nme)[0] - w / 2, seite(nme)[1] - w / 2)
        A[nme] = suche(nme, s, fx, fy)
    for nme in ['hairF', 'shortsL', 'shortsR', 'sleeveL', 'sleeveR', 'footL', 'footR']: sp(nme)
    hx, hy = A['hairF'][0], A['hairF'][1]; wb = blatt_teil('bun', s)[1].shape[1]; ax0 = hx + A['hairF'][2] / 2
    TPx = None
    if C.get('bunregel'):       # Dutt = braune Fläche, die das Haar nicht deckt (sein Rand liegt auf dem Haar, ohne Lippe im Blatt)
        hm = np.zeros(TBG.shape, bool); hmk = blatt_teil('hairF', s)[1] > 0.5; hm[hy:hy + hmk.shape[0], hx:hx + hmk.shape[1]] = hmk
        hm = ndimage.binary_dilation(hm, iterations=3); TPx = dict(TP); TPx['B'] = TP['B'] * ~hm; TPx['Bd'] = TP['Bd'] * ~hm
    A['bun'] = suche('bun', s, (ax0 - wb / 2 + C['bunfx'][0], ax0 - wb / 2 + C['bunfx'][1]), (hy - 100, hy - 20), TPx)
    # Rumpf nahe der Mittelachse (Haar), Kopf an das Haar, Beine unter die Shorts, Arme unter die Ärmel
    ax = A['hairF'][0] + A['hairF'][2] / 2; wt = blatt_teil('torso', s)[1].shape[1]; tx0 = ax if ANS == 'b' else TW / 2      # Mittelachse für den Rumpf: Haar (b) oder Ausschnittsmitte (qb)
    A['torso'] = suche('torso', s, (tx0 - wt / 2 - 20 * WF, tx0 - wt / 2 + 20 * WF), (A['hairF'][1] + 150, A['hairF'][1] + 330))
    pl, mm = blatt_teil('head', s); A['head'] = suche('head', s, (ax - mm.shape[1] / 2 - 25 * WF, ax - mm.shape[1] / 2 + 25 * WF), (A['hairF'][1] - 20 * WF, A['hairF'][1] + 70 * WF))
    wbe = blatt_teil('belt', s)[1].shape[1]; A['belt'] = suche('belt', s, (ax - wbe / 2 - 45 * WF, ax - wbe / 2 + 45 * WF), (A['torso'][1] + A['torso'][3] - 60, A['torso'][1] + A['torso'][3] + 30))
    for sd in 'LR':      # Shorts nach oben bis unter den Gürtel strecken (die runden Oberkanten des Blatts liegen sonst frei)
        so = A['shorts' + sd]; top = A['belt'][1] + 0.3 * A['belt'][3]; w0 = blatt_teil('shorts' + sd, s, 1.0)[1].shape
        SY['shorts' + sd] = (so[1] + so[3] - top) / w0[0]; A['shorts' + sd] = suche('shorts' + sd, s, (so[0] - 20, so[0] + 20), (int(top), int(top)))
    for sd in 'LR':
        sl = A['sleeve' + sd]; scx = sl[0] + sl[2] / 2; w = blatt_teil('arm' + sd, s)[1].shape[1]
        A['arm' + sd] = suche('arm' + sd, s, (scx - w / 2 - 45 * WF, scx + w / 2 + 45 * WF), (sl[1] - 10, sl[1] + 70))
        a = A['arm' + sd]; bcx = a[0] + a[2] / 2; w2 = blatt_teil('fore' + sd, s)[1].shape[1]
        A['fore' + sd] = suche('fore' + sd, s, (bcx - w2 / 2 - 60 * WF, bcx - w2 / 2 + 60 * WF), (a[1] + a[3] - 110, a[1] + a[3] - 5))
        so = A['shorts' + sd]; fo = A['foot' + sd]; lcx = so[0] + so[2] / 2; top = so[1] + so[3] - 45; bot = fo[1] + 0.25 * fo[3]
        SY['leg' + sd] = (bot - top) / (blatt_teil('leg' + sd, s, 1.0)[1].shape[0])       # Bein von unter den Shorts bis in die Sandale strecken
        w3 = blatt_teil('leg' + sd, s)[1].shape[1]; A['leg' + sd] = suche('leg' + sd, s, (lcx - w3 / 2 - 35 * WF, lcx - w3 / 2 + 35 * WF), (int(top), int(top)))
    return A
def zusammen(A, s=S_BLATT):
    """Masken der Teile an ihren Plätzen im Entwurf (Ausschnittskoordinaten)."""
    return {nme: (a[0], a[1], blatt_teil(nme, s)[1] > 0.5) for nme, a in A.items()}
# --- Ausgabe in Puppenkoordinaten ---------------------------------------------------------------------------------------
def vektorisieren(UF):
    """UF[name] = Faktor auf den Blattmaßstab (aus den Marken der Vorderansicht, siehe LM)."""
    PUPB = {}; sc0 = {}
    tausch = C['fern']
    for nme, (x0, y0, x1, y1, lb) in P.items():
        mk = ndimage.binary_fill_holes((cc[y0:y1, x0:x1] == lb) & ~bg[y0:y1, x0:x1])
        sku = SK(nme) * UF[nme]; w, h = max(1, round((x1 - x0) * sku)), max(1, round((y1 - y0) * sku))
        Ac = np.asarray(Image.fromarray(sh[y0:y1, x0:x1].astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(float)
        mc = np.asarray(Image.fromarray(mk.astype(np.uint8) * 255).resize((w, h), Image.BILINEAR)) > 127
        X, Y = int(round(x0 * sku)), int(round(y0 * sku)); PUPB[nme] = tf.vec_kern(Ac, mc, X, Y, True, tausch if nme.endswith('R') else None); sc0[nme] = (X, Y, w, h, mc)
    return PUPB, sc0
# Marken der Vorderansicht f (und q für die Breite der Dreiviertelansicht), gemessen an der zusammengesetzten Puppe (y nach unten, Puppenpixel):
# Teile (oben, unten) sind die gezeichneten Teile ohne den Rand von 6 px; PIV-Höhen: Hals 610, Taille 820, Schulter 650, Ellbogen 800, Hand 890, Hüfte 840, Knie 968, Knöchel 1110, Boden 1181.
LM = dict(bun=(330, 433), hairF=(398, 617), head=(410, 616), torso=(575, 813), sleeve=(621, 747), shorts=(800, 978), leg=(960, 1119), foot=(1100, 1181), belt_oben=776, belt_u=1.2,
          el=800, u_arm=1.0, arm_unten=903, piv=dict(neck=610, waist=820, sh=650, hd=890, hip=840, kn=968, an=1110))
BREITE = {'b': (213, 100), 'qb': (205, 117)}      # Abstand der Ärmelmitten, der Shortsmitten (f bzw. q)
def main():
    s = S_BLATT; A = registrieren(s); Z = zusammen(A, s)
    # Ziel (links oben des Teils) in Puppenkoordinaten
    cxT = np.mean([A['hairF'][0] + A['hairF'][2] / 2, A['torso'][0] + A['torso'][2] / 2]) if ANS == 'b' else A['torso'][0] + A['torso'][2] / 2     # Achse der Rückfigur (Ausschnitt)
    yT0 = FIG_ENTWURF[0]
    zx = lambda x: (x - cxT) * K + CXB
    # --- Normieren auf die Marken der Vorderansicht: senkrecht gilt f, der Entwurf liefert nur die Lage von links nach rechts ---
    nat = lambda n: (P[n][3] - P[n][1]) * SK(n)                # natürliche Höhe des Teils in Puppenpixeln (ohne Streckung)
    kk = lambda n: n[:-1] if n[-1] in 'LR' else n
    UF = {}; TOP = {}
    for n in P:
        g = kk(n)
        if g in ('bun', 'hairF', 'head', 'torso', 'sleeve', 'shorts', 'leg', 'foot'):
            t, u = LM[g]; UF[n] = (u - t) / nat(n); TOP[n] = t
        elif n == 'belt': UF[n] = LM['belt_u']; TOP[n] = LM['belt_oben']
    for sd in 'LR':      # Arme: Ellbogen auf f, Oberarm und Unterarm je mit eigenem Maßstab
        t_u, bu_, tf_, bf_ = [A[k][1] * K + (FIG_PUPPE[0] - yT0 * K) + d * K for k, d in (('arm' + sd, 0), ('arm' + sd, A['arm' + sd][3]), ('fore' + sd, 0), ('fore' + sd, A['fore' + sd][3]))]
        el = (bu_ + tf_) / 2; UF['arm' + sd] = LM['u_arm']; UF['fore' + sd] = (LM['arm_unten'] - LM['el']) / (bf_ - el)      # Unterarm: Fingerspitzen auf die Unterkante des Arms von f
        TOP['arm' + sd] = LM['el'] - (el - t_u) * LM['u_arm']; TOP['fore' + sd] = LM['el'] - (el - tf_) * UF['fore' + sd]
    # Breiten: Mitten von Ärmeln, Armen (Schulterbreite) und Shorts, Beinen, Sandalen (Hüftbreite) von der Mittelachse auf die Werte von f / q ziehen
    cx0 = {n: zx(a[0] + a[2] / 2) for n, a in A.items()}
    fu = BREITE[ANS][0] / abs(cx0['sleeveL'] - cx0['sleeveR']); fl = BREITE[ANS][1] / abs(cx0['shortsL'] - cx0['shortsR'])
    cx = {n: CXB + (c - CXB) * (fu if kk(n) in ('sleeve', 'arm', 'fore') else fl if kk(n) in ('shorts', 'leg', 'foot') else 1.0) for n, c in cx0.items()}
    PUPB, sc0 = vektorisieren(UF)
    OFF = {}; BOX = {}
    for nme in A:
        X, Y, w, h, mc = sc0[nme]; tx, ty = cx[nme] - w / 2, TOP[nme]; OFF[nme] = [int(round(tx - X)), int(round(ty - Y))]; BOX[nme] = (tx, ty, w, h, mc)
    def zeile_x(nme, y):         # Mittelpunkt des Teils in der Bildzeile y (Puppenkoordinaten)
        tx, ty, w, h, mc = BOX[nme]; r = int(round(y - ty)); r = min(max(r, 0), mc.shape[0] - 1); xs = np.where(mc[r])[0]
        return tx + (xs.mean() if len(xs) else w / 2)
    ob = lambda nme: BOX[nme][1]; un = lambda nme: BOX[nme][1] + BOX[nme][3]
    L_ = LM['piv']; PIV = {'neck': [zeile_x('torso', L_['neck']), L_['neck']], 'waist': [BOX['torso'][0] + BOX['torso'][2] / 2, L_['waist']]}
    for sd in 'LR':      # Gelenkhöhen wie f, die Seitenlage aus den Teilen
        PIV['sh' + sd] = [zeile_x('arm' + sd, L_['sh']), L_['sh']]; ye = LM['el']; PIV['el' + sd] = [(zeile_x('arm' + sd, ye) + zeile_x('fore' + sd, ye)) / 2, ye]
        PIV['hd' + sd] = [zeile_x('fore' + sd, L_['hd']), L_['hd']]; PIV['hip' + sd] = [zeile_x('shorts' + sd, L_['hip']), L_['hip']]
        PIV['kn' + sd] = [(zeile_x('shorts' + sd, L_['kn']) + zeile_x('leg' + sd, L_['kn'])) / 2, L_['kn']]; PIV['an' + sd] = [(zeile_x('leg' + sd, L_['an']) + zeile_x('foot' + sd, L_['an'])) / 2, L_['an']]
    PIV = {k: [int(round(v[0])), int(round(v[1]))] for k, v in PIV.items()}
    ORD = C['ord']
    print('Maßstab Blatt->Puppe %.4f (Haar %.4f, Rumpf %.4f), Beine senkrecht x%.2f, Shorts x%.2f' % (S, SK('hairF'), SK('torso'), SY['legL'], SY['shortsL']))
    sil = np.zeros(TBG.shape, bool)       # Gesamtumriss der zusammengesetzten Teile gegen Umriss der Rückfigur
    for nme, (x, y, mk) in Z.items(): sil[y:y + mk.shape[0], x:x + mk.shape[1]] |= mk
    ref = TBG < 0.5; ref = ndimage.binary_opening(ref, iterations=2); r1 = ref & ~ndimage.binary_erosion(ref); r2 = sil & ~ndimage.binary_erosion(sil)
    d1 = ndimage.distance_transform_edt(~r1)[r2]; d2 = ndimage.distance_transform_edt(~r2)[r1]
    print('Gesamtumriss: IoU %.3f, mittlerer Randabstand %.2f px (Entwurfspixel), Median %.2f' % ((sil & ref).sum() / (sil | ref).sum(), (d1.mean() + d2.mean()) / 2, np.median(np.r_[d1, d2])))
    if BILD:
        ov = Image.fromarray(tu.astype(np.uint8)).convert('RGB'); dr = ImageDraw.Draw(ov); farben = ['#00a', '#a0a', '#0aa', '#0a0', '#a00', '#aa0'] * 4
        for i, (nme, (x, y, mk)) in enumerate(Z.items()):
            e = mk & ~ndimage.binary_erosion(mk); ys, xs = np.where(e)
            for px, py in zip(xs, ys): dr.point((px + x, py + y), fill=farben[i])
        asm = Image.new('RGB', ov.size, 'white'); sc = tf.ROLES
        for nme in [o for o in ORD if o in Z]:
            x, y, mk = Z[nme]; x0, y0, x1, y1, lb = P[nme]; hh, ww = mk.shape
            piece = Image.fromarray(sh[y0:y1, x0:x1].astype(np.uint8)).resize((ww, hh), Image.LANCZOS)
            asm.paste(piece, (x, y), Image.fromarray(mk.astype(np.uint8) * 255))
        mix = Image.blend(Image.fromarray(tu.astype(np.uint8)).convert('RGB'), asm, 0.5)
        ov = ov.resize((ov.width * 2, ov.height * 2), Image.NEAREST); wd = Image.new('RGB', (ov.width * 2 + asm.width + mix.width, ov.height), 'white')
        band = Image.new('RGB', (asm.width * 3, asm.height), 'white'); band.paste(Image.fromarray(tu.astype(np.uint8)), (0, 0)); band.paste(asm, (asm.width, 0)); band.paste(mix, (asm.width * 2, 0)); band.save(BILD, quality=90)
    if '--trocken' in sys.argv: return
    H = open(SEITE).read(); i = H.index('const PUP = '); j = H.index('\n', i); PUP = json.loads(H[i + 12:j].rstrip(';')); PUP[ANS] = PUPB
    H = H[:i] + 'const PUP = ' + json.dumps(PUP, ensure_ascii=False, separators=(',', ':')) + ';' + H[j:]
    alt = {}
    if '// RUECK anfang' in H: k0 = H.index('const RUECK = ') + 14; alt = json.loads(H[k0:H.index('\n', k0)].rstrip(';'))
    if 'OFF' in alt: alt = {'b': alt}      # älteres Format (nur b)
    alt[ANS] = {'OFF': OFF, 'PIV': PIV, 'ORD': ORD, 'CX': CXB}
    blk = '// RUECK anfang\nconst RUECK = ' + json.dumps(alt, separators=(',', ':')) + ';\n// RUECK ende'
    if '// RUECK anfang' in H: a0 = H.index('// RUECK anfang'); a1 = H.index('// RUECK ende') + len('// RUECK ende'); H = H[:a0] + blk + H[a1:]
    else: k = H.index('const PUPPET = (() => {'); H = H[:k] + blk + '\n' + H[k:]
    open(SEITE, 'w').write(H); print('geschrieben, PUP.' + ANS, sum(len(p[4]) for p in PUPB.values()), 'Bytes')
if __name__ == "__main__": main()
