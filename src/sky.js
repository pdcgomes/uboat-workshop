// Sky: an analytic atmosphere with clouds baked once per light setting, plus the light it throws on the scene.
import * as THREE from '../vendor/three.module.min.js';
import { noiseTexture } from './noise.js';

const dir = (elev, az) => { const e = elev * Math.PI / 180, a = az * Math.PI / 180; return new THREE.Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)); };
const rgb = (...v) => new THREE.Vector3(...v);
// All colours are linear light. "scatter" is the colour of light coming back out of deep water.
export const LIGHTS = {
  day: { label: 'Day', sun: dir(34, 118), sunCol: rgb(1, .93, .82), sunPow: 4.2, zenith: rgb(.09, .2, .42), horizon: rgb(.55, .68, .8), glow: .5, cloud: .46, cloudLit: 1.15, cloudDark: .36, scatter: rgb(.006, .042, .052), exposure: .92, env: 1, stars: 0 },
  overcast: { label: 'Overcast', sun: dir(46, 60), sunCol: rgb(1, .98, .95), sunPow: 1.1, zenith: rgb(.3, .35, .4), horizon: rgb(.5, .55, .58), glow: .12, cloud: .86, cloudLit: .74, cloudDark: .36, scatter: rgb(.008, .034, .038), exposure: 1.05, env: 1, stars: 0 },
  dusk: { label: 'Dusk', sun: dir(5.5, 152), sunCol: rgb(1, .5, .22), sunPow: 3, zenith: rgb(.05, .085, .19), horizon: rgb(.62, .36, .24), glow: 1.1, cloud: .5, cloudLit: .85, cloudDark: .13, scatter: rgb(.004, .02, .028), exposure: 1.25, env: 1, stars: .1 },
  night: { label: 'Moonlight', sun: dir(31, 128), sunCol: rgb(.62, .76, 1), sunPow: .34, zenith: rgb(.0045, .008, .018), horizon: rgb(.018, .027, .042), glow: .05, cloud: .44, cloudLit: .075, cloudDark: .009, scatter: rgb(.0005, .0022, .0032), exposure: 3.1, env: 1, stars: 1 },
};
export const SKY_GLSL = `uniform sampler2D uClouds; uniform vec3 uSunDir, uSunCol, uZen, uHor; uniform float uGlow, uSunPow, uStars;
vec2 skyUV(vec3 d){ return vec2(atan(d.z,d.x)*.15915494+.5, sqrt(clamp(asin(clamp(d.y,0.,1.))/1.5707963,0.,1.))); }
vec3 skyBase(vec3 d){ float h=max(d.y,0.), m=max(dot(d,uSunDir),0.); vec3 c=mix(uHor,uZen,1.-exp(-h*4.2)); float low=exp(-h*5.); c+=uSunCol*uGlow*(pow(m,7.)*.22*(.35+low)+pow(m,60.)*.5+pow(m,600.)*1.6); return c; }
vec3 skyColor(vec3 d, float lod){ d.y=abs(d.y); d=normalize(d); vec4 c=textureLod(uClouds,skyUV(d),lod); return skyBase(d)*(1.-c.a)+c.rgb; }`;
const BAKE = `precision highp float; uniform sampler2D uNoise; uniform float uCover, uLit, uDark; varying vec2 vUv; ` + SKY_GLSL + `
float dens(vec3 p){ float h=(p.y-1100.)/1300.; if(h<0.||h>1.) return 0.; vec2 q=p.xz/19000.; float a=texture2D(uNoise,q).r*.62+texture2D(uNoise,q*2.9+.31).r*.38; float n=a-(1.-uCover); if(n<=-.05) return 0.;
 float top=clamp(n*mix(4.6,1.7,smoothstep(.6,.85,uCover)),0.,1.); vec2 k=vec2(h*.31,-h*.23); float d=texture2D(uNoise,q*7.+k).g*.5+texture2D(uNoise,q*17.-k.yx*1.7).r*.3+texture2D(uNoise,q*41.+k*2.3).g*.2; float body=(top-h)*2.2*smoothstep(0.,.07,h+.02)+.12; return clamp((body-d*(.55+.45*h))*2.4,0.,1.); }
void main(){ float el=vUv.y*vUv.y*1.5707963, az=(vUv.x-.5)*6.2831853; vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)); if(d.y<.012){ gl_FragColor=vec4(0.); return; }
 float t0=1100./d.y, t1=min(2400./d.y,t0+11000.), dt=(t1-t0)/60.; float jit=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); float T=1.; vec3 L=vec3(0.); float m=max(dot(d,uSunDir),0.), phase=.72+1.5*pow(m,9.)+.5*pow(m,50.); vec3 up=normalize(uSunDir+vec3(0.,.25,0.));
 for(int i=0;i<60;i++){ vec3 p=d*(t0+dt*(float(i)+jit)); float a=dens(p); if(a>.004){ float s=dens(p+up*120.)+dens(p+up*300.)*1.4+dens(p+up*620.)*1.6; float beer=exp(-s*1.25), powder=1.-exp(-a*5.), hh=clamp((p.y-1100.)/1300.,0.,1.); vec3 c=uSunCol*uLit*phase*beer*mix(.65,1.,powder)*1.25+mix(uHor,uZen*1.6,.35)*uDark*(.55+.8*hh)*1.4; float k=1.-exp(-a*dt*.0052); L+=T*k*c; T*=1.-k; if(T<.01) break; } }
 float haze=exp(-t0*.000028); gl_FragColor=vec4(mix(skyBase(d)*(1.-T),L,haze),1.-T); }`;
