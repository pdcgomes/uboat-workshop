// The drawing office: draws the 3D boat as an ink line drawing. Each view is an orthographic projection of the real model
// (a section simply starts at the cutting plane), and the lines are found where depth, surface direction or material changes.
import * as THREE from '../vendor/three.module.min.js';
import { compileSoon } from './render.js';
import { createBoat } from './boatview.js';
import { draftId } from './surface.js';

const TILE = 640, SS = 2, F = v => ({ value: v });
const EDGE = `precision highp float; precision highp sampler2D; uniform sampler2D t; uniform float uM, uFar, uFade; varying vec2 vUv;
vec4 G(ivec2 p){ return texelFetch(t,clamp(p,ivec2(0),ivec2(${TILE * SS - 1})),0); }
float jump(vec4 a, vec4 b, vec4 c){ if(a.w<.5&&c.w<.5&&b.w<.5) return 0.; return abs(a.z+b.z-2.*c.z); }
void main(){ ivec2 o=ivec2(gl_FragCoord.xy); o.y=${TILE - 1}-o.y; float A=0.; for(int i=0;i<4;i++){ ivec2 p=o*2+ivec2(i&1,i>>1); vec4 c=G(p), l=G(p-ivec2(1,0)), r=G(p+ivec2(1,0)), d=G(p-ivec2(0,1)), u=G(p+ivec2(0,1));
  bool in_=c.w>.5; float near=min(c.z,min(min(l.z,r.z),min(u.z,d.z))); float J=max(jump(l,r,c),jump(d,u,c)), th=.03+uM*2.; float k=0.;
  if(J>th) k=mix(.72,1.,smoothstep(.1,.6,J));
  if(in_){ vec3 n=vec3(c.xy,sqrt(max(0.,1.-dot(c.xy,c.xy)))); float nd=0.; vec4 q[2]; q[0]=r; q[1]=u; for(int j=0;j<2;j++) if(q[j].w>.5){ vec3 m=vec3(q[j].xy,sqrt(max(0.,1.-dot(q[j].xy,q[j].xy)))); nd=max(nd,1.-dot(n,m)); if(floor(q[j].w)!=floor(c.w)) k=max(k,.5); } k=max(k,.62*smoothstep(.1,.3,nd)); k=max(k,fract(c.w)*1.1);
   float tone=.035+.10*pow(clamp(dot(n,normalize(vec3(-.45,.7,.55))),0.,1.),1.5); k=max(k,tone); }
  k*=mix(1.,uFade,smoothstep(0.,uFar,near)); A+=k; } gl_FragColor=vec4(.92,.96,1.,A*.25); }`;
const VS = `#include <common>
varying vec3 vN; varying float vD;
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
vN=normalize(transformedNormal);
#include <begin_vertex>
#include <project_vertex>
vD=-mvPosition.z; }`, FS = 'precision highp float; varying vec3 vN; varying float vD; uniform float uDid; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n.xy,vD,uDid); }';

/** Directions of each kind of view: right, up and into the paper, in boat axes (x forward, y up, z starboard). */
const AX = { side: [[1, 0, 0], [0, 1, 0], [0, 0, -1]], plan: [[1, 0, 0], [0, 0, -1], [0, -1, 0]], fwd: [[0, 0, 1], [0, 1, 0], [1, 0, 0]], aft: [[0, 0, -1], [0, 1, 0], [-1, 0, 0]] };

