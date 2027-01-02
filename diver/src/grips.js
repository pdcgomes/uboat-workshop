// How the left hand holds the things it uses, worked out once in the hand's own frame (x along the fingers, z to the thumb's side, the palm at -y): where the thing lies in the hand and how every finger is bent round it.
// p: the thing's middle in the hand, metres. e: its attitude as turns about x, y, z in that order, degrees. hold: every joint as it is seen (thumb first; knuckle, middle joint, end joint), how far each finger stands from the middle finger, the thumb's root [out, to the palm].
// Inflator: its body is 88 x 32 x 30 mm, the hose comes in at +x; the thumb's pad lies on the button that lets gas in (16, -24.5, 0 mm), the forefinger's on the one that lets it out (-24, -24.5, 0), three fingers go round the body. Knob: a ball of 23 mm between the thumb's pad and the side of the bent forefinger.
// Found by tools/grip.mjs, which also checks pad to button and that no finger is in the thing.
import * as THREE from '../template/vendor/three.module.min.js';
export const GRIPS = {
  infl: {
    bare: {glove:0,p:[0.0945,-0.0599,0.0077],e:[337.1,300.8,95.8],hold:{ang:[[0,45,6],[52,44,6],[56,49,9],[49,56,29],[75,77,38]],az:[0,14.1,1.8,0.8,-0.2],thumb:[24,49]}},
    mm3: {glove:0.003,p:[0.0949,-0.0599,0.0107],e:[336,303.3,94.8],hold:{ang:[[0,37,10],[53,36,5],[41,65,16],[49,56,31],[75,80,40]],az:[0,15.2,1,-0.6,-1.6],thumb:[27,45]}},
    mm5: {glove:0.005,p:[0.0937,-0.0622,0.0109],e:[332.9,298.6,92.8],hold:{ang:[[0,32,17],[57,28,5],[40,69,9],[49,53,28],[74,80,40]],az:[0,15.2,1,-0.6,-4.6],thumb:[27,46]}},
  },
  /* the console, held like a phone: the palm behind its back, fingers toward its free end, the thumb's pad on one edge, the forefinger's on the other, both faces free */
  con: {
    bare: {glove:0,p:[0.0639,-0.0451,-0.0028],e:[-14.8,-43.6,165.2],hold:{ang:[[0,18,5],[29,28,40],[28,70,34],[45,49,25],[45,50,25]],az:[0,-1.6,-4.8,-6.8,-8],thumb:[61,36]}},
    mm3: {glove:0.003,p:[0.0611,-0.0449,-0.0029],e:[-15.8,-42.8,164.5],hold:{ang:[[0,10,17],[28,27,38],[28,70,34],[45,49,25],[45,50,25]],az:[0,-2.4,-4.8,-6.8,-8],thumb:[62,36]}},
    mm5: {glove:0.005,p:[0.0629,-0.0477,-0.0016],e:[-17.1,-44.5,166.2],hold:{ang:[[0,12,13],[26,25,39],[28,70,30],[45,49,25],[45,50,25]],az:[0,-0.3,-4.8,-6.8,-8],thumb:[65,34]}},
  },
  knob: {
    bare: {glove:0,p:[0.1103,-0.0417,0.0382],e:[255.2,305.9,118.2],hold:{ang:[[0,31,-4],[50,52,23],[35,45,20],[30,35,12],[30,35,12]],az:[0,-3.5,-4.9,-7,-10],thumb:[34,52]}},
    mm3: {glove:0.003,p:[0.1127,-0.0413,0.0399],e:[230,290,97.3],hold:{ang:[[0,32,-9],[43,54,37],[35,45,20],[30,35,12],[30,35,12]],az:[0,-4.4,-5.2,-7,-10],thumb:[35,52]}},
    mm5: {glove:0.005,p:[0.1155,-0.0442,0.0429],e:[260.7,254.3,340.2],hold:{ang:[[0,32,-11],[46,45,39],[35,45,20],[30,35,12],[30,35,12]],az:[0,-4.7,-5.3,-7,-10],thumb:[40,51]}},
  },
};
/** Where the buttons are on the inflator, and how large its body and the knob are (metres, in the thing's own frame). */
export const THINGS = { infl: { half: [.044, .016, .015], inflate: [.016, -.0245, 0], deflate: [-.024, -.0245, 0] }, knob: { r: .0115 }, /* the console: 168 mm long (the hose comes in at +x), 30 thick, 66 wide; its faces look to +y; its edges are at z = +-34 mm */ con: { half: [.078, .015, .033], edge: .034, from: -.072, to: -.012, faces: [[-.036, .0275], [.026, .0245]] } };
const RADS = [.0105, .0085, .0088, .0082, .0072], _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
/** A finger's pad in the world: on the end bone, six tenths along, on the skin of the palm's side. B: the person's bones, s: 'L' or 'R', f: 1 thumb to 5, glove in metres. The bones' world places must be up to date. */
export function pad(B, s, f, glove, out = new THREE.Vector3()) { const o = B['f' + f + '3.' + s]; o.getWorldQuaternion(_q); _a.setFromMatrixPosition(o.matrixWorld); o.localToWorld(_b.set(o.h0.distanceTo(o.t0), 0, 0)); return out.copy(_a).lerp(_b, .6).addScaledVector(_c.set(0, o.way, 0).applyQuaternion(_q), RADS[f - 1] * .92 * .94 + glove); }
/** The side of the bent forefinger that faces the thumb, at its middle bone. */
export function side(B, s, glove, out = new THREE.Vector3()) { const o = B['f22.' + s], e = B['f23.' + s], h = B['hand.' + s]; _a.setFromMatrixPosition(o.matrixWorld); _b.setFromMatrixPosition(e.matrixWorld); h.getWorldQuaternion(_q); return out.copy(_a).lerp(_b, .7).addScaledVector(_c.set(0, 0, 1).applyQuaternion(_q), .0085 * .92 + glove); }
