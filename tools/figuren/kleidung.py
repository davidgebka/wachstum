#!/usr/bin/env python3
# Kleidung aus Regeln (zu Variante 24): Latzhose und Strohhut werden aus den Teilumrissen der Puppe (const PUP) und den Regeln in
# kleidung.json berechnet (shapely) und als Pfade in den Block `const KLEID` der Seite geschrieben.
# Aufruf (aus dem Repo-Wurzelordner):
#   python3 tools/figuren/kleidung.py                      # Block in der Seite ersetzen
#   python3 tools/figuren/kleidung.py --bild a.png [--satz winter]   # zusätzlich Vorschau der fünf Ansichten (cairosvg), Satz aus kleidung.json
# Koordinaten: Teileblatt, nach OFF verschoben (wie die zusammengesetzte Figur, PIV gilt dort). y nach unten.
import re, json, sys, os
from shapely.geometry import Polygon, MultiPolygon, box, Point, LineString
from shapely.ops import unary_union
from shapely import affinity
from shapely.geometry.polygon import orient

HERE = os.path.dirname(os.path.abspath(__file__))
SEITE = os.path.join(HERE, '../../docs/stil/c1-varianten/varianten.html')
REGELN = os.path.join(HERE, 'kleidung.json')
A, B = '// KLEID anfang', '// KLEID ende'


def js_obj(txt):
    """Einfaches JS-Objektliteral (unquotierte Schlüssel, null) nach Python."""
    t = re.sub(r"([{,]\s*)([A-Za-z_]\w*)\s*:", r'\1"\2":', txt)
    return json.loads(t.replace("'", '"'))


def lies_seite(H):
    i = H.index('const PUP = '); j = H.index('\n', i)
    pup = json.loads(H[i + 12:j].rstrip(';'))
    k = H.index('const PUPPET = ')
    tab = {}
    for n in ('OFF', 'ORD', 'PIV', 'JP', 'PJ', 'FACE'):
        s = H.index('const ' + n + ' = ', k) + len('const ' + n + ' = ')
        depth, e = 0, s
        while True:
            c = H[e]
            depth += c == '{'
            depth -= c == '}'
            e += 1
            if depth == 0:
                break
        tab[n] = js_obj(H[s:e])
    i = H.index('const RUECK = ') + 14; rk = json.loads(H[i:H.index('\n', i)].rstrip(';'))      # Rückansichten b, qb (c1-puppe-teile-hinten.py)
    tab['CX'] = {}
    for v, r in rk.items():
        for n in ('OFF', 'PIV', 'ORD'): tab[n][v] = r[n]
        tab['CX'][v] = r['CX']
    return pup, tab


def pfad(d, n=7):
    """vtracer-Pfad (M m C c L l Z) in Ringe (Punktlisten)."""
    tk = re.findall(r'[MmCcLlZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?', d)
    i, cmd, x, y, sx, sy, ringe, cur = 0, '', 0.0, 0.0, 0.0, 0.0, [], None

    def num():
        nonlocal i
        i += 1
        return float(tk[i - 1])
    while i < len(tk):
        if re.match(r'[A-Za-z]', tk[i]):
            cmd = tk[i]; i += 1
        if cmd in 'Mm':
            a, b = num(), num()
            x, y = (x + a, y + b) if cmd == 'm' else (a, b)
            sx, sy = x, y
            if cur and len(cur) > 2:
                ringe.append(cur)
            cur = [(x, y)]
            cmd = 'l' if cmd == 'm' else 'L'
        elif cmd in 'Ll':
            a, b = num(), num()
            x, y = (x + a, y + b) if cmd == 'l' else (a, b)
            cur.append((x, y))
        elif cmd in 'Cc':
            v = [num() for _ in range(6)]
            if cmd == 'c':
                v = [v[0] + x, v[1] + y, v[2] + x, v[3] + y, v[4] + x, v[5] + y]
            for k in range(1, n + 1):
                t = k / n; u = 1 - t
                cur.append((u**3 * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t**3 * v[4],
                            u**3 * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t**3 * v[5]))
            x, y = v[4], v[5]
        elif cmd in 'Zz':
            x, y = sx, sy; cmd = ''
        else:
            i += 1
    if cur and len(cur) > 2:
        ringe.append(cur)
    return ringe


