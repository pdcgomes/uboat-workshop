// Renders any page, such as the reef or a bench. node tools/render-page.cjs <site/public> <out folder> <jobs.json>
// A job: n name, url, ready test, js to run first, wait and gap in milliseconds, hide the controls, frames.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , root, out, file] = process.argv, jobs = JSON.parse(fs.readFileSync(file)); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const j of jobs) { const t0 = Date.now(); try { const p = await b.newPage({ viewport: { width: j.w || 1920, height: j.h || 1080 } }); p.setDefaultTimeout(900000);
    p.on('pageerror', e => console.log(j.n, 'ERR', String(e.stack).slice(0, 300)));
    p.on('response', r => r.status() >= 400 && !/favicon/.test(r.url()) && console.log(j.n, r.status(), r.url().replace(/.*?:\d+/, '')));
    await p.goto(`http://localhost:${srv.address().port}/${j.url}`); if (j.ready) await p.waitForFunction(j.ready, null, { timeout: j.most || 600000, polling: 1000 }).catch(() => console.log(j.n, 'not ready in time')); console.log(j.n, 'ready', Date.now() - t0);
    if (j.hide) await p.addStyleTag({ content: 'body>:not(canvas):not(:has(canvas)){display:none!important}' });
    if (j.js) console.log(j.n, JSON.stringify(await p.evaluate(j.js)) ?? ''); await p.waitForTimeout(j.wait || 3000);
    for (let i = 0; i < (j.frames || 1); i++) { if (j.each) await p.evaluate(`(${j.each})(${i})`); await p.waitForTimeout(j.gap || 50); await p.screenshot({ path: `${out}/${j.n}${j.frames > 1 ? '-' + i : ''}.png`, timeout: 900000 }); }
    await p.close(); console.log(j.n, 'ok', ((Date.now() - t0) / 1000).toFixed(0) + 's'); } catch (e) { console.log(j.n, 'FAIL', e.message.slice(0, 400)); } }
  await b.close(); srv.close(); });
