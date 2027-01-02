// Grows the shapes of a mix once and packs them into one file, so that a page has them at once. node tools/seascape/kindbake.mjs patch_reef_mix
// Do this again after any change to the growth cards or the growth code.
import { readFileSync, writeFileSync } from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { growKind, packKinds, markOf } from '../../src/seascape/kinds.js';
const at = n => new URL(`../../src/seascape/cards/${n}`, import.meta.url), read = n => JSON.parse(readFileSync(at(n + '.json')));
if (isMainThread) {
  const id = process.argv[2] || 'patch_reef_mix', mix = read(id), cards = Object.fromEntries(mix.kinds.map(k => [k.card, read(k.card)])), jobs = mix.kinds.flatMap((k, a) => k.grow.map((_, i) => [a, i])), t = performance.now(), out = [], K = 3;
  await Promise.all(Array.from({ length: K }, (_, w) => new Promise((ok, no) => { const W = new Worker(new URL(import.meta.url), { workerData: { id, jobs: jobs.filter((_, i) => i % K === w) } }); W.on('message', m => { out[jobs.findIndex(j => j[0] === m.a && j[1] === m.i)] = m.k; }); W.on('error', no); W.on('exit', c => c ? no(new Error('stopped')) : ok()); })));
  const z = await packKinds(out, { mix: id, mark: markOf(mix, cards) }); writeFileSync(at(id + '_kinds.bin'), z);
  for (const k of out) console.log(k.kind, k.at, 'age', k.age, 'wide', k.wide, 'high', k.high, 'under', k.under, 'foot', (k.foot.reduce((a, b) => a + b, 0) / 24).toFixed(3), 'triangles', k.levels.map(l => l.idx.length / 3).join(' ')); console.log(`${out.length} shapes, ${(z.length / 1000).toFixed(0)} kB, ${((performance.now() - t) / 1000).toFixed(1)} s`);
} else { const mix = read(workerData.id); for (const [a, i] of workerData.jobs) { const k = mix.kinds[a]; parentPort.postMessage({ a, i, k: await growKind(k, i, read(k.card)) }); } }
