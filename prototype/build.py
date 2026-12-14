# Baut die Seite aus src/shell.html und den Modulen in src/js (alphabetisch, ein gemeinsamer Gültigkeitsbereich).
# index.html: für GitHub Pages, mit three.js aus lib/, als App installierbar und offline nutzbar (sw.js).
# artifact.html: dieselbe Seite mit three.js vom CDN und ohne Service Worker, für die Claude-Ansicht.
import glob, hashlib, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
shell = open('src/shell.html', encoding='utf-8').read()
js = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob('src/js/*.js')))
# Version, Neuerungen und Plan für den Info-Knopf (src/info.json), als Konstante INFO vor allen Modulen
info = json.load(open('src/info.json', encoding='utf-8')); info.pop('_hinweis', None)
js = 'const INFO = ' + json.dumps(info, ensure_ascii=False) + ';\n' + js
page = shell.replace('/*JS*/\n', js)
pwa = ('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#3f8a52">\n'
       '<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n')
sw = ("<script>if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) "
      "window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));</script>\n")
idx = page.replace('@@THREE@@', 'lib/three.min.js').replace('<!--PWA-->\n', pwa).replace('<!--SW-->\n', sw)
art = page.replace('@@THREE@@', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').replace('<!--PWA-->\n', '').replace('<!--SW-->\n', '')
open('index.html', 'w', encoding='utf-8').write(idx)
open('artifact.html', 'w', encoding='utf-8').write(art)
ver = info['version'] + '-' + hashlib.sha256(idx.encode('utf-8')).hexdigest()[:10]
open('sw.js', 'w', encoding='utf-8').write(open('src/sw.js', encoding='utf-8').read().replace('@@VER@@', ver))
