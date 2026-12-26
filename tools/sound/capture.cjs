// node tools/sound/capture.cjs outdir name ...   records what the sound hears from the running app: one scene object per step, written as JSON.
// The scenes are in scenes.cjs. The app runs in headless Chromium, stepped by hand (window.__run), so a recording does not depend on the machine's speed.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..', '..'), SC = require('./scenes.cjs');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const [, , out, ...names] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); fs.mkdirSync(out, { recursive: true });
  await Promise.all(names.map(async name => {
    const sc = SC[name]; if (!sc) { console.log('no scene', name); return; } const p = await b.newPage({ viewport: { width: 480, height: 300 } }); p.on('pageerror', e => console.log(name, 'ERR', String(e.message).slice(0, 300), String(e.stack).slice(0, 500))); await p.route(/fonts\.g/, r => r.abort());
    await p.goto(`http://localhost:${srv.address().port}/?fixed&detail=light#boat-${sc.boat || 'ixc40'}`); await p.waitForFunction(() => window.__app?.cur?.isBoat && window.__sea?.()?.ocean, null, { timeout: 120000 });
    const t0 = Date.now(), res = await p.evaluate(async ({ sc }) => {
      const { sceneOf, freeze } = await import('/src/sound/adapter.js'); const app = window.__app, o = app.cur, cam = window.__cam, sea = window.__sea(), orbit = window.__orbit; app.paused = true; app.lost = true; /* the page's own frames stand still and draw nothing; only __run moves time */
      const ctl = (id, v) => { const c = o.controls.find(c => c.id === 'b-' + id); if (!c) throw new Error('no control ' + id); c.on(v); c.set?.(v, true); }, st = o.state;
      const place = (t) => { const k = new Function('t', 'st', 'o', 'sea', 'return (' + sc.cam + ')')(t, st, o, sea); cam.position.set(k[0], k[1], k[2]); orbit.target.set(k[3], k[4], k[5]); cam.lookAt(k[3], k[4], k[5]); cam.updateMatrixWorld(); };
      new Function('ctl', 'st', 'o', 'sea', sc.setup || '')(ctl, st, o, sea); place(0); const dt = 1 / (sc.fps || 30);
      for (let i = 0; i < (sc.pre || 0) / .05; i++) { window.__run(1, .05); if (i % 40 === 0) await new Promise(r => setTimeout(r)); }
      const frames = [], ev = (sc.events || []).map(e => ({ ...e })); let live;
      for (let i = 0, n = Math.round(sc.dur / dt); i < n; i++) { const t = i * dt; for (const e of ev) if (!e.done && t >= e.t) { e.done = true; new Function('ctl', 'st', 'o', 'sea', e.do)(ctl, st, o, sea); } place(t); window.__run(1, dt); place(t); live = sceneOf(o, sea, cam, live); frames.push(freeze(live)); if (i % 30 === 0) await new Promise(r => setTimeout(r)); }
      return { dt, frames };
    }, { sc });
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ name, note: sc.note, ...res })); console.log(name, res.frames.length, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's');
    await p.close();
  }));
  await b.close(); srv.close(); });
