// The bench page for the humpback: lists what the page needs and writes its index.html. node work/humpback/tools/page.mjs OUTDIR
import fs from 'fs'; import path from 'path';
const out = process.argv[2], seen = new Set(), q = ['src/bench/main.js', 'src/bench/bench.css', 'assets/skins/humpback.webp'];
while (q.length) { const f = q.pop(); if (seen.has(f) || !fs.existsSync(f)) continue; seen.add(f); if (f.endsWith('.js')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) q.push(path.normalize(path.join(path.dirname(f), m[1]))); }
fs.rmSync(out, { recursive: true, force: true }); for (const f of seen) { fs.mkdirSync(path.join(out, path.dirname(f)), { recursive: true }); fs.copyFileSync(f, path.join(out, f)); }
let h = fs.readFileSync('bench.html', 'utf8').replace('<title>Animal bench</title>', '<title>Humpback bench</title><meta name="claude:search" content="A test bench for a simulated humpback whale: watch it leap, breathe and dive in 3D, slow it down, turn round it and read its speed, bend and forces as graphs. A dark page with a 3D view on top and graphs below. Also called whale simulator or animal movement viewer.">');
h = h.replace('<script type="module"', '<script>if (!location.hash) try { history.replaceState(null, "", "#humpback,leap,14,rig"); } catch { location.hash = "humpback,leap,14,rig"; }</script>\n<script type="module"'); fs.writeFileSync(path.join(out, 'index.html'), h); seen.add('index.html');
console.log(JSON.stringify([...seen].sort().map(f => ({ as: f, path: path.resolve(out, f) }))));
