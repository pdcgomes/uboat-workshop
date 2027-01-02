# Clouds and sky

`src/clouds.js` draws the clouds, `src/sky.js` the air, sun, moon and stars and the light they give. Everything outside goes on using `SKY_GLSL`, `sky.uniforms`, `sky.light`, `sky.env`, `sky.mesh`, `sky.set()` and `sky.step()` as before; the two files work without any other change. `tools/clouds.html` shows the sky alone (`?light=dusk&q=high&az=200&el=8&fov=36`, drag to look round).

## How it works
- Shapes: a flat map of the weather (heaps, layers, slow change, ice cloud) sets where clouds stand and how tall they grow; two small volumes of repeating noise (96 and 64 a side, drawn on the graphics card in the first few frames) cut billows of four sizes out of them. Heaps end below in one flat base. Layers have a base that sags where they are thick. A gale has torn low cloud under the deck with its own speed, and rain hanging from it far off.
- Light: absorption along seven steps towards the sun or moon, four orders of scattering, forward and backward lobes, light from the sky by height and from the sea below. Clouds shade each other.
- Two kinds of map are drawn, a few rows a frame, so the cost of a frame does not depend on the view. One holds the whole sky (azimuth by the root of the elevation, `skyUV`) for reflections, haze and the light probe. The other covers only the part of the sky in view with a margin, as fine as the screen; when the view turns or zooms away from it, a half-fine one is made first (about a fifth of a second), then the full one.
- Each map belongs to one moment and stores the distance of its clouds. Between maps the wind carries it along by that distance and a new map is faded in over the old, so nothing crawls and nothing trails when the camera turns.
- `sky.set(name)` changes over in 6 seconds. Where the sun would have to cross the sky its light sinks and rises again. During that time `sky.light` is a mixture; afterwards it is the entry of `LIGHTS` itself.

## Hooks
1. Wind and time (recommended). In `src/seascene.js`, `update()`, replace `this.ready = this.sky.step();` by

       this.ready = this.sky.step({ dt, wind: this.ocean.sea.wind, dir: this.ocean.swellDir, flow: s.speed * .5144 });

   Without it the clouds go by the clock at the usual wind of each light, also while the picture is paused, and the boat's own speed is left out.
2. Shadows of clouds on the sea (optional, one more texture). In `src/water.js`: add `...sky.shade,` after `...sky.uniforms,` in `this.uniforms`; add `uniform sampler2D uShade; uniform vec4 uShadeAt;` to `FRAG`; replace the line's `float cloudCut=1.-textureLod(uClouds,skyUV(uSunDir),2.).a*.85;` by

       vec2 su=(vW.xz-uShadeAt.xy)/uShadeAt.z+.5; float cloudCut=mix(.15,1.,mix(.7,textureLod(uShade,su,0.).r,smoothstep(.5,.4,max(abs(su.x-.5),abs(su.y-.5)))));

   and `vec3 c=mix(body,refl,Fr)` by `vec3 c=mix(body*mix(.62,1.,cloudCut),refl,Fr)`.
3. Sunlight on the boat (optional, goes with 2). In `src/seascene.js` after `key.intensity = ...;` add `if (sea) key.intensity *= .3 + .7 * this.sky.sunlit;`. `sky.sunlit` is the light that comes through to the boat, 0 to 1, already smoothed.

`sky.settle(camera, height)` finishes all maps at once, for pictures taken without waiting.
