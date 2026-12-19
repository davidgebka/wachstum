#!/usr/bin/env python3
# Erzeugt eine Live-Seite zum Ausprobieren der Stil-Mockups auf dem Handy (nicht committen).
# Aufruf: python3 tests/stil/c1-live.py [Zielpfad]
import sys, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/644173101130/scratchpad/c1-live.html')
html = (root / 'prototype' / 'artifact.html').read_text(encoding='utf-8')
stile = (pathlib.Path(__file__).parent / 'stile.js').read_text(encoding='utf-8')
panel = r'''
<div id="stilPanel" style="position:fixed;left:6px;bottom:6px;z-index:99999;background:rgba(255,255,255,.92);border-radius:10px;padding:6px;font:600 12px system-ui;display:flex;flex-wrap:wrap;gap:4px;max-width:260px;box-shadow:0 2px 8px rgba(0,0,0,.3)">
 <span id="stilFps" style="width:100%">FPS –</span>
 <button data-s="heute">heute</button><button data-s="A">A</button><button data-s="B">B</button><button data-s="C">C</button>
 <button data-t="mittag">Mittag</button><button data-t="abend">Abend</button><button id="stilSz">Testszene</button>
</div>
<script>
(() => {
  let s = 'heute', t = 'mittag', busy = false;
  const go = async () => { if (busy || !window.__stil || !window.__stil.S.ready) return; busy = true; try { await window.__stil.apply(s, t); } finally { busy = false; } };
  document.querySelectorAll('#stilPanel [data-s]').forEach((b) => b.onclick = () => { s = b.dataset.s; go(); });
  document.querySelectorAll('#stilPanel [data-t]').forEach((b) => b.onclick = () => { t = b.dataset.t; go(); });
  document.querySelector('#stilSz').onclick = async () => { window.__stil.frozen = false; await window.__stil.szene(); go(); };
  let n = 0, t0 = performance.now();
  const f = (now) => { n++; if (now - t0 >= 2000) { document.querySelector('#stilFps').textContent = 'FPS ' + (n * 1000 / (now - t0)).toFixed(1); n = 0; t0 = now; } requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();
</script>'''
inj = '<script>\n' + stile + '\n</script>' + panel
i = html.rfind('</body>')
html = html[:i] + inj + html[i:] if i >= 0 else html + inj
out.write_text(html, encoding='utf-8')
print('geschrieben:', out, len(html) // 1024, 'KB')
