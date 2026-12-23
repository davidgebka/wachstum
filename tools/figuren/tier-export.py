#!/usr/bin/env python3
# Tierdaten für das Spiel (C3-4): liest aus dem Mockup docs/stil/c1-varianten/varianten.html den Dackel (Block TIER_DACKEL, Variante 25) und die
# Kleintier-Vorlagen (SPEC, Variante 26) und schreibt prototype/src/js/00k-tier-daten.js. Bearbeitet wird im Mockup, danach ein Befehl:
#   python3 tools/figuren/tier-export.py            # Datei schreiben
#   python3 tools/figuren/tier-export.py --pruefen  # nur prüfen, ob die Datei noch zum Mockup passt (Ende 1 bei Abweichung)
# Farbrollen: die Rollen der Mockup-Seite (R G Y B K C P S Bh Bu, dazu d/l-Stufen) werden als Verweise auf die Palette papier geschrieben
# (`@Rolle`, `@Rolle.d`, `@Rolle.l`, Gruppe `tierpapier`); in klassisch stehen die Mockup-Hexwerte (nur Rückfall, die Papier-Tiere gibt es dort nicht).
import re, json, sys, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
SEITE = os.path.join(HERE, '../../docs/stil/c1-varianten/varianten.html')
ZIEL = os.path.join(HERE, '../../prototype/src/js/00k-tier-daten.js')
BASIS = {'R': '#e3261c', 'G': '#2e6b22', 'Y': '#e8ad2e', 'B': '#8c5530', 'K': '#1c1716', 'C': '#f2e4c2', 'P': '#d98d96', 'S': '#f3c594', 'Bh': '#d39761', 'Bu': '#3d6597'}


def mix(a, b, t):
    pa = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; pb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02x' % round(x + (y - x) * t) for x, y in zip(pa, pb))


def rolle(r):
    """Rolle der Mockup-Seite -> (Hex, Verweis in der Palette papier)"""
    if r in BASIS: return BASIS[r], '@' + r
    if r == 'Sd': return '#dc9670', '@Sd'
    if r[:-1] in BASIS and r[-1] in 'dl':
        b = BASIS[r[:-1]]
        return (mix(b, '#4a2f52', 0.32) if r[-1] == 'd' else mix(b, '#fff6e0', 0.3)), '@%s.%s' % (r[:-1], r[-1])
    raise SystemExit('Unbekannte Rolle im Mockup: ' + r)


def bauen():
    H = open(SEITE).read()
    a = H.index('const TIER_DACKEL = ') + len('const TIER_DACKEL = ')
    dackel = H[a:H.index('\n', a)].rstrip(';')
    json.loads(dackel)
    a = H.index('  const SPEC = {\n') + len('  const SPEC = ')
    b = H.index('\n  };\n  // ---- Formen', a) + 4
    spec = '\n'.join(l[2:] if l.startswith('  ') else l for l in H[a:b].split('\n'))
    rollen = set(re.findall(r"\b(?:r|rf|r1|r2|rb|naht|akzent|punkt|r:)\s*:\s*'(\w+)'", spec)) | set(re.findall(r"(?:punkt|akzent): '(\w+)'", spec))
    rollen |= set(json.loads(dackel)['rollen'].keys())
    rollen = {r for r in rollen if r in BASIS or re.fullmatch(r'(R|G|Y|B|K|C|P|S|Bh|Bu)[dl]|Sd', r)}
    kopf = ('// ---------- Tierdaten (C3-4): Dackel-Daumenkino und Kleintier-Vorlagen ----------\n'
            '// ERZEUGT von tools/figuren/tier-export.py aus docs/stil/c1-varianten/varianten.html (TIER_DACKEL, SPEC). Nicht von Hand ändern:\n'
            '// im Mockup bearbeiten, dann `python3 tools/figuren/tier-export.py`. Farben als Rollen der Gruppe `tierpapier` (in papier Verweise auf die Palette).\n')
    out = kopf + 'const TIER_DACKEL = ' + dackel + ';\n'
    out += 'const KLEIN_SPEC = ' + spec + ';\n'
    out += 'Object.assign(STYLE.stile.klassisch, { tierpapier: ' + json.dumps({r: rolle(r)[0] for r in sorted(rollen)}, separators=(',', ':')) + ' });\n'
    out += 'STYLE.stile.papier.tierpapier = ' + json.dumps({r: rolle(r)[1] for r in sorted(rollen)}, separators=(',', ':')) + ';\n'
    return out


if __name__ == '__main__':
    neu = bauen()
    if '--pruefen' in sys.argv:
        alt = open(ZIEL).read() if os.path.exists(ZIEL) else ''
        print('Datei passt zum Mockup' if alt == neu else 'ABWEICHUNG: bitte tier-export.py ausführen')
        sys.exit(0 if alt == neu else 1)
    open(ZIEL, 'w').write(neu)
    print('geschrieben:', len(neu), 'Bytes')
