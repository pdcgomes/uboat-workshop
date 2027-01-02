import { Swim } from '../src/life/rig/drive.js';
const S = new Swim('greatWhite', { seed: 3, at: [0, -12, 0] }); S.wish.depth = 12; let out = '';
for (let i = 0; i < 75 * 60; i++) { const t = i / 60, on = t % 15 > 10; S.wish.urge = on ? 1 : 0; S.wish.speed = on ? 6 : 0; S.step(1 / 60); if (i % 150 === 149) out += `t ${(t + 1 / 60).toFixed(1)} ${on ? 'BURST' : '     '} v ${S.v.toFixed(2)} y ${S.com[1].toFixed(1)} pitch ${(S.pf * 57.3).toFixed(0)} roll ${(S.rf * 57.3).toFixed(0)} glide ${S.glide} hz ${S.hz.toFixed(2)} R ${S.R.toFixed(2)} arch ${S.arch.toFixed(2)} fin ${(S.dc * 57.3).toFixed(1)} tired ${S.tired.toFixed(2)}\n`; }
console.log(out);
