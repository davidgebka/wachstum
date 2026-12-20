#!/usr/bin/env python3
# Ordnet die Farben der Stilgruppen von „klassisch“ den Rollen der Palette „papier“ zu und schreibt
# prototype/src/js/00i-papier-gruppen.js (Palette + Gruppen mit Rollenverweisen).
#   Quelle der Rollen und der Zuordnung von Hand:  tests/stil/papier-zuordnung.json
#   Ablauf je Farbe:  1. Regel aus "regeln" (Pfad als Regex, Bedeutung zuerst), 2. sonst nächste Rolle im Lab-Raum,
#   3. in Mengen aus "eindeutig" bekommt jede Farbe eine eigene Rolle (die Reihenfolge nach Abstand entscheidet).
# Aufruf (Wurzel des Repos):  python3 tests/stil/papier-zuordnung.py [--vorschlag | --kontrast [--palette NAME]]
#   --vorschlag: nur die Tabelle der Zuordnung ausgeben;  --kontrast: WCAG-Verhältnisse der Sollfarben klassisch gegen papier ausgeben
#   --kontrast --palette NAME (C3-7): Kontraste wichtiger Paare für eine Palette aus prototype/src/js/00l-paletten-labor.js (papier zum Vergleich),
#   dazu die Zahl der verschiedenen Farbwerte nach den Ableitungen (.d/.l, Schalter „flach“) und fehlende Rollen
import json, re, subprocess, sys, os, math
W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Z = json.load(open(os.path.join(W, 'tests/stil/papier-zuordnung.json'), encoding='utf-8'))
GRUPPEN = ['pflanzen', 'obst', 'beet', 'tiere', 'getier', 'haustiere', 'figuren', 'bauten', 'szene', 'moebel']
DATEIEN = ['00a-stil-pflanzen', '00b-stil-tiere', '00c-stil-figuren', '00d-stil-bauten', '00e-stil-moebel']

# 1. Gruppen von „klassisch“ lesen (Node, die Dateien selbst)
js = "const STYLE={stile:{klassisch:{}}};const fs=require('fs');for(const f of %s)eval(fs.readFileSync('%s/prototype/src/js/'+f+'.js','utf8'));console.log(JSON.stringify(STYLE.stile.klassisch));" % (json.dumps(DATEIEN), W)
K = json.loads(subprocess.check_output(['node', '-e', js]))

# 2. Palette und Farbrechnung
def hx(s): return [int(s[i:i + 2], 16) for i in (1, 3, 5)]
def mix(a, b, t):
    A, B = hx(a), hx(b)
    return '#%02x%02x%02x' % tuple(int(((x / 255) + ((y / 255) - (x / 255)) * t) * 255) for x, y in zip(A, B))
ROLLEN = {n: h for e in Z['rollen'] for n, h in e['rollen'].items()}
def rolle_hex(r):
    if r in ROLLEN: return ROLLEN[r]
    b, s = r.rsplit('.', 1); return mix(ROLLEN[b], '#4a2f52', 0.32) if s == 'd' else mix(ROLLEN[b], '#fff6e0', 0.3)
