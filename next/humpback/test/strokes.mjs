// strokes of the last 4 s before half out, counted below a roll of 30, 50 and any angle
import { look } from './goal.mjs'; import * as fs from 'fs'; import path from 'path';
let t = fs.readFileSync(new URL('../src/life/rig/measure.js', import.meta.url), 'utf8'); const o = []; for (const lim of [30, 50, 999]) { const f = new URL(`../src/life/rig/_m${lim}.js`, import.meta.url); fs.writeFileSync(f, t.replace('rl * deg < 30', 'rl * deg < ' + lim)); o.push(await import(f)); fs.unlinkSync(f); }
for (const s of [5, 14, 23, 31, 41, 42, 43, 44]) { const q = look(s, { keep: 1 }); console.log(s, 'roll half', q.rollH.toFixed(0), 'strokes <30, <50, any:', o.map(m => m.rigMarks(q.R.frames, q.R.rig, 1 / 60, 'leap').find(x => x.key === 'seen').value).join(' / ')); }