def teil_umriss(p, off, v):
    """Gefüllter Umriss eines Teils (Vereinigung aller Farbflächen, ohne Löcher) in Figurenkoordinaten."""
    sx = off[2] if len(off) > 2 else 1
    ox = p[0] + off[0] + p[2] * (1 - sx) / 2
    oy = p[1] + off[1]
    flaechen = []
    for m in re.finditer(r"<path fill='\{(\w+)\}'(?: transform='translate\(([-\d.]+),([-\d.]+)\)')? d='([^']+)'/>", p[4]):
        tx, ty = float(m.group(2) or 0), float(m.group(3) or 0)
        g = Polygon()
        for r in pfad(m.group(4)):
            pg = Polygon([(ox + (a + tx) * sx, oy + b + ty) for a, b in r]).buffer(0)
            g = g.symmetric_difference(pg)       # gerade-ungerade, Löcher bleiben Löcher
        flaechen.append(g)
    u = unary_union(flaechen).buffer(0.5).buffer(-0.5)
    polys = [Polygon(q.exterior) for q in (u.geoms if hasattr(u, 'geoms') else [u])]
    return unary_union(polys)


def bb(g):
    return g.bounds  # x0, y0, x1, y1


def rel(b, fx, fy):
    return b[0] + (b[2] - b[0]) * fx, b[1] + (b[3] - b[1]) * fy


def strecke(g, dx, dy, schritt=3):
    n = max(1, int(max(abs(dx), abs(dy)) / schritt))
    return unary_union([affinity.translate(g, dx * k / n, dy * k / n) for k in range(n + 1)])


def rund(g, r):
    return g.buffer(-r).buffer(2 * r).buffer(-r) if r > 0 else g


def form_bauen(f, ref, umriss, ansicht):
    """Eine Form nach Regel. ref = Umriss des Bezugsteils, umriss = Umriss des eigenen Teils."""
    f = dict(f, **f.get('ansicht', {}).get(ansicht, {}))
    b = bb(ref); w, h = b[2] - b[0], b[3] - b[1]
    art = f.get('art', 'umriss')
    if art == 'umriss':
        g = umriss
        if f.get('mit'):
            g = unary_union([g] + f['mit_g'])
        if f.get('strecke'):
            g = strecke(g, *f['strecke'])
        g = g.buffer(f.get('puffer', 0), join_style=1)
        if f.get('glatt'):
            g = g.buffer(f['glatt'], join_style=1).buffer(-f['glatt'], join_style=1)
    elif art == 'rechteck':
        x0, x1 = f['x']; y0, y1 = f['y']
        g = box(b[0] + w * x0, b[1] + h * y0, b[0] + w * x1, b[1] + h * y1)
        g = rund(g, f.get('rund', 0))
    elif art == 'trapez':
        cx = b[0] + w * f.get('mitte', 0.5); ya = b[1] + h * f['y'][0]; yb = b[1] + h * f['y'][1]
        wa, wb = w * f['breite'][0] / 2, w * f['breite'][1] / 2
        g = rund(Polygon([(cx - wa, ya), (cx + wa, ya), (cx + wb, yb), (cx - wb, yb)]), f.get('rund', 0))
    elif art == 'ellipse':
        cx, cy = rel(b, *f['mitte'])
        rx = (f['breite'] * w if 'breite' in f else f['rx_px']) / 2
        ry = (f['hoehe'] * h if 'hoehe' in f else f['ry_px']) / 2
        g = affinity.rotate(affinity.scale(Point(cx, cy).buffer(1, 32), rx, ry), f.get('winkel', 0), origin=(cx, cy))
    elif art == 'linse':      # Seitenansicht der Krempe: zwei Kreisbögen, an den Enden spitz
        cx, cy = rel(b, *f['mitte']); L = f['breite'] * w / 2; t = (f['hoehe'] * h if 'hoehe' in f else f['ry_px'])
        k = Point(0, 0).buffer(1, 48)
        g = affinity.scale(k, L, t * 1.0)
        g = g.intersection(affinity.translate(g, 0, t * 0.55)).union(g.intersection(affinity.translate(g, 0, -t * 0.55))) if f.get('spitz') else g
        g = affinity.translate(g, cx, cy)
        g = affinity.rotate(g, f.get('winkel', 0), origin=(cx, cy))
    elif art == 'linie':      # dicke Linie von Punkt zu Punkt (Träger, Naht)
        pts = [rel(b, *p) for p in f['punkte']]
        g = LineString(pts).buffer(f['breite_px'] / 2, cap_style=2 if f.get('eckig') else 1, join_style=1)
    else:
        raise SystemExit('unbekannte Form ' + art)
    if f.get('schnitt'):
        s = f['schnitt']; x0, x1 = s.get('x', [-9, 9]); y0, y1 = s.get('y', [-9, 9])
        g = g.intersection(box(b[0] + w * x0, b[1] + h * y0, b[0] + w * x1, b[1] + h * y1))
    if f.get('begrenzt') is not None:      # nicht über den Umriss des Bezugsteils hinaus (plus Puffer)
        g = g.intersection(ref.buffer(f['begrenzt'], join_style=1))
    return g


