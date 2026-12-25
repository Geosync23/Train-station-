# How it is drawn
Target: a high-end phone. Everything is made by code at start; no image, sound or model files.

## The kit (`src/kit.js`)
`Builder` collects boxes, slabs, cylinders, extrusions and surfaces and merges them into one geometry. Colour, roughness, metalness, glow and pattern travel as vertex attributes, so a whole building is **one draw call with one material**. `m('#colour', { r, m, e, p: PAT.brick })` describes a surface; `PAT` patterns (tile, brick, wood, terrazzo, roof, windows, leaves, water and so on) are drawn in the shader and fade out with distance so that nothing shimmers. `Signs` packs all lettering into one texture. `makeOpaque`, `makeGlass`, `patch` give any material the same light, snow, style and night behaviour.

Shared dials `U`: `uNight` 0..1, `uSnow`, `uWet`, `uStyle` (0 museum miniature, 1 architect's model, 2 travel poster, 3 night blueprint), `uSleep` (parts of the station that are closed), `uTime`.

At night the hall and square glow from light pools in the shader; there are almost no real lights. That is why night costs nothing.

## Trains (`src/trains.js`, `src/trains/`)
Outside: one instanced draw call per kind of car and livery, near and far version. Windows are true interior mapping: a ray is traced into a virtual saloon, so you look into depth without geometry, with seated people in profile. The three nearest carriages within 13 m of an eye at platform height (`NEAR_IN`, `NEAR_MAX` in `src/trains.js`) are drawn with their real interior and their real riders instead (`fleet.shown`, passed to `crowd.update`; `fleet.plain = true` turns it off). The glass there is clear in front of you and mirrors the sky at a slant. Cost: 20 000 to 35 000 triangles a carriage in place of 10 000, plus its riders, and four draw calls for each kind; the first carriage of a kind costs a moment to build. The focused train changes to cut shells with full interiors built on first use, at the very coordinates the simulation walks people to (`carplans.js`); that shared plan is the most important idea in the trains. Paint, lettering and destination boards are vertex data and one atlas.

## People (`src/people.js`, `src/people/`)
One rig in the vertex shader, four levels of detail by height in screen pixels (`crowd.viewH`: a phone on its side has half the height), one draw call each. Everybody but the smallest throws the shadow of the next simpler body (`Shade` in `src/people.js`); bicycles and cars further away are simpler too. Joint angles are computed per visible person, stride length matches real speed, so feet do not slide. Look, clothes and luggage come from one number (`look`) and accessory bits. `crowd.skip(i, x, z)` hides somebody who blocks the camera.

## Light and picture (`src/render.js`)
HDR scene with multisampling, half-size ambient occlusion, blur pyramid used for both bloom and tilt-shift, then colour grade. One shadow map that follows the camera. **Quality** steps down by itself when whole seconds are slow and comes back when there is room (`src/quality.js`): pixels first, then the size of the shadow map, then how often it is drawn, then the shading in corners. A step up is a trial; if it does not hold, the next one waits twice as long. If the lowest step is no faster than the first (a phone saving power), everything is given back. `node tools/break/quality.mjs` tries it on make-believe phones.

## Big things in pieces (`src/tile.js`)
The buildings are merged and the trees instanced over hundreds of metres; one corner in sight, or in the shadow map, used to draw all of it. After building, `gather` joins neighbours that share a material and `tile` cuts everything standing into cells by density (the station up to 24,000 triangles a cell, the rest 30,000). Same picture, 15 to 25% fewer triangles, 20 to 90 more draw calls. Smaller cells save more triangles but cost calls: under 350 calls upright is the limit. `?whole` draws the old way. Gather only what never moves and is never hidden by itself.
`node tools/break/cost.cjs 412x915 [views=hall,cab] [games=driver:local]` lists triangles and calls by owner, picture and shadow apart.

## Built ahead (`src/chores.js`)
`chore(fn)`: what will be wanted soon and takes a moment (the inside of a carriage, a person close up) is built in small pieces while nobody watches closely: menu, card, dark screen (`E.quiet`), or a calm camera. Something needed now is `urgent`: still one piece at a time, and until it is ready the simple version stays in view.

## Style in words
Proportions close to real, slightly toy-like; faces simple; materials honest; warm low sun; navy, cream, coral and brass. The miniature look (shallow focus) fades when you come close. Interface: solid navy panels, cream text, the Overpass typeface (drawn after road and rail signs), coral only for the active thing.

## Performance rules
Merge, instance, share the material. No geometry or arrays made per frame. Cull what is behind the camera and simplify what is far. Measure `renderer.info` before and after. Transparent surfaces and shadows cost most on phones.

## Traps
- `renderer.info` counts only the last pass unless reset by hand.
- A material patched twice needs its own cache key.
- The first live frame can arrive with no time passed; every update must survive `dt = 0`.
- Hidden scenes still cost memory; prototypes hide the station with `E.away`.

**Faces in the shade.** The darkest skin tones once turned into a silhouette with two white eyes. The palette was lifted and skin gets a little light thrown back by the floor (`src/people/shader.js`). Look at people of every tone in the shade and at night after any change of light.

**Depth of field is off by default** (the owner's wish). `E.blur` turns it on (Settings, "Depth of field"); `E.dof` then sets its strength per view.

**Real riders in every train** (`fleet.all`, Settings "3D passengers in trains", on by default since the owner's phone has room): every carriage on screen within 170 m (scaled by zoom, at most 48) is drawn with its real interior and its real passengers, from above as well as at eye level. Off: only the three nearest at eye level, the rest painted on the glass. All interiors are built behind the loading picture (`fleet.prebuild`, about 1.5 s here). `iB.x = 1` marks a closed carriage, so that another train may be cut open beside it; carriages in front of an opened train keep the painted glass, because they are cut away. A busy platform costs about 0.65 million triangles and 40 draw calls more.
