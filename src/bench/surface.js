// The water surface of the bench. Off and the level sheet are drawn by stage.js as a plain plane. "Moving water" is the simulated patch of sea round the animal
// (life/patch.js: the same sums as in the main scene, here with a picture of its own to write into) on a level sea, drawn as a sheet of its own that can be seen from above
// and from below, coloured by height or as water, and drawn taller than it is (1 to 5 times) so that a few centimetres can be judged.
// The bench draws recorded frames, so the water follows the time shown: forward by whatever step the picture takes (the wave step is exact for any length);
// when the time line is turned back or leaps, the water is started again a second and a half earlier (four seconds in a leap) and run up to the frame. Nothing is stored.
// Water thrown clear and carried up (life/splash.js) is the patch's own, by the same rule as in the main scene; it is run again with the water after a leap of time, and comes out the same.
import * as THREE from '../../vendor/three.module.min.js';
import { Patch } from '../life/patch.js';
import { noiseTexture } from '../noise.js';

const F = v => ({ value: v }), WARM = 90, WARM_LEAP = 240; // frames run again before the frame shown after a leap of time
// the sheet: a grid over the patch's window with a wide level rim. Height, slopes and white water come from the patch's picture.
const VERT = `uniform sampler2D tH; uniform vec4 uWin; uniform float uTall; varying vec2 vU; varying vec3 vW; void main(){ vU=position.xy; vec2 c=clamp(vU,0.,1.); float h=texture2D(tH,c).x*uTall*uWin.w; vW=vec3(uWin.x+vU.x*uWin.z,h,uWin.y+vU.y*uWin.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const FRAG = `precision highp float; uniform sampler2D tH, tFar; uniform float uFarK; uniform vec4 uWin; uniform float uTall, uColour, uScale, uGain, uFoam, uGlare; uniform vec3 uSun, uSunCol, uZen, uHor, uBody; varying vec2 vU; varying vec3 vW;
vec3 lin(vec3 d){ vec3 y=pow(clamp(d,0.,.97),vec3(2.2)), a=2.51-2.43*y, b=.03-.59*y; return (-b+sqrt(b*b+.56*a*y))/(2.*a)/uGain; } /* the light that the page's tone curve turns into this colour: the scale beside the picture shows the same tones */
float h2(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.y); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y); }
vec3 ramp(float t){ vec3 lo=vec3(.10,.28,.62), mid=vec3(.93,.93,.90), hi=vec3(.75,.16,.10); return t<0.?mix(mid,lo,-t):mix(mid,hi,t); }
void main(){ bool in1=vU.x>0.&&vU.x<1.&&vU.y>0.&&vU.y<1.; vec4 s=in1&&uWin.w>.5?texture2D(tH,vU):vec4(0.); vec3 n=normalize(vec3(-s.y*uTall,1.,-s.z*uTall)), V=normalize(cameraPosition-vW); bool below=cameraPosition.y<vW.y; if(below) n=-n; float nv=max(dot(n,V),0.), fr=.03+uGlare*pow(1.-nv,5.), wd=1.-smoothstep(.68,.96,length(vU-.5)*2.), fw=s.w+uWin.w*(1.-wd)*(1.-smoothstep(1.6,1.9,length(vU-.5)))*texture2D(tFar,vW.xz*uFarK).x /* white water: in the window as the patch has it, beyond it as it was left lying in the place */, cover=.30*smoothstep(.25,1.2,fw)+.35*smoothstep(1.2,3.2,fw)+.35*smoothstep(3.2,5.2,fw) /* fresh (7): solid white for some 3 s, then lace until about 10 s, then a pale net that is gone after half a minute */, nz=0., white=0.; if(cover>.01){ vec2 q=vW.xz*uFoam; mat2 m=mat2(.8,.6,-.6,.8); nz=.42*vn(q)+.3*vn(m*q*2.3+7.)+.18*vn(q*5.1+3.)+.1*vn(m*q*11.); white=smoothstep(.80-.62*cover,.98-.56*cover,nz)*(.55+.45*cover); } /* foam: heaps with holes, more holes the older it is */
 vec3 c; float a;
 if(uColour>.5){ float t=clamp(s.x/uScale,-1.,1.), q=s.x/uScale*5., w=fwidth(q), line=1.-smoothstep(.6,1.6,abs(fract(q+.5)-.5)/max(w,1e-5)), zero=1.-smoothstep(.6,1.6,abs(q)/max(w,1e-5)); vec3 d=ramp(t)*(.82+.18*clamp(dot(n,normalize(vec3(.4,.8,.45))),0.,1.)); d=mix(d,d*.72,line*.8*(1.-smoothstep(.25,.6,w))*step(.5,abs(q))); d=mix(d,vec3(.2),zero*.5*smoothstep(3e-4,2e-3,w)*step(.5,float(in1))); c=lin(d); a=.8; }
 else { vec3 R=reflect(-V,n); float up=below?.5:clamp(R.y,0.,1.); vec3 sky=mix(uHor,uZen,pow(up,.6)), deep=uBody*(.12+1.05*clamp(dot(n,normalize(vec3(.5,.7,.5))),0.,1.)); c=mix(deep,sky,below?.12:fr)+uSunCol*pow(max(dot(R,uSun),0.),180.)*(below?0.:1.2); { vec3 wc=(uHor+uZen)*.5; wc=mix(vec3(dot(wc,vec3(.25,.6,.15))),wc,.35)*(.95+.5*nz); c=mix(c,wc,white*.9); } /* white as the thrown water is, not sky blue */ float near=smoothstep(0.,3.5,abs(cameraPosition.y)); a=mix((below?.2:.25)*near,.95,max(fr*mix(.25,1.,near),white)); /* thin enough to follow every stroke of a tail through it; as the camera goes through the surface the sheet fades out and in again, so nothing snaps */ }
 gl_FragColor=vec4(c*a,a); }`;

/** The patch on the bench. stage: the picture (its renderer, its light, lay()); src: the door to the animals. */
export class Moving {
  constructor(stage, src) {
    this.stage = stage; this.src = src; this.patch = new Patch(src.life, { own: true }); this.ok = this.patch.on; this.t0 = null; this.body = { pos: new THREE.Vector3(), len: 1, v: 0 }; this.who = { all: [{ body: this.body, mesh: null, geo: null }] }; this.E = { level: 0, cam: this.body.pos, ocean: src.life.E.ocean }; this.leap = false; if (!this.ok) return; this.spray = new THREE.Scene(); this.spray.add(this.patch.splash.comp); this.patch.splash.hand = true, this.patch.splash.mFoam.uniforms.uTop.value = 7; this.patch.splash.arm = 1e9; /* drawn by hand here, and always while the water is awake */ this.patch.splash.du.uNoise.value = noiseTexture();
    const N = this.patch.N, M = N, R = 30, row = [-R, ...Array.from({ length: M + 1 }, (_, i) => i / M), 1 + R], n = row.length, p = new Float32Array(n * n * 3), ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { p[(j * n + i) * 3] = row[i]; p[(j * n + i) * 3 + 1] = row[j]; } for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const U = stage.U; this.u = { tFar: F(null), uFarK: F(1), tH: F(this.patch.outT.texture), uWin: F(new THREE.Vector4(0, 0, 1, 0)), uTall: F(1), uColour: F(0), uScale: F(.1), uGain: F(1.24), uFoam: F(1), uGlare: F(.97), uSun: U.uSunDir, uSunCol: F(new THREE.Vector3()), uZen: U.uZen, uHor: U.uHor, uBody: F(new THREE.Vector3(.05, .16, .2)) };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, side: THREE.DoubleSide, transparent: true, depthTest: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })); this.mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.mesh);
  }
  /** Whether this animal has a body the water can take (one with a spine and a mesh of its own). */
  get can() { const s = this.src; return this.ok && !!(s.B && s.S?.geo && s.S.mesh); }
  /** Asked for by the page after each step of the animal: nothing to do, the water follows the frame that is drawn (follow). */
  step() {}
  /** Another animal, or the time line begins again. */
  reset(leap = null) { this.t0 = null; this.leap = !!leap; if (this.ok) this.patch.splash.mFoam.uniforms.uTop.value = leap && /leap|hop/.test(this.src.act) ? 7 : 3; /* solid white is for a body that falls into the sea; what a breath or a dive leaves is lace from the start */ if (this.ok) this.patch.clear(); }
  /** One step of the water with the animal laid out as in frame f, dt seconds after the last. */
  one(f, dt) { const s = this.src, P = this.patch, o = this.who.all[0]; this.stage.lay(f); this.body.pos.set(f.x, f.y, f.z); this.body.len = s.len; this.body.v = f.v || 0; o.mesh = s.S.mesh; o.geo = s.S.geo; P.owed = 0; P.step(dt, this.E, [this.who]); P.run({ posed: true }); this.t0 = f.t; }
  /** Brings the water to the frame that is about to be drawn. f: the frame (it may lie between two); i: its number on the time line. */
  follow(f, i) {
    if (!this.can) return; const s = this.src, P = this.patch, t = f.t; if (this.kind !== s.S) { this.kind = s.S; this.t0 = null; P.clear(); }
    if (this.t0 != null && Math.abs(t - this.t0) < 1e-4 && P.awake) return; /* the same moment: the water stands as it is */
    if (this.t0 == null || t < this.t0 || t > this.t0 + .21 || !P.awake) { P.clear(); const k0 = Math.floor(i), n = Math.min(this.leap ? WARM_LEAP : WARM, k0); let last = null; for (let k = n; k >= 1; k--) { const g = s.frame(k0 - k); if (last != null && !(g.t > last)) continue; this.one(g, last == null ? 1 / 60 : Math.min(.2, g.t - last)); last = g.t; } this.one(f, last == null || !(t > last) ? 1 / 60 : Math.min(.2, t - last)); return; }
    this.one(f, t - this.t0);
  }
  /** Draws the sheet into the animal's own picture (linear light, with depth), after the animal. */
  draw(r, cam, target) {
    if (!this.can) return; const live = this.patch.awake, b = this.body.pos, u = this.u, W = live ? this.patch.win : [b.x - 13, b.z - 13, 26] /* an animal far below: the sheet lies level and is there all the same */, st = this.stage, studio = st.light === 'studio'; u.uWin.value.set(W[0], W[1], W[2], live ? 1 : 0); u.uTall.value = surface.tall; u.uColour.value = surface.colour ? 1 : 0; u.uScale.value = surface.scale; u.uGain.value = (st.mLay.uniforms.uExp.value || 1) * 1.55; u.uSunCol.value.copy(st.U.uSunCol.value).multiplyScalar(studio ? .6 : st.U.uSunPow.value * .25); u.uGlare.value = studio ? .5 : .97; /* seen flat, real water is a mirror and hides what swims in it; in the studio light half of that */ if (studio) u.uBody.value.set(.10, .27, .33); else u.uBody.value.copy(st.U.uScatter.value).multiplyScalar(1.4);
    u.uFoam.value = 14 / Math.max(2, this.src.len) * .9; u.tFar.value = this.patch.splash.farT; u.uFarK.value = 1 / this.patch.splash.farWide; r.setRenderTarget(target); r.render(this.scene, cam); const sp = this.patch.splash; if (live && sp.comp.visible && !surface.colour && target?.depthTexture) { const d = sp.du; d.uDepth.value = target.depthTexture; d.uNear.value = cam.near; d.uFar.value = cam.far; d.uHor.value = u.uHor.value; d.uZen.value = u.uZen.value; d.uSunDir.value = u.uSun.value; d.uSunCol.value = st.U.uSunCol.value; d.uSunPow.value = studio ? .6 : st.U.uSunPow.value; d.uWhite.value = this.white ?? 1; sp.draw(r, cam, [target.width, target.height]); r.setRenderTarget(target); r.render(this.spray, cam); } /* thrown water: lit as the sheet's foam is */
  }
  /** Metres above the level at a place: asked rarely (measures), so it is read back only then. */
  height(x, z) { if (!this.can || !this.patch.awake) return 0; const P = this.patch, W = P.win, N = P.N, now = this.t0; if (this.readAt !== now) { this.map = P.read(); this.readAt = now; } const i = Math.floor((x - W[0]) / W[2] * N), j = Math.floor((z - W[1]) / W[2] * N); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.map[(j * N + i) * 4]; }
}

/** A height in centimetres that reads well as the end of the colour scale for an animal of this length. */
const nice = len => { const x = len * 100 * .02, s = [1, 2, 3, 5, 10, 15, 20, 30, 50, 80]; return s.find(v => v >= x) || 100; };
export const surface = {
  mode: 'sheet', sim: null, colour: false, tall: 1, scale: .1, whole: .1, fine: 1,
  height: () => 0, /* the measures run over the whole time line at once and take the level; the moving water's own height at the frame shown: sim.height(x, z) */
  use(sim) { this.sim = sim; }, get modes() { return [['off', 'Off'], ['sheet', 'Level'], ...(this.sim?.ok ? [['moving', 'Moving water']] : [])]; },
  /** The end of the colour scale for the animal now on the bench, cm. */
  fit(len) { this.whole = nice(len) / 100; this.scale = this.whole / this.fine; this.say?.(); },
  /** The page's controls for the moving water, put after `host`: colour by height with its scale in centimetres, and how much taller the height is drawn. */
  controls(host, seg) {
    const box = document.createElement('div'); box.id = 'water'; box.hidden = true; box.innerHTML = '<h3>Moving water: shown as</h3><div class="seg" id="wcol"></div><div id="wkey" hidden style="margin-top:8px"><div style="height:14px;border-radius:2px;background:linear-gradient(90deg,rgb(26,71,158),rgb(237,237,230) 50%,rgb(191,41,26))"></div><div class="row" style="font-size:13px;margin-top:2px"><span id="wlo"></span><span>level</span><span id="whi"></span></div><p class="note" id="wstep" style="margin-top:2px"></p><div class="seg" id="wfine" style="margin-top:6px"></div></div><h3 style="margin-top:10px">Height drawn</h3><div class="seg" id="wtall"></div><p class="note" id="wnote" style="margin-top:6px"></p>'; host.after(box);
    this.say = () => { const c = +(this.scale * 100).toFixed(this.scale < .02 ? 1 : 0), q = id => box.querySelector('#' + id); q('wkey').hidden = !this.colour; q('wlo').textContent = `${c} cm below`; q('whi').textContent = `${c} cm above`; q('wstep').textContent = `A line every ${+(c / 5).toFixed(1)} cm.` + (this.tall > 1 ? ' Colours show the true height; only the drawn shape is taller.' : ''); q('wnote').textContent = this.sim?.can === false ? 'This kind has no body the water can take yet: it stays level.' : 'The water follows the time line; after a leap in time it is run again from a second and a half before.'; };
    this.press = [seg('wcol', [['', 'Water'], ['1', 'Height in colour']], () => this.colour ? '1' : '', v => { this.colour = !!v; this.say(); }), seg('wfine', [[1, 'Whole body'], [3, 'Finer'], [10, 'Fins']], () => this.fine, v => { this.fine = +v; this.scale = this.whole / this.fine; this.say(); }), seg('wtall', [[1, '1×', 'as it is'], [2, '2×'], [3, '3×'], [5, '5×', 'five times as tall']], () => this.tall, v => { this.tall = +v; this.say(); })]; this.box = box; this.say();
  },
  /** Shows the controls only while the moving water is chosen. */
  shown() { if (this.box) { this.box.hidden = this.mode !== 'moving'; this.press.forEach(p => p()); this.say(); } },
};
