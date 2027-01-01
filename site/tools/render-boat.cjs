// Renders the workshop to pictures. node tools/render-boat.cjs <repo root> <out folder> <jobs.json>
// A job: n name, js set the scene, pre seconds to run first, js2 place the camera, frames, step seconds per frame, sub steps per frame.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , root, out, file] = process.argv, jobs = JSON.parse(fs.readFileSync(file)); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let p; for (const j of jobs) { const t0 = Date.now(); try {
    if (p && j.keep !== false) { await p.evaluate(() => { window.__held = false; window.__app.paused = false; window.__tick(); }); } else {
    p = await b.newPage({ viewport: { width: j.w || 1920, height: j.h || 1080 } }); p.setDefaultTimeout(600000);
    p.on('pageerror', e => console.log(j.n, 'ERR', String(e.stack).slice(0, 300)));
    await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); window.__held = false; let q = []; window.requestAnimationFrame = f => { if (window.__held) { q.push(f); return 0; } return raf(t => { if (window.__held) q.push(f); else f(t); }); }; window.__tick = () => { const k = q; q = []; for (const f of k) f(performance.now()); return k.length; }; });
    await p.goto(`http://localhost:${srv.address().port}/?fixed&detail=${j.detail || 'high'}#${j.hash || 'boat-ixc40'}`);
    await p.waitForFunction(() => window.__app?.cur && (!window.__app.cur.isBoat || window.__sea?.()?.ready), null, { timeout: 300000 });
    await p.evaluate(() => { document.documentElement.classList.add('bare'); document.body.classList.add('bare'); document.querySelectorAll('#hint,#bare').forEach(e => e.style.display = 'none'); dispatchEvent(new Event('resize')); window.__app.names = false; });
    }
    if (j.js) { await p.evaluate(j.js); await p.evaluate(() => window.__flyNow()); }
    await p.waitForTimeout(3000); await p.waitForFunction(() => document.getElementById('load').hidden, null, { timeout: 300000 });
    await p.evaluate(() => { window.__held = true; window.__app.paused = true; window.__flyNow(); }); await p.waitForTimeout(500);
    if (j.pre) { for (let i = 0; i < j.pre; i += 2) await p.evaluate(n => window.__run(Math.round(n / .05), .05), 2); }
    if (j.js2) await p.evaluate(j.js2);
    for (let k = 0; k < (j.settle ?? 7); k++) { await p.evaluate(() => { window.__tick(); const g = document.getElementById('gl').getContext('webgl2'); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); }); }
    for (let i = 0; i < (j.frames || 1); i++) {
      const a0=Date.now(); if (i) await p.evaluate(([s, k]) => window.__run(k, s / k), [j.step || 1 / 24, j.sub || 1]);
      if (j.each) await p.evaluate(`(${j.each})(${i},${j.frames || 1})`);
      const a1=Date.now(); await p.evaluate(() => { window.__tick(); }); const a2=Date.now();
      const nm = j.frames > 1 ? `${j.n}-${String(i).padStart(4, '0')}` : j.n;
      await p.screenshot({ path: `${out}/${nm}.${j.frames > 1 ? 'jpg' : 'png'}`, ...(j.frames > 1 ? { type: 'jpeg', quality: 95 } : {}), timeout: 300000 }); if(i<3)console.log(j.n,"step",a1-a0,"tick",a2-a1,"shot",Date.now()-a2,"since start",Date.now()-t0);
    }
    console.log(j.n, 'ok', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  } catch (e) { console.log(j.n, 'FAIL', e.message.slice(0, 300)); } }
  await b.close(); srv.close();
});