export class Drafter {
  constructor(renderer, id, views, paper, holder, unitW) {
    Object.assign(this, { r: renderer, views, paper, holder, unitW, dead: false, job: 0 }); this.scene = new THREE.Scene(); this.old = null;
    const api = this.api = createBoat(id), o = api.hull, st = api.state, b = api.boat, set = (k, v) => api.controls.find(c => c.id === 'b-' + k)?.on(v); this.half = b.L / 2;
    set('view', 'cut'); st.scope = 1; st.telegraph = 0; for (let i = 0; i < 14; i++) api.update(1, i); const a = o.anim; a.scopes.forEach(m => m.rotation.y = 0); if (a.radar) a.radar.rotation.y = -Math.PI / 2; if (a.df) a.df.rotation.y = 0; a.rudders.forEach(m => m.rotation.y = 0);
    api.group.traverse(n => { if (n !== api.root) return; let q = n.parent; while (q) { q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); q = q.parent; } }); o.cutFaces.visible = false; o.tanks.forEach(k => k.mesh.visible = false); if (o.dsl) o.dsl.covers.visible = o.dsl.insides.visible = true; o.u.uDraft.value = 1; o.u.cut.value = 99;
    this.made = []; const swap = m => { if (m.customProgramCacheKey?.().startsWith('dress-')) return m; if (m.transparent || !m.visible) return null; return m.userData.draft ||= (this.made.push(m), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uDid: draftId(m) }, vertexShader: VS, fragmentShader: FS })); };
    api.group.traverse(n => { if (n.isLight || n.isPoints || n.isSprite || n.isLine) { n.visible = false; return; } if (!n.isMesh) return; n.castShadow = n.receiveShadow = false; if (Array.isArray(n.material)) n.material = n.material.map(m => swap(m) || swap(n.material[0])); else { const m = swap(n.material); if (m) n.material = m; else n.visible = false; } });
    this.scene.add(api.group); this.scene.updateMatrixWorld(true); this.scene.matrixWorldAutoUpdate = false; o.u.uInv.value.copy(api.root.matrixWorld).invert();
    this.g = new THREE.WebGLRenderTarget(TILE * SS, TILE * SS, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.e = new THREE.WebGLRenderTarget(TILE, TILE, { depthBuffer: false }); this.cam = new THREE.OrthographicCamera(); this.cam.layers.enable(1); this.cam.matrixAutoUpdate = false;
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: F(this.g.texture), uM: F(1), uFar: F(1), uFade: F(1) }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: EDGE }); this.q = new THREE.Scene(); const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); quad.frustumCulled = false; this.q.add(quad); this.px = new Uint8Array(TILE * TILE * 4);
    const sh = renderer.shadowMap.enabled, was = renderer.getRenderTarget(); renderer.shadowMap.enabled = false; renderer.setRenderTarget(this.g); this.wait = compileSoon(renderer, this.scene, this.cam).catch(() => {}); renderer.setRenderTarget(was); renderer.shadowMap.enabled = sh; setTimeout(() => this.built = true, 15000); this.wait.then(() => this.built = true); // programs are built in the background
  }
  /** Draws whatever part of the sheet is on screen, plus a margin, at the sharpness of the screen. */
  draw() {
    if (this.dead) return; const h = this.holder, P = this.paper, k0 = P.clientWidth / this.unitW, mg = .35, x0 = Math.max(0, h.scrollLeft - h.clientWidth * mg), y0 = Math.max(0, h.scrollTop - h.clientHeight * mg), x1 = Math.min(P.clientWidth, h.scrollLeft + h.clientWidth * (1 + mg)), y1 = Math.min(P.clientHeight, h.scrollTop + h.clientHeight * (1 + mg)); if (x1 <= x0 || y1 <= y0) return;
    const w = x1 - x0, ht = y1 - y0, dpr = Math.min(Math.max(1.5, devicePixelRatio || 1), 2.5, Math.sqrt(5.5e6 / (w * ht))), cv = document.createElement('canvas'); cv.className = 'ink'; cv.width = Math.round(w * dpr); cv.height = Math.round(ht * dpr); Object.assign(cv.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: ht + 'px' });
    const k = k0 * dpr, X = x => x0 / k0 + x / k, Y = y => y0 / k0 + y / k, jobs = []; // device pixels to sheet units
    for (const v of this.views) { const [bx, by, bw, bh] = v.box, a = Math.max(0, Math.floor((bx - x0 / k0) * k)), c = Math.min(cv.width, Math.ceil((bx + bw - x0 / k0) * k)), d = Math.max(0, Math.floor((by - y0 / k0) * k)), e = Math.min(cv.height, Math.ceil((by + bh - y0 / k0) * k)); for (let y = d; y < e; y += TILE) for (let x = a; x < c; x += TILE) jobs.push([v, x, y, Math.min(TILE, c - x), Math.min(TILE, e - y)]); }
    const id = ++this.job, cx = cv.getContext('2d'), first = !this.old; if (first) { P.prepend(cv); this.old = cv; } this.busy = true;
    const step = () => { if (this.dead || id !== this.job) { if (first) this.old = this.old === cv && !cv.isConnected ? null : this.old; return; } if (!this.built) return void setTimeout(step, 60); const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 14) this.tile(cx, X, Y, k, ...jobs.shift()); if (jobs.length) return void requestAnimationFrame(step); if (!first) { this.old.replaceWith(cv); this.old = cv; } this.busy = false; };
    step();
  }
  tile(cx, X, Y, k, v, x, y, w, h) {
    const r = this.r, c = this.cam, S = v.S, [R, U, D] = AX[v.ax], ac = r.autoClear, cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); c.left = (X(x) - v.ox) / S; c.right = (X(x + TILE) - v.ox) / S; c.top = (v.oy - Y(y)) / S; c.bottom = (v.oy - Y(y + TILE)) / S; c.near = 0; c.far = v.far; c.updateProjectionMatrix();
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...R), new THREE.Vector3(...U), new THREE.Vector3(...D).negate()); const p = D.map((d, i) => Math.abs(d) * v.at); m.setPosition(p[0] - this.half, p[1], p[2]); c.matrix.copy(m); c.matrixWorld.copy(m); c.matrixWorldInverse.copy(m).invert(); const I = this.api.hull.interior; I.visible = !!v.inside;
    const sh = r.shadowMap.enabled; r.shadowMap.enabled = false; r.autoClear = true; r.setClearColor(0x000000, 0); r.setRenderTarget(this.g); // empty paper: far away and belonging to nothing
    r.clear(); r.render(this.scene, c); const u = this.m.uniforms; u.uM.value = 1 / (k * S * SS); u.uFar.value = v.fade || v.far; u.uFade.value = v.inside ? .45 : .8; r.setRenderTarget(this.e); r.render(this.q, c); r.readRenderTargetPixels(this.e, 0, 0, TILE, TILE, this.px); r.setRenderTarget(null); r.autoClear = ac; r.shadowMap.enabled = sh; r.setClearColor(cc, ca);
    const im = cx.createImageData(TILE, TILE); im.data.set(this.px); cx.putImageData(im, x, y, 0, 0, w, h);
  }
  later(ms = 140) { clearTimeout(this.tm); this.tm = setTimeout(() => this.draw(), ms); }
  dispose() { this.dead = true; clearTimeout(this.tm); this.g.dispose(); this.e.dispose(); this.m.dispose(); this.made.forEach(m => { m.userData.draft.dispose(); delete m.userData.draft; }); this.api.dispose(); }
}
