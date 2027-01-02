// Watches the rule "One copy of everything" (CLAUDE.md): no file of code or cards stands in the repository twice. node test/copies.mjs
// A copy is a file with the same content as another, or one whose path ends like a real one (x/src/a.js beside src/a.js). A copy under a new name with new content is not seen: that is for whoever reads the change.
// OLD and STAGED hold what was there on 2 January 2027; they may only get shorter. What becomes of each: docs/copies.md.
import fs from 'fs'; import { createHash } from 'crypto'; import { execFileSync } from 'child_process';
const OLD = JSON.parse(fs.readFileSync(new URL('copies.json', import.meta.url), 'utf8')), STAGED = ['src/bench/rooms/long.js'];
process.chdir(new URL('..', import.meta.url).pathname);
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { maxBuffer: 1e9 }).toString().split('\0').filter(f => f && fs.existsSync(f));
const KIND = /\.(m?js|cjs|ts|tsx|py|sh|c|css|html|json|bin)$/, ROOTS = /^(src|air|bubbles|diver|tools|test|vendor|assets)\//, SIDE = /^(next|benches|work)\/|^diver\/(template|air)\//;
const real = new Set(files.filter(f => ROOTS.test(f) && !SIDE.test(f))), seen = new Map(), copies = {}; let bad = 0;
const say = (f, of) => { const d = f.match(/^(next\/[^/]+|benches\/[^/]+|diver\/(?:template|air))\//)?.[1] || f; (copies[d] ??= []).push([f, of]); };
for (const f of files.filter(f => KIND.test(f) && !f.startsWith('site/')).sort((a, b) => SIDE.test(a) - SIDE.test(b) || (a < b ? -1 : 1))) {
  const t = fs.readFileSync(f), h = createHash('sha1').update(t).digest('hex'); let tail = null;
  for (let i = f.indexOf('/'); i > 0 && !tail; i = f.indexOf('/', i + 1)) { const q = f.slice(i + 1); if (real.has(q) && (!real.has(f) || q.split('/').length > 2)) tail = q; } // modules may each have a src/main.js of their own
  if (tail || (t.length > 200 && seen.has(h))) say(f, tail || seen.get(h)); else seen.set(h, f);
}
for (const d of new Set([...Object.keys(OLD), ...Object.keys(copies)])) { const n = copies[d]?.length || 0, may = OLD[d] || 0; if (n > may) bad++; console.log(`${n > may ? 'FAIL' : n < may ? 'less' : 'ok  '} ${d}: ${n} copies, allowed from before ${may}`); if (n > may) for (const [f, of] of copies[d].slice(0, 12)) console.log(`       ${f} is a copy of ${of}`); }
const dirs = new Set(files.filter(f => /^(next|benches)\//.test(f)).map(f => f.split('/').slice(0, 2).join('/'))), known = ['arms', 'elbows', 'greatwhite', 'honeycomb', 'humpback', 'moray', 'morayskin', 'ray', 'rocks', 'speed', 'terrain', 'tools'].map(d => 'next/' + d).concat('benches/clownfish');
for (const d of dirs) if (!known.includes(d)) { bad++; console.log(`FAIL ${d}: next/ and benches/ take no new folders; work on a branch`); }
for (const f of real) if (/^(src|air\/src|bubbles\/src|diver\/src)\/.*js$/.test(f) && !STAGED.includes(f) && /['"`(](\.\.?\/)+(next|benches)\//.test(fs.readFileSync(f, 'utf8'))) { bad++; console.log(`FAIL ${f} loads from next/ or benches/`); }
if (bad) console.log('\nOne copy of everything: change the real file on a branch. See CLAUDE.md.');
process.exit(bad ? 1 : 0);
