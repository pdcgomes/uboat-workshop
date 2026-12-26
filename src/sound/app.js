// The switch "Sound" and the hook into the app's frame. The Soundscape itself (soundscape.js) knows nothing of the app.
//   import { sound } from './sound/app.js';
//   button.onclick = () => sound.toggle();          a tap is needed: browsers refuse sound before one
//   sound.frame(dt, o, sea, camera);                once a frame, dt = 0 while paused
import { audio } from '../kit.js';
import { Soundscape } from './soundscape.js';
import { sceneOf } from './adapter.js';

const KEY = 'uboat.sound';
export const sound = {
  S: null, on: false, sc: null, onchange: null, seen: 0,
  /** Whether the user had it on the last time; it still needs a tap on this visit. */
  remembered() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } },
  toggle(on = !this.on) {
    this.on = !!on; try { localStorage.setItem(KEY, this.on ? '1' : '0'); } catch (e) { }
    if (this.on && !this.S) { const ctx = audio(); if (!ctx) { this.on = false; return false; } this.S = new Soundscape(ctx, { assets: new URL('../../assets/sound/', import.meta.url).href, rooms: true }); document.addEventListener('visibilitychange', () => this.S.pause(document.hidden)); setInterval(() => { if (this.on && this.S.built && performance.now() - this.seen > 500) this.S.step(0, null); }, 250); /* a view that does not draw the boat (the drawings, a station) sends no frames: the sea falls silent there */ }
    if (this.S) { if (this.on) audio(); this.S.enable(this.on); } this.onchange?.(this.on); return this.on;
  },
  frame(dt, o, sea, camera) { const S = this.S; this.seen = performance.now(); if (!S || !this.on || !S.built) return; this.sc = sceneOf(o, sea, camera, this.sc); S.step(dt, this.sc); },
};
