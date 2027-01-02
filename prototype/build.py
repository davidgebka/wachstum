# Baut die Seite aus src/shell.html, den Stilen in src/css und den Modulen in src/js (beide alphabetisch; die Module teilen einen Gültigkeitsbereich).
# index.html: für GitHub Pages, mit three.js aus lib/, als App installierbar und offline nutzbar (sw.js).
# artifact.html: dieselbe Seite mit three.js vom CDN und ohne Service Worker, für die Claude-Ansicht.
import base64, glob, hashlib, json, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
css = re.sub(r'/\*.*?\*/\n?|^\n', '', '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob('src/css/*.css'))), flags=re.S | re.M)
shell = open('src/shell.html', encoding='utf-8').read().replace('/*CSS*/\n', css)
js = ''.join(l for f in sorted(glob.glob('src/js/*.js')) for l in open(f, encoding='utf-8') if not l.lstrip().startswith('//'))
# Version, Neuerungen und Plan für den Info-Knopf (src/info.json), als Konstante INFO vor allen Modulen
info = json.load(open('src/info.json', encoding='utf-8')); info.pop('_hinweis', None)
js = 'const INFO = ' + json.dumps(info, ensure_ascii=False) + ';\n' + js
# Farben im CSS und im Ladebild: TOPF.name und MISCH.name stehen für die Werte aus dem Farbtopf
topf = open('src/js/00-farbtopf.js', encoding='utf-8').read()
WERTE = {g + '.' + n: w for g in ('TOPF', 'MISCH') for n, w in re.findall(r"(\w+): '(#[0-9a-f]{6})'", re.search(r'const ' + g + r' = \{(.*?)\};', topf, re.S).group(1))}
farben = lambda s: re.sub(r'\b(?:TOPF|MISCH)\.\w+', lambda m: WERTE[m.group(0)], s) # unbekannter Name: Abbruch
# Zeichen in Knöpfen: ZEICHEN(name) steht für das SVG aus 12e-zeichen.js, ZEICHEN(name klasse) gibt ihm eine Klasse
ZEICHEN = dict(re.findall(r"^  (\w+): '(.*?)'(?:,|$)", re.search(r'const ZEICHEN = \{(.*?)\n\};', open('src/js/12e-zeichen.js', encoding='utf-8').read(), re.S).group(1), re.M))
zeichen = lambda s: re.sub(r'\bZEICHEN\((\w+)(?: ([\w-]+))?\)', lambda m: '<svg' + (' class="' + m.group(2) + '"' if m.group(2) else '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ZEICHEN[m.group(1)] + '</svg>', s)
page = zeichen(farben(shell)).replace('/*JS*/\n', js)
pwa = farben('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="TOPF.papier" media="(prefers-color-scheme:light)">\n<meta name="theme-color" content="TOPF.tinte" media="(prefers-color-scheme:dark)">\n'
       '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n')
sw = ("<script>if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) "
      "window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));</script>\n")
# Schrift Manrope (OFL, lib/manrope-LICENSE.txt) liegt bei, damit nichts von Google geladen wird; in artifact.html steckt sie direkt in der Seite
SATZ = {'latin-ext': 'U+100-130, U+132-151, U+154-2C5, U+2C7-2D9, U+2DB, U+2DD-2FF, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF',
        'latin': 'U+0-FF, U+131, U+152-153, U+2C6, U+2DA, U+2DC, U+2013-201E, U+2022, U+2026, U+2039-203A, U+2044, U+20AC, U+2122, U+2190-2193, U+2212, U+2215'}
def schrift(quelle):
    return '<style>\n' + ''.join("@font-face{font-family:Manrope;font-style:normal;font-weight:200 800;font-display:swap;src:url(%s) format('woff2');unicode-range:%s}\n" % (quelle(k), u) for k, u in SATZ.items()) + '</style>\n'
datei = lambda k: 'lib/manrope-' + k + '.woff2'
eigen = '<link rel="preload" href="lib/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>\n' + schrift(datei)
fest = schrift(lambda k: 'data:font/woff2;base64,' + base64.b64encode(open(datei(k), 'rb').read()).decode())
idx = page.replace('<!--SCHRIFT-->\n', eigen).replace('@@THREE@@', 'lib/three.min.js').replace('@@VER@@', 'v' + info['version']).replace('<!--PWA-->\n', pwa).replace('<!--SW-->\n', sw)
art = page.replace('<!--SCHRIFT-->\n', fest).replace("linkA('lib/", "linkA('https://davidgebka.github.io/wachstum/prototype/lib/").replace('@@THREE@@', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').replace('@@VER@@', 'v' + info['version']).replace('<!--PWA-->\n', '').replace('<!--SW-->\n', '')
open('index.html', 'w', encoding='utf-8').write(idx)
open('artifact.html', 'w', encoding='utf-8').write(art)
ver = info['version'] + '-' + hashlib.sha256(idx.encode('utf-8')).hexdigest()[:10]
open('sw.js', 'w', encoding='utf-8').write(open('src/sw.js', encoding='utf-8').read().replace('@@VER@@', ver))