def als_pfad(g, tol):
    g = g.simplify(tol)
    out = []
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        if q.is_empty or q.geom_type != 'Polygon' or q.area < 4:
            continue
        pts = list(orient(Polygon(q.exterior), 1.0).exterior.coords)[:-1]    # Flächen ohne Löcher, feste Umlaufrichtung
        out.append('M' + 'L'.join('%.1f,%.1f' % p for p in pts) + 'Z')
    return ''.join(out)


def rechnen(R, pup, tab):
    tol = R.get('vereinfachen', 0.5)
    ausgabe = {'saetze': R['saetze'], 'teile': {}}
    for kn, k in R['kleidung'].items():
        if k.get('wie'):      # gleiche Stücke wie ein anderer Eintrag, nur andere Rollen (Regenjacke = Mantel in Gelb)
            q = R['kleidung'][k['wie']]; rm = k.get('rollen', {})
            k = dict(k, stuecke=[dict(s, rolle=rm.get(s['rolle'], s['rolle']), **({'fern': rm.get(s['fern'], s['fern'])} if 'fern' in s else {})) for s in q['stuecke']])
        eintrag = {'verdeckt': k.get('verdeckt', []), 'f': [], 'q': [], 's': [], 'qb': [], 'b': []}
        for v in ('f', 'q', 's', 'qb', 'b'):
            ums = {n: teil_umriss(p, tab['OFF'][v].get(n, [0, 0]), v) for n, p in pup[v].items()}
            for st in k['stuecke']:
                for tn in st['teil']:
                    if tn not in ums:
                        continue
                    fern = v in ('q', 's', 'qb') and tn.endswith('R')
                    f = dict(st['form'])
                    if f.get('ansicht', {}).get(v, {}).get('aus'):      # Stück fehlt in dieser Ansicht (z. B. Latz von hinten)
                        continue
                    bez = ums.get(f.get('bezug', tn), ums[tn])
                    f['mit_g'] = [ums[m] for m in f.get('mit', []) if m in ums]
                    g = form_bauen(f, bez, ums[tn], v)
                    if g.is_empty:
                        continue
                    ru = st.get('fern', st['rolle']) if fern else st['rolle']
                    # Zeichenreihenfolge: Platz knapp über dem Teil (oder über st['ueber_nah'], wenn nah)
                    slot = st.get('ueber_nah') if (st.get('ueber_nah') and not fern) else tn
                    if slot not in tab['ORD'][v]:
                        slot = tn
                    eintrag[v].append({'n': st['n'], 't': tn, 'j': tab['PJ'][tn], 'o': slot, 'r': ru, 'k': st['form'].get('ansicht', {}).get(v, {}).get('lage', st.get('lage', 0)), 'd': als_pfad(g, tol)})
        ausgabe['teile'][kn] = eintrag
    return ausgabe