const DOME = SKY_GLSL + ` varying vec3 vD; uniform vec3 uFloor; uniform float uDisc; float h1(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5); }
void main(){ vec3 d=normalize(vD); vec3 c=skyColor(vec3(d.x,max(d.y,.0),d.z),0.); float a=textureLod(uClouds,skyUV(d),0.).a; float m=dot(d,uSunDir);
 c+=uSunCol*uSunPow*smoothstep(.99994,.999965,m)*26.*(1.-a)*uDisc; if(uStars>0.&&d.y>0.){ vec3 g=floor(d*260.); float s=h1(g); vec3 f=fract(d*260.)-.5; c+=vec3(.8,.9,1.)*step(.9972,s)*smoothstep(.32,.0,length(f))*uStars*.16*(1.-a)*smoothstep(0.,.25,d.y)*(.3+s*fract(s*913.)); }
 if(uFloor.x>=0.) c=mix(c,uFloor,smoothstep(.0,-.06,d.y)); gl_FragColor=vec4(c,1.); }`;

export class Sky {
  constructor(renderer, width = 2048) {
    this.r = renderer; this.w = width; this.h = Math.round(width * 3 / 8);
    this.rt = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
    const V = () => ({ value: new THREE.Vector3() }), F = v => ({ value: v });
    this.uniforms = { uClouds: { value: this.rt.texture }, uSunDir: V(), uSunCol: V(), uZen: V(), uHor: V(), uGlow: F(0), uSunPow: F(1), uStars: F(0) };
    this.bakeU = { ...this.uniforms, uClouds: { value: null }, uNoise: { value: noiseTexture() }, uCover: F(.5), uLit: F(1), uDark: F(.3) };
    this.bakeScene = new THREE.Scene(); this.bakeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.bakeU, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: BAKE }))); this.bakeScene.children[0].frustumCulled = false; this.cam = new THREE.Camera();
    const dome = (floor, disc) => { const m = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...this.uniforms, uFloor: { value: floor }, uDisc: F(disc) }, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: DOME })); m.frustumCulled = false; m.renderOrder = -10; return m; };
    this.mesh = dome(new THREE.Vector3(-1, 0, 0), 1); this.floor = new THREE.Vector3(); this.envScene = new THREE.Scene(); this.envScene.add(dome(this.floor, 0)); this.pm = new THREE.PMREMGenerator(renderer);
  }
  set(name) { if (this.name === name) return; this.name = name; const l = this.light = LIGHTS[name], u = this.uniforms; u.uSunDir.value.copy(l.sun); u.uSunCol.value.copy(l.sunCol); u.uZen.value.copy(l.zenith); u.uHor.value.copy(l.horizon); u.uGlow.value = l.glow; u.uSunPow.value = l.sunPow; u.uStars.value = l.stars; this.bakeU.uCover.value = l.cloud; this.bakeU.uLit.value = l.cloudLit; this.bakeU.uDark.value = l.cloudDark; this.floor.copy(l.horizon).multiplyScalar(.16).add(l.scatter); this.strip = 0; }
  /** Bakes a slice of the clouds; call every frame. Returns true once the sky is ready. */
  step(slices = 12) {
    if (this.strip >= slices) return true; const r = this.r, old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; const y0 = Math.floor(this.h * this.strip / slices), y1 = Math.floor(this.h * (this.strip + 1) / slices);
    this.rt.scissorTest = true; this.rt.scissor.set(0, y0, this.w, y1 - y0); this.rt.texture.generateMipmaps = this.strip === slices - 1; r.setRenderTarget(this.rt); r.render(this.bakeScene, this.cam); this.strip++;
    if (this.strip === slices) { r.setRenderTarget(old); const e = this.pm.fromScene(this.envScene, 0, 1, 8000); this.env?.dispose(); this.env = e; }
    r.setRenderTarget(old); r.autoClear = ac; return this.strip >= slices;
  }
  dispose() { this.rt.dispose(); this.env?.dispose(); this.pm.dispose(); }
}
