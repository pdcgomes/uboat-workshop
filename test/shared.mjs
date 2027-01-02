// Watches the rule that physics is shared (CLAUDE.md): no kind of animal by name, and no size in metres as a switch, in the files that everybody uses. OLD holds what is still there from before; it may only get shorter. node test/shared.mjs
import fs from 'fs';
const FILES = ['src/motion.js', 'src/aircloud.js', 'src/life/aired.js', 'src/contact.js', 'src/life/patch.js', 'src/life/splash.js', 'src/life/stir.js', 'src/life/spout.js', 'src/life/wet.js', 'src/life/rig/rig.js', 'src/life/rig/will.js', 'src/life/rig/body.js', 'air/src/air.js', 'air/src/nature.js'];
const OLD = { 'src/life/patch.js': 1, 'src/life/stir.js': 3 };
const NAMES = /['"](humpback|finWhale|spermWhale|pilotWhale|dolphin|commonDolphin|harbourPorpoise|blueShark|whiteShark|greatWhite|tigerShark|hammerhead|tuna|mackerel|remora|ixc40|viic|xxi)['"]/g, SIZE = /\blen\s*[<>]=?\s*[1-9]/g;
const bare = t => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1'); let bad = 0;
for (const f of FILES) { const t = bare(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), hits = [...t.matchAll(NAMES), ...t.matchAll(SIZE)].map(m => m[0]), n = hits.length, may = OLD[f] || 0; if (n > may) bad++; console.log((n > may ? 'FAIL ' : n < may ? 'less ' : 'ok   ') + f + (n ? `: ${n} (${hits.join(', ')}), allowed from before ${may}` : '')); }
process.exit(bad ? 1 : 0);