# Vorschau: Rollenfarben wie in der Seite
def palette():
    base = {'R': '#e3261c', 'G': '#2e6b22', 'Y': '#e8ad2e', 'B': '#8c5530', 'K': '#1c1716', 'C': '#f2e4c2', 'P': '#d98d96', 'S': '#f3c594', 'Bu': '#3d6597'}
    def mix(a, b, t):
        pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
        return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(pa, pb))
    sc = dict(base)
    for k, c in base.items():
        sc[k + 'd'] = mix(c, '#4a2f52', .32); sc[k + 'l'] = mix(c, '#fff6e0', .3)
    sc['Sd'] = '#dc9670'
    try:      # weitere Rollen (Mantel, Schal, Mütze …) aus puppe-rollen.json
        for k, (hx, _) in json.load(open(os.path.join(HERE, 'puppe-rollen.json')))['rollen'].items(): sc[k] = hx
    except OSError: pass
    return sc


def vorschau(pup, tab, K, ziel, saetze=('latzhose',), mit=True):
    import cairosvg
    sc = palette(); svg = ["<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2500 1200' width='2500' height='1200'><rect width='2500' height='1200' fill='#f2e4c2'/>"]
    cx = dict({'f': 395, 'q': 1267, 's': 2085}, **tab['CX'])
    for vi, v in enumerate(('f', 'q', 's', 'qb', 'b')):
        verd = set(); aktiv = []
        if mit:
            for s in saetze:
                for kn in K['saetze'][s]:
                    verd |= set(K['teile'][kn]['verdeckt']); aktiv += [(kn, e) for e in K['teile'][kn][v]]
        svg.append("<g transform='translate(%d,0) translate(%d,-60)'>" % (250 + vi * 500, -cx[v]))
        reihe = [(tab['ORD'][v].index(n), 0, 'teil', n) for n in tab['ORD'][v] if n in pup[v] and n not in verd]
        for kn, e in aktiv:
            reihe.append((tab['ORD'][v].index(e['o']) + 0.5, e['k'], 'kleid', e))
        reihe.sort(key=lambda t: (t[0], t[1]))
        for _, _, art, x in reihe:
            if art == 'teil':
                p = pup[v][x]; o = tab['OFF'][v].get(x, [0, 0]); sx = o[2] if len(o) > 2 else 1
                svg.append("<g transform='translate(%.1f,%.1f) scale(%.3f,1)'>" % (p[0] + o[0] + p[2] * (1 - sx) / 2, p[1] + o[1], sx) +
                           re.sub(r'\{(\w+)\}', lambda m: sc.get(m.group(1), '#f0f'), p[4]) + '</g>')
            else:
                svg.append("<path fill='%s' d='%s'/>" % (sc[x['r']], x['d']))
        svg.append('</g>')
    svg.append('</svg>')
    cairosvg.svg2png(bytestring=''.join(svg).encode(), write_to=ziel)


def main():
    a = sys.argv[1:]
    H = open(SEITE).read(); pup, tab = lies_seite(H)
    R = json.load(open(REGELN))
    K = rechnen(R, pup, tab)
    blk = A + '\nconst KLEID = ' + json.dumps(K, ensure_ascii=False, separators=(',', ':')) + ';\n' + B
    if '--bild' in a:
        z = a[a.index('--bild') + 1]
        satz = a[a.index('--satz') + 1] if '--satz' in a else 'latzhose'
        vorschau(pup, tab, K, z, saetze=(satz,))
        vorschau(pup, tab, K, z.replace('.png', '-ohne.png'), mit=False)
    if '--trocken' in a:
        print(len(blk), 'Bytes'); return
    if A in H:
        i = H.index(A); j = H.index(B) + len(B)
        H = H[:i] + blk + H[j:]
        open(SEITE, 'w').write(H)
        print('KLEID ersetzt,', len(blk), 'Bytes')
    else:
        print('Marken fehlen in der Seite'); sys.exit(1)


if __name__ == '__main__':
    main()
