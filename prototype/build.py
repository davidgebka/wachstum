# Baut index.html aus src/shell.html und den Modulen in src/js (alphabetisch, ein gemeinsamer Gültigkeitsbereich).
import glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
shell = open('src/shell.html', encoding='utf-8').read()
js = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob('src/js/*.js')))
out = shell.replace('/*JS*/\n', js).replace('@@THREE@@', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
open('index.html', 'w', encoding='utf-8').write(out)
