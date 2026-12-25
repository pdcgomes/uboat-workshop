# Clouds and sky

`src/clouds.js` draws the clouds, `src/sky.js` the air, sun, moon and stars and the light they give. Everything outside goes on using `SKY_GLSL`, `sky.uniforms`, `sky.light`, `sky.env`, `sky.mesh`, `sky.set()` and `sky.step()` as before; the two files work without any other change. `tools/clouds.html` shows the sky alone (`?light=dusk&q=high&az=200&el=8&fov=36`, drag to look round).

## How it works
- Shapes: a flat map of the weather (heaps, layers, slow change, ice cloud) sets where clouds stand and how tall they grow; two small volumes of repeating noise (96 and 64 a side, drawn on the graphics card in the first few frames) cut billows of four sizes out of them; clefts are darker than crowns. Heaps end below in one flat base. Layers have a base that sags where they are thick. A gale has torn low cloud under the deck with its own speed, and rain hanging from it far off.
- Light: absorption along seven steps (three under a closed layer) towards the sun or moon, four orders of scattering, forward and backward lobes, light from the sky by height and from the sea below. Clouds shade each other.
- Two kinds of map are drawn, a few rows a frame, so the cost of a frame does not depend on the view. One holds the whole sky (azimuth by the root of the elevation, `skyUV`) for reflections, haze and the light probe. The other covers only the part of the sky in view with a margin, as fine as the screen; when the view turns or zooms away from it, a half-fine one is made first (about a fifth of a second), then the full one.
- Each map belongs to one moment and stores the distance of its clouds. Between maps the wind carries it along by that distance and a new map is faded in over the old, so nothing crawls and nothing trails when the camera turns.
- `sky.set(name)` changes over in 6 seconds. Where the sun would have to cross the sky its light sinks and rises again. Brightness goes by equal ratios, and maps hold light as a share of the general brightness of the moment, so one drawn in daylight does not glare in the dark. During that time `sky.light` is a mixture; afterwards it is the entry of `LIGHTS` itself.

## Cost
Texture reads a frame for the clouds, counted in the shaders, in millions: day 2.7 / 1.3 / 0.6 (high / medium / light), overcast 2.9 / 1.4 / 0.6, gale 3.5 / 1.7 / 0.7, dusk and night 1.8 / 0.9 / 0.4. Fitting the maps to the wind adds about 0.6 / 0.3 / 0.2, and showing the sky 7 simple reads for each pixel of it. `LEVELS` in `clouds.js` sets rays a frame, steps and map sizes; `ease` in `LIGHTS` lowers them where a sky is costly and soft. The sky is there after about 20 frames.

## Hooks
1. Wind and time (recommended). In `src/seascene.js`, `update()`, replace `this.ready = this.sky.step();` by

       this.ready = this.sky.step({ dt, wind: this.ocean.sea.wind, dir: this.ocean.swellDir, flow: s.speed * .5144 });

   Without it the clouds go by the clock at the usual wind of each light, also while the picture is paused, and the boat's own speed is left out.
2. Shadows of clouds on the sea (optional, no further texture: they lie in the upper quarter of the sky map, `uClouds`). `SKY_GLSL` has `vec2 sunThrough(xz)` for a place on the sea in metres from the boat: x is how much of the sun itself comes through, y how much of all light falls on the water, both 0 to 1. Under a closed layer y stays near 1, since the light of those moods is dimmed already. It covers 14 km and goes over to an even value at its edge. In `src/water.js` replace `float cloudCut=1.-textureLod(uClouds,skyUV(uSunDir),2.).a*.85;` by

       vec2 sunIn=sunThrough(vW.xz); float cloudCut=mix(.15,1.,sunIn.x);

   then `vec3 c=mix(body,refl,Fr)` by `vec3 c=mix(body*sunIn.y,refl,Fr)`, and `vec2 sk=vec2(textureSize(uClouds,0));` by `vec2 sk=vec2(textureSize(uClouds,0))*vec2(1.,.75);`. The last keeps reflections as sharp as before, since the sky now takes up three quarters of the map's height; it is worth doing without the shadows too.
3. Sunlight on the boat (optional, goes with 2). In `src/seascene.js` after `key.intensity = ...;` add `if (sea) key.intensity *= .3 + .7 * this.sky.sunlit;`. `sky.sunlit` is the light that comes through to the boat, 0 to 1, already smoothed.

Read the sky map only through `skyUV`, `skyColor` and `sunThrough`; its layout is theirs, and copies coarser than level 5 mix sky and shadows (`skyColor` stops there).

`sky.settle(camera, height)` finishes all maps at once, for pictures taken without waiting.
