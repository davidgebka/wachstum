#!/usr/bin/env python3
# Stand 23.12.2026: Das Spiel liest 00j-puppe-daten.js nicht mehr (die Figur kommt aus 00m2, 00n1, 00n2). Nur noch als Vorlage für neue Umwandler; schreibt eine Datei, die nicht ins Spiel gehört. Braucht shapely.
# Puppendaten für das Spiel (C3-3): liest die Gärtnerin aus dem Mockup (docs/stil/c1-varianten/varianten.html: const PUP, Tabellen OFF/ORD/PIV/JP/PJ/FACE,
# Rückblatt RUECK, Block KLEID) und schreibt prototype/src/js/00j-puppe-daten.js. Das Mockup bleibt der Ort zum Bearbeiten; danach ein Befehl:
#   python3 tools/figuren/puppe-export.py            # Datei schreiben
#   python3 tools/figuren/puppe-export.py --pruefen  # nur prüfen, ob die Datei noch zum Mockup passt (Ende 1 bei Abweichung)
# Farbrollen und ihre Verweise auf die Palette stehen in tools/figuren/puppe-rollen.json.
import re, json, sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kleidung

HERE = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HERE, '../../prototype/src/js/00j-puppe-daten.js')
ROLLEN = os.path.join(HERE, 'puppe-rollen.json')
EXTRA = ['Ho', 'Hod', 'Hol', 'Me', 'Med', 'Wa', 'Cl', 'Y', 'Yd', 'R', 'Rd', 'K', 'C', 'G', 'Gd', 'Gl', 'S', 'Sd']   # Rollen, die nur die Requisiten im Code brauchen


def bauen():
    H = open(kleidung.SEITE).read()
    pup, tab = kleidung.lies_seite(H)
    i = H.index('const KLEID = ') + 14
    K = json.loads(H[i:H.index('\n', i)].rstrip(';'))
    rol = json.load(open(ROLLEN))['rollen']
    benutzt = set(EXTRA)
    for v in pup.values():
        for p in v.values():
            benutzt |= set(re.findall(r"fill='\{(\w+)\}'", p[4]))
    for k in K['teile'].values():
        for v in ('f', 'q', 's', 'qb', 'b'):
            benutzt |= {e['r'] for e in k[v]}
    fehlt = sorted(benutzt - set(rol))
    if fehlt:
        raise SystemExit('Rollen fehlen in puppe-rollen.json: ' + ', '.join(fehlt))
    D = {'FIG': 851, 'GROUND': 1181, 'CX': dict({'f': 395, 'q': 1267, 's': 2085}, **tab['CX']), 'PUP': pup,
         'OFF': tab['OFF'], 'ORD': tab['ORD'], 'PIV': tab['PIV'], 'JP': tab['JP'], 'PJ': tab['PJ'], 'FACE': tab['FACE'], 'KLEID': K['teile']}
    kopf = ('// ---------- Puppendaten der Gärtnerin (C3-3) ----------\n'
            '// ERZEUGT von tools/figuren/puppe-export.py aus docs/stil/c1-varianten/varianten.html (PUP, OFF, ORD, PIV, JP, PJ, FACE, RUECK, KLEID). Nicht von Hand ändern:\n'
            '// im Mockup bearbeiten, dann `python3 tools/figuren/puppe-export.py`. Koordinaten: Teileblatt (Pixel), Figurenhöhe FIG = 851, Boden GROUND = 1181.\n'
            '// Farbrollen der Puppe (Gruppe `puppe`): in klassisch nur Rückfall (die Puppe gibt es dort nicht), in papier Verweise auf die Palette (tools/figuren/puppe-rollen.json).\n')
    out = kopf + 'const PUPPE_D = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'
    out += 'Object.assign(STYLE.stile.klassisch, { puppe: ' + json.dumps({k: rol[k][0] for k in sorted(benutzt)}, separators=(',', ':')) + ' });\n'
    out += 'STYLE.stile.papier.puppe = ' + json.dumps({k: rol[k][1] for k in sorted(benutzt)}, separators=(',', ':')) + ';\n'
    return out


if __name__ == '__main__':
    neu = bauen()
    if '--pruefen' in sys.argv:
        alt = open(ZIEL).read() if os.path.exists(ZIEL) else ''
        print('Datei passt zum Mockup' if alt == neu else 'ABWEICHUNG: bitte puppe-export.py ausführen')
        sys.exit(0 if alt == neu else 1)
    open(ZIEL, 'w').write(neu)
    print('geschrieben:', len(neu), 'Bytes')
