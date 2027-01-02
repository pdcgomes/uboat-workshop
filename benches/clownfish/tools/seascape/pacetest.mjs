// Does pace.js settle well on many kinds of device? node tools/seascape/pacetest.mjs
import { Pace } from '../../src/seascape/pace.js';
const vs = (t, f) => Math.ceil(t / f - 1e-6) * f; let bad = 0; const say = (n, ok, t) => { console.log(ok ? 'ok ' : 'NOT', n, t); if (!ok) bad++; };
/* base + per million points, screen 390 x 760, a frame grid */
const run = (n, { base, per, grid = 16.67, sec = 90, noise = .06, change = null }, want) => { const p = new Pace({ high: 2 }); let T = 0, moves = 0, slow = 0, late = 0, tail = 0, s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; while (T < sec * 1000) { const k = change && T > 40000 ? change : 1, w = (base * p.part + per * k * .2964 * p.dpr * p.dpr) * (1 + noise * (R() - .5)), t = grid ? vs(w, grid) : w; T += t; const c = p.feed(t); if (T > sec * 700) { tail += t; late++; if (c) moves++; if (t > p.aim * 1.06) slow++; } } const m = tail / late; say(n, want(p, m, moves), `sharpness ${p.dpr.toFixed(2)}, shapes ${p.part}, ${(1000 / m).toFixed(0)} pictures/s, ${moves} changes in the last ${(sec * .3).toFixed(0)} s, ${(100 * slow / late).toFixed(0)} % too slow`); };
run('strong phone', { base: 3, per: 5 }, (p, m) => p.dpr > 1.95 && m < 17);
run('middling phone', { base: 5, per: 25 }, (p, m, n) => p.dpr > 1 && m < 21 && n < 4);
run('weak phone', { base: 6, per: 60 }, (p, m, n) => m < 34.5 && n < 6);
run('very weak phone', { base: 10, per: 200 }, (p, m) => p.dpr < .85);
run('battery saver, 30 a second', { base: 3, per: 5, grid: 33.33 }, (p, m) => p.dpr > 1.2 && p.part === 1);
run('held up by its shapes', { base: 22, per: 3 }, (p, m) => p.part < .7 && p.dpr > 1.2 && m < 34);
run('120 a second screen', { base: 3, per: 20, grid: 8.33 }, (p, m) => p.dpr > 1.2 && m < 21);
run('gets hot after 40 s', { base: 4, per: 15, change: 2.2 }, (p, m, n) => m < 21 && n < 6);
{ const p = new Pace({ high: 2 }); let T = 0; while (T < 12000 && p.dpr > .81) { const t = 40 + 380 * p.dpr * p.dpr / 4 * 2; T += t; p.feed(t); } say('5 pictures a second at first', p.dpr < .85, `after ${(T / 1000).toFixed(1)} s at sharpness ${p.dpr.toFixed(2)}`); }
run('no grid', { base: 4, per: 20, grid: 0 }, (p, m) => m < 22);
process.exitCode = bad ? 1 : 0; console.log(bad ? 'NOT MET' : 'met');