def lab(c):
    r, g, b = [(v / 255) for v in hx(c)]
    f = lambda v: ((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92
    r, g, b = f(r), f(g), f(b)
    X, Y, Zz = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    g2 = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return (116 * g2(Y) - 16, 500 * (g2(X) - g2(Y)), 200 * (g2(Y) - g2(Zz)))
def dist(a, b): return math.dist(lab(a), lab(b))
NICHT = re.compile(Z['nichtNaechste']); STUFEN = set(Z['stufenRollen'])
KAND = {}
for r in ROLLEN:
    if NICHT.match(r) or '.' in r: continue
    KAND[r] = rolle_hex(r)
    if r in STUFEN:
        for s in 'dl': KAND[r + '.' + s] = rolle_hex(r + '.' + s)

# 3. Blätter erkennen und umwandeln
HEX = re.compile(r'^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$'); RGBA = re.compile(r'^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$'); TRI = re.compile(r'^(\d+),(\d+),(\d+)$')
def farbe(v):
    """-> (hex, art, alpha) oder None"""
    if isinstance(v, bool) or v is None: return None
    if isinstance(v, int): return ('#%06x' % v, 'n', None)
    if not isinstance(v, str): return None
    if HEX.match(v):
        h = v if len(v) == 7 else '#' + ''.join(c * 2 for c in v[1:]); return (h.lower(), 's', None)
    m = RGBA.match(v)
    if m: return ('#%02x%02x%02x' % tuple(int(m.group(i)) for i in (1, 2, 3)), 'a', m.group(4))
    m = TRI.match(v)
    if m: return ('#%02x%02x%02x' % tuple(int(m.group(i)) for i in (1, 2, 3)), 't', None)
    return None
def verweis(rolle, art, alpha):
    s = '@' + rolle
    return s + {'s': '', 'n': '#', 'a': '/' + str(alpha), 't': '%'}[art]
REGELN = [(re.compile(p), r) for p, r in Z['regeln']]
EINDEUTIG = Z['eindeutig']; AUSNAHME = set(Z['literal'])

def blaetter(pfad, v, out):
    if isinstance(v, dict):
        for k, x in v.items(): blaetter(pfad + [k], x, out)
    elif isinstance(v, list):
        for i, x in enumerate(v): blaetter(pfad + [str(i)], x, out)
    else:
        f = farbe(v)
        if f: out.append(('.'.join(pfad), v, f))
leaves = []
for g in GRUPPEN:
    if g in K: blaetter([g], K[g], leaves)

vorschlag = {}
for p, v, f in leaves:
    best = sorted(KAND, key=lambda r: dist(f[0], KAND[r]))
    if lab(f[0])[0] > 96 and abs(lab(f[0])[1]) < 4 and abs(lab(f[0])[2]) < 6: best = ['Weiss'] + best  # reines Weiß bleibt Weiß
    vorschlag[p] = best

def regel(p):
    for rx, r in REGELN:
        if rx.fullmatch(p): return r
    return None
# Mengen: eindeutig
zuteilung = {}
for p, v, f in leaves:
    if p in AUSNAHME: continue
    r = regel(p)
    if isinstance(r, str): zuteilung[p] = r.lstrip('@')
for m in EINDEUTIG:
    rx = re.compile(m)
    mitglieder = [(p, v, f) for p, v, f in leaves if rx.fullmatch(p) and p not in zuteilung]
    belegt = set(zuteilung[p] for p, v, f in leaves if rx.fullmatch(p) and p in zuteilung)
    paare = sorted(((dist(f[0], KAND[r]), p, r) for p, v, f in mitglieder for r in KAND))
    fertig = set()
    for d, p, r in paare:
        if p in fertig or r in belegt: continue
        zuteilung[p] = r; belegt.add(r); fertig.add(p)
for p, v, f in leaves:
    if p not in zuteilung and p not in AUSNAHME: zuteilung[p] = vorschlag[p][0]

if '--vorschlag' in sys.argv:
    for p, v, f in leaves: print('%-50s %-9s -> %-12s %s' % (p, f[0], zuteilung.get(p, '-'), round(dist(f[0], rolle_hex(zuteilung[p])), 1) if p in zuteilung else ''))
    sys.exit()

def lum(h):
    f = lambda v: ((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92
    r, g, b = hx(h); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def wcag(a, b):
    A, B = sorted([lum(a), lum(b)], reverse=True); return (A + 0.05) / (B + 0.05)
# ---- Palettenlabor (C3-7): Palette aus 00l lesen, Rollen auflösen, Farbwerte zählen ----
def labor_palette(name):
    js = "const STYLE={};const fs=require('fs');eval(fs.readFileSync('%s/prototype/src/js/00l-paletten-labor.js','utf8'));console.log(JSON.stringify(STYLE.labor));" % W
    L = json.loads(subprocess.check_output(['node', '-e', js]))
    if name not in L: sys.exit('Palette %r nicht in 00l-paletten-labor.js (bekannt: %s)' % (name, ', '.join(L)))
    e = L[name]; B = L[e['wie']] if e.get('wie') else e; tab = {}
    for f in B.get('farben', []):
        for r in f['rollen'].split(): tab[r] = f['farbe']
    tab.update(B.get('stufen', {}))
    return tab, bool({**B.get('effekte', {}), **e.get('effekte', {})}.get('flach')), L
def aufloesen(r, tab=None, flach=False):
    """Farbe einer Rolle (auch Rolle.d / Rolle.l): Palette tab über papier; flach = Stufen gleich Grundrolle"""
    tab = tab or {}
    if r in tab: return tab[r]
    if '.' in r:
        b, st = r.rsplit('.', 1); g = aufloesen(b, tab, flach)
        if flach: return g
        if r in ROLLEN: return ROLLEN[r]
        return mix(g, '#4a2f52', 0.32) if st == 'd' else mix(g, '#fff6e0', 0.3)
    return ROLLEN[r]
def benutzt():
    t = ''.join(open(os.path.join(W, 'prototype/src/js/' + f + '.js'), encoding='utf-8').read() for f in ['00h-stil-papier', '00i-papier-gruppen', '00j-puppe-daten', '00k-tier-daten'])
    t = re.sub(r'//[^\n]*', '', t)
    return sorted(set(m.group(1) for m in re.finditer(r"'@(\w+(?:\.[dl])?)", t)))
if '--kontrast' in sys.argv:
    PI = sys.argv.index('--palette') if '--palette' in sys.argv else -1
    if PI > 0:
        PN = sys.argv[PI + 1]; tab, flach, _ = labor_palette(PN)
        R1 = lambda r: aufloesen(r)  # papier
        R2 = lambda r: aufloesen(r, tab, flach)
        P1 = lambda pfad: R1(zuteilung[pfad]); P2 = lambda pfad: R2(zuteilung[pfad])
        paare = [('Pflanze (Blatt) / Erde', ('pflanzen.pal.leaf', 'Erde')), ('Pflanze (Blatt dunkel) / Erde', ('pflanzen.pal.leaf2', 'Erde')),
                 ('Pflanze (Blatt) / Rasen', ('pflanzen.pal.leaf', 'Rasen')), ('Pflanze (Blatt dunkel) / Rasen', ('pflanzen.pal.leaf2', 'Rasen')),
                 ('Baumlaub (Laub) / Rasen', ('Laub', 'Rasen')), ('Figur (Hose) / Rasen', ('figuren.chr.pantsC.0', 'Rasen')),
                 ('Figur (Hose) / Erde', ('figuren.chr.pantsC.0', 'Erde')), ('Frucht rot / Erde', ('FruchtRot', 'Erde')),
                 ('Frucht rot / Blatt', ('FruchtRot', 'pflanzen.pal.leaf')), ('Erde / Rasen', ('Erde', 'Rasen')), ('Weg / Rasen', ('Weg', 'Rasen')), ('Erde / Weg', ('Erde', 'Weg'))]
        def wert(x, P, R): return P(x) if x in zuteilung else R(x)
        print('Kontrast (WCAG, Sollfarben unbeleuchtet); Palette %s%s, Stufen .d/.l %s' % (PN, '', 'flach (gleich der Grundrolle)' if flach else 'abgeleitet'))
        print('%-34s %8s %10s' % ('Paar', 'papier', PN))
        for n, (a, b) in paare:
            c1 = wcag(wert(a, P1, R1), wert(b, P1, R1)); c2 = wcag(wert(a, P2, R2), wert(b, P2, R2))
            print('%-34s %8.2f %10.2f%s' % (n, c1, c2, '   <- unter 1,5: Paar fast gleich' if c2 < 1.5 else ''))
        u = benutzt(); fehlt = sorted(set(b.split('.')[0] for b in u) - set(tab))
        print('\nFarbwerte nach den Ableitungen (alle Rollen, die Stil und Gruppen nennen: %d Verweise, %d Grundrollen):' % (len(u), len(set(b.split('.')[0] for b in u))))
        for n, f, R in [('papier', False, R1), (PN, flach, R2)]:
            print('  %-12s %3d verschiedene Farbwerte' % (n, len(set(R(r).lower() for r in u))))
        if fehlt: print('  Rollen ohne Eintrag in %s (fallen auf papier zurück): %s' % (PN, ' '.join(fehlt)))
        allr = [r for r in ROLLEN if r not in tab]
        if allr: print('  Rollen von papier ohne Eintrag (alle 68 geprüft): %s' % ' '.join(allr))
        elif not fehlt: print('  alle %d Rollen sind belegt' % len(ROLLEN))
        sys.exit()
    P = lambda pfad: rolle_hex(zuteilung[pfad]) if pfad in zuteilung else None
    rg = lambda r: rolle_hex(r)
    k = [('Erde / Rasen (Sommer)', ('#7a5b42', '#b9d39a'), (rg('Erde'), rg('Rasen'))),
         ('Blatt (pal.leaf) / Erde', ('#5f9e6e', '#7a5b42'), (P('pflanzen.pal.leaf'), rg('Erde'))),
         ('Blatt dunkel (pal.leaf2) / Erde', ('#3f7d57', '#7a5b42'), (P('pflanzen.pal.leaf2'), rg('Erde'))),
         ('Weg / Rasen (Sommer)', ('#e8dcc3', '#b9d39a'), (rg('Weg'), rg('Rasen'))),
         ('Erde / Weg', ('#7a5b42', '#e8dcc3'), (rg('Erde'), rg('Weg'))),
         ('Rasen / Himmel (Seitenrand)', ('#b9d39a', '#e6ede0'), (rg('Rasen'), rg('Himmel'))),
         ('Baumlaub (Laub) / Rasen', ('#6e9e58', '#b9d39a'), (rg('Laub'), rg('Rasen'))),
         ('Blatt dunkel (LaubD) / Rasen', ('#2e6b22', '#b9d39a'), (rg('LaubD'), rg('Rasen'))),
         ('Blüte gelb / Erde', ('#f2c84b', '#7a5b42'), (rg('BlueteGelb'), rg('Erde'))),
         ('Frucht rot / Erde', ('#e0432f', '#7a5b42'), (rg('FruchtRot'), rg('Erde'))),
         ('Frucht rot / Laub (am Blatt)', ('#e0432f', '#5f9e6e'), (rg('FruchtRot'), P('pflanzen.pal.leaf'))),
         ('Blüte weiß / Rasen', ('#f4f1e6', '#b9d39a'), (rg('BlueteWeiss'), rg('Rasen'))),
         ('Papierschatten / Erde', ('#7a5b42', '#7a5b42'), (rg('PflanzenSchatten'), rg('Erde'))),
         ('Hose der Figur / Rasen', ('#3b4f6b', '#b9d39a'), (P('figuren.chr.pantsC.0') or rg('Bu.d'), rg('Rasen')))]
    print('%-34s %10s %8s' % ('Paar (Sollfarben, unbeleuchtet)', 'klassisch', 'papier'))
    for n, a, b in k: print('%-34s %10.2f %8.2f' % (n, wcag(*a), wcag(*b)))
    sys.exit()

# 4. Umschreiben: Gruppen mit Verweisen (Regeln für ganze Teilbäume ersetzen den Baum)
def umschreiben(pfad, v):
    p = '.'.join(pfad)
    r = regel(p)
    if r is not None and not isinstance(r, str):
        return r  # Teilbaum von Hand, Verweise stehen schon in der endgültigen Schreibweise
    if isinstance(v, dict): return {k: umschreiben(pfad + [k], x) for k, x in v.items()}
    if isinstance(v, list): return [umschreiben(pfad + [str(i)], x) for i, x in enumerate(v)]
    f = farbe(v)
    if f and p in zuteilung:
        return verweis(zuteilung[p], f[1], f[2])
    return v
GR = {g: umschreiben([g], K[g]) for g in GRUPPEN if g in K}
for g, d in Z.get('zusatz', {}).items(): GR[g].update(d)  # Schlüssel, die nur papier kennt (in klassisch null)

# 5. Ausgabe
def lit(v):
    if isinstance(v, dict): return '{ ' + ', '.join((k if re.fullmatch(r'[A-Za-z_]\w*', k) else "'" + k + "'") + ': ' + lit(x) for k, x in v.items()) + ' }'
    if isinstance(v, list): return '[' + ', '.join(lit(x) for x in v) + ']'
    if v is None: return 'null'
    if v is True: return 'true'
    if v is False: return 'false'
    if isinstance(v, str): return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    return str(v)
o = ['// ---------- Palette und Gruppen des Stils „papier“ (C3-1) ----------',
     '// ERZEUGT von tests/stil/papier-zuordnung.py aus tests/stil/papier-zuordnung.json: nicht von Hand ändern, sondern dort die Rollen oder Regeln anpassen.',
     '// Die Palette „papier“ ist eine flache Tabelle Rolle -> Farbe; die Gruppen nennen nur Rollen (@Rolle, @Rolle.d, @Rolle/Deckkraft, Endung # Zahl, % „r,g,b“, siehe 00-stil.js).',
     '// Andere Paletten (Jahreszeit, Tageszeit, Wetter, Region) überschreiben einzelne Rollen und werden mit STYLE.palette.ueber(name) obenauf gelegt.',
     'STYLE.paletten.papier = {']
for e in Z['rollen']:
    names = list(e['rollen'])
    o.append('  // ' + e['titel'])
    o.append('  ' + ', '.join("%s: '%s'" % (n if re.fullmatch(r'[A-Za-z_]\w*', n) else "'" + n + "'", ROLLEN[n]) for n in names) + ',')
o.append('};')
o.append('Object.assign(STYLE.stile.papier, {')
for g, v in GR.items():
    o.append('  ' + g + ': {')
    for k, x in v.items(): o.append('    ' + (k if re.fullmatch(r'[A-Za-z_]\w*', k) else "'" + k + "'") + ': ' + lit(x) + ',')
    o.append('  },')
o.append('});')
open(os.path.join(W, 'prototype/src/js/00i-papier-gruppen.js'), 'w', encoding='utf-8').write('\n'.join(o) + '\n')
# Statistik
from collections import Counter
cnt = Counter(re.match(r'@(\w+(?:\.[dl])?)', s).group(1).split('.')[0] for s in re.findall(r"'(@[^']+)'", '\n'.join(o)))
print('Rollen:', len(ROLLEN), ' Farbwerte:', sum(cnt.values()), ' benutzte Rollen:', len(cnt))
print('Spitze:', cnt.most_common(15))
