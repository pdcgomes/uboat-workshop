import { stream, rise, size, impact } from '../src/nature.js';
const f = (x, n = 2) => x.toFixed(n).padStart(7);
console.log(' h m   q l/s    v m/s  d mm  air/water  air l/s  depth m  simple m  width m  torn');
for (const q of [.02, .2, 1, 4, 10]) for (const h of [.2, .5, 1, 2, 3]) { const s = stream(h, q / 1000); console.log(f(h, 1), f(q), f(s.v), f(s.d * 1000, 1), f(s.share), f(s.qa * 1000, 3), f(s.deep), f(s.simple), f(s.wide), f(s.torn)); }
console.log('rise', [.1, .3, .6, 1, 2, 4, 8, 20].map(d => d + ' mm ' + rise(d / 1000).toFixed(3)).join(', '));
let s = 1; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, v = Array.from({ length: 20000 }, () => size(R) * 1000).sort((a, b) => a - b); console.log('size by volume, mm: 10/50/90 of 100', v[2000].toFixed(2), v[10000].toFixed(2), v[18000].toFixed(2), 'Sauter', (v.length / v.reduce((a, d) => a + 1 / d, 0)).toFixed(2));
