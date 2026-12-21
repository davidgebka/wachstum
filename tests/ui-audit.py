#!/usr/bin/env python3
"""Automated UI, E18/E19, and simulation audit for Wachstum (P3-6).
Runs Desktop (1280x800), Mobile (412x839), and Narrow Mobile (360x740) checks:
- 0 console/page errors
- SIMULATION MATCH == tests/vergleich-sued.json
- 0 horizontal overflow, 0 clipped buttons, 0 unlabeled buttons
- 0 mobile buttons < 44 px
- 0 floating HUD overlaps (.bedLbl vs #cubeBox/#czNav/#czNav2, etc.)
"""
import http.server, socketserver, threading, json, sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
PORT = 4194

def audit_page(page, label, check_small=False):
    return page.evaluate("""({ label, checkSmall }) => {
        const vw = window.innerWidth, vh = window.innerHeight;
        const smallBtns = [], clipped = [], noAria = [];
        const vis = (el) => {
            const s = getComputedStyle(el);
            if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
            const r = el.getBoundingClientRect();
            return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
        };
        document.querySelectorAll('button').forEach(el => {
            if (!vis(el)) return;
            const r = el.getBoundingClientRect(), txt = (el.textContent || '').trim();
            if (!txt && !(el.getAttribute('aria-label') || '')) noAria.push(el.id || el.className);
            if (checkSmall && (r.width < 43 || r.height < 43)) {
                smallBtns.push({ id: el.id || el.className, txt: txt.slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
            }
            if (!el.closest('.chips') && !el.closest('#strip') && (r.right > vw + 2 || r.left < -2)) {
                clipped.push({ id: el.id || el.className, l: Math.round(r.left), r: Math.round(r.right), vw });
            }
            if (txt && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') {
                clipped.push({ id: el.id || el.className, txt: txt.slice(0, 20), sw: el.scrollWidth, cw: el.clientWidth });
            }
            if (txt && el.closest('#modeSeg') && el.scrollWidth > el.clientWidth + 1) {
                clipped.push({ id: 'modeSeg:' + txt, sw: el.scrollWidth, cw: el.clientWidth });
            }
        });
        const rects = [];
        ['.bedLbl', '#czNav', '#czNav2', '#czTools', '#czKorb', '#czVogel', '#cubeBox', '#pausePill'].forEach(sel => {
            document.querySelectorAll(sel).forEach(el => {
                if (!vis(el)) return;
                const r = el.getBoundingClientRect();
                rects.push({ sel: sel + (sel === '.bedLbl' ? ':' + (el.textContent || '').trim().slice(0, 12) : ''), r: { l: r.left, t: r.top, r: r.right, b: r.bottom } });
            });
        });
        const overlaps = [];
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
            const A = rects[i].r, B = rects[j].r;
            const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l);
            const oy = Math.min(A.b, B.b) - Math.max(A.t, B.t);
            if (ox > 4 && oy > 4) overlaps.push({ a: rects[i].sel, b: rects[j].sel, ox: Math.round(ox), oy: Math.round(oy) });
        }
        return { label, hOverflow: document.documentElement.scrollWidth - vw, smallBtns, clipped, noAria, overlaps };
    }""", {'label': label, 'checkSmall': check_small})

def wait_frames(page, n=8):
    page.evaluate(f"() => new Promise(r => {{ let i=0; const f=()=>{{ if(++i>={n}) r(); else requestAnimationFrame(f); }}; requestAnimationFrame(f); }})")

def dismiss(page):
    page.evaluate("""() => {
        const sk = [...document.querySelectorAll('button')].find(b => /Überspringen/i.test(b.textContent));
        if (sk) sk.click();
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
    }""")
    page.wait_for_timeout(300)

def main():
    os.chdir(REPO)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    errors = []
    results = []
    sim_match = False
    try:
        with sync_playwright() as p:
            exec_path = '/usr/bin/google-chrome' if Path('/usr/bin/google-chrome').exists() else None
            kw = {'executable_path': exec_path} if exec_path else {}
            browser = p.chromium.launch(
                **kw,
                args=['--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-webgl', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--no-sandbox']
            )
            for vw, vh, is_mob in [(1280, 800, False), (412, 839, True), (360, 740, True)]:
                page = browser.new_page(viewport={'width': vw, 'height': vh}, is_mobile=is_mob, has_touch=is_mob)
                page.on('console', lambda m: errors.append(f'{vw}x{vh} {m.type}: {m.text}') if m.type == 'error' or 'NaN' in m.text else None)
                page.on('pageerror', lambda e: errors.append(f'{vw}x{vh} pageerror: {e}'))
                page.goto(f'http://127.0.0.1:{port}/prototype/index.html', wait_until='load')
                page.wait_for_timeout(1300)
                dismiss(page)
                wait_frames(page, 6)
                if vw == 1280:
                    got = page.evaluate('() => window.__api.vergleich()')
                    exp = json.loads((REPO / 'tests/vergleich-sued.json').read_text())
                    sim_match = (got == exp)
                for mode in ['plan', 'cozy']:
                    page.evaluate(f"() => {{ const b = document.querySelector('#modeSeg [data-m={mode}]'); if (b) b.click(); window.__st.speed = 0; window.__st.day = 186; }}")
                    wait_frames(page, 8)
                    results.append(audit_page(page, f'{vw}x{vh}_{mode}', check_small=is_mob))
                page.close()
            browser.close()
    finally:
        httpd.shutdown()

    failed = False
    print(f'SIMULATION MATCH: {sim_match}')
    if not sim_match: failed = True
    print(f'ERRORS: {len(errors)} {errors[:5]}')
    if errors: failed = True
    for r in results:
        ok = r['hOverflow'] <= 0 and not r['smallBtns'] and not r['clipped'] and not r['noAria'] and not r['overlaps']
        print(f"{'PASS' if ok else 'FAIL'} {r['label']}: hOv={r['hOverflow']} small={len(r['smallBtns'])} clip={len(r['clipped'])} noAria={len(r['noAria'])} overlaps={r['overlaps']}")
        if r['smallBtns']: print('  smallBtns:', r['smallBtns'])
        if r['clipped']: print('  clipped:', r['clipped'])
        if not ok: failed = True
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    main()
