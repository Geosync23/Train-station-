# Games: how they are built
A **scene** is a short piece of real work (20 to 70 seconds) on a real train or place. A **game** is scenes held together by something: a shift, a mystery, money, a relationship. *Story of a Train* plays scenes from every group on one real train. So write each mini-game as a scene, then use it in your game too. Your game must still feel like a full game, not a list of scenes.

The bar: fun by itself; something to notice, something to work out, a decision with a price, handling with the hands, rules that grow; beautiful; truly happening in the station.

## Files
Yours: `src/play/<group>/*.js`, listed in `src/play/all.js` (one import line per group index). Shared kit (lead): `src/play/reg.js` (registry), `kit.js` (stage, host, input), `walk.js` (the figure, cameras, from-above view), `widgets.js`, `ui.js` (goal, clock, prompts, end card, menu, settings), `story.js` (Story of a Train).

## A scene
```js
import { scene } from '../reg.js';
scene({ id: 'disp_flag', group: 'platform', role: 'Dispatcher', name: 'Right away', line: 'Two hundred people, forty seconds',
  part: 'D', order: 88, weight: 1, key: true,      // where it belongs in a story, see the table
  ready: (c, K) => c.train.state == 'boarding',    // a story waits (fast-forward) until true
  gone: (c, K) => !c.train.atPlatform,             // too late, leave it out
  *play(c, K, H) {                                 // generator. return { score: 0..1, note: 'one short line' }
    const job = K.sim.jobs.take('dispatch', c.train);   // the real job is mine now
    const off = K.on({ update(dt) {}, camera(dt) { return true; }, tap(hit, x, y) {}, drag(dx, dy) {}, zoom(f) {}, clock: () => ['0:40', 'to departure', .5, false], bot(dt, skill) {} });
    try { yield 2; yield () => job.ready; const s = yield* K.w.needle({ ... }); return { score: s, note: 'Doors shut on nobody' }; }
    finally { job.release(); /* remove what you added */ } } });
```
`yield 2` waits two seconds of play, `yield () => test` waits for something, bare `yield` waits a frame, `yield* other()` runs another generator. Quitting calls `return()` on the generator, so **clean-up belongs in `finally`**; hooks from `K.on` are removed by the kit.
- `c` (context): `train` (live train or null), `turn` (its place in the timetable), `story` (true inside Story of a Train), plus whatever a game adds.
- `solo: true` keeps a scene out of stories; `key: true` always includes it; `cap: 60` most play-seconds a story waits before leaving it out.
- A scene works on any suitable train, by night and in snow, cleans up, and can be finished by the autopilot.

| part | order | what |
|---|---|---|
| `C` cold start, depot | 0–9 | wake the train, checks, couple, bring it to the platform |
| `A` arriving | 10 on board before arrival · 18 signal box · 24 driver brakes to the mark · 30 platform · 34 doors · 36 goodbye, helping hands · 40 barrier, lost property |
| `D` turnaround and leaving | 50 clean · 54 stock · 58 technician · 62 ticket office, help desk · 66 announcer · 70 passenger · 76 assistance · 80 crew change, cab set-up · 84 late runner · 88 dispatch · 92 signal out · 95 driver pulls away |
| `O` on the move | 100 first ticket check · 104 trolley · 108 trouble on board · 112 next stop |

## A game
```js
game({ id: 'conductor', group: 'crew', name: 'Conductor', line: 'Everybody has a ticket. Nearly.', pitch: 'Two or three sentences for the menu.', order: 1, go: 'Clock in', mins: 12,
  options: K => [{ id: 'shift1', name: 'First shift', text: 'Valid and expired', stars: 2, locked: false }],   // optional: days, levels
  *script(H, c, K) { const r = yield* H.play('cond_check', { train, rules }); ...; return { title, text, rows: [['Fines', '€120']], score }; } });
```
Groups (menu order): `story` Story of a Train · `pass` Passenger · `crew` On board · `drive` Driver · `signal` Signal box · `platform` Platform and station team · `depot` Depot · `manager` Station manager · `extra` Something else.

`H.play(id | def, ctx)` · `H.card(role, name, line)` · `H.idle(until, text)` (watch, then fast-forward, never over ten real seconds of nothing) · `H.results` · `H.total()`.

## The kit `K`
- `K.E` engine, `K.sim`, `K.W` (inner world of the simulation), `K.t` play time, `K.port` (upright?), `K.rng`.
- `K.me` the walking figure: `put(x,z,ry)`, `board(train,car,x,z)`, `go(x,z)` (generator), `x z ry train car`, `frozen`, `look`. `K.me.on` false means there is no figure in this game. View from above is offered wherever walking is used.
- `K.goal(title, line, target)`; target is a world point, an agent index or an object id, shown as a pin and an arrow at the edge of the screen.
- `K.spot({ at|agent|obj, r, label, go })` something nearby the big button can do. `K.say(who, text, secs)`, `K.phone(who, text, replies)` (generator, returns the chosen index), `K.ask({ who, text, opts: [{ t, s, r }] })` (generator), `K.toast(text)`, `K.teach(key, title, text)` (generator, once per player: explains a rule at the first mistake).
- `K.cam(o)`: fixed or moving shot `{ at:[x,y,z], yaw, pitch, dist, fov, snap }` or a function returning one. `K.eye({ pos:[x,y,z], look:[x,y,z], fov })`: a first-person or close-up camera. `K.seat(train, car, seat)`: from a passenger seat.
- `K.speed(n)`, `K.buzz(ms)`, `K.sfx(name)`, `K.save(key, value)`, `K.load(key)`, `K.set` settings (`invert`, `look`, `buzz`).
- Close-up stages: `K.table()` returns a small three.js scene with its own light drawn over (or in place of) the station, for desks, tools, trays and tickets: `{ scene, camera, grab({ objs, plane, onGrab, onMove, onDrop }), ray(x,y), close() }`. This is where most hands-on work happens. Panels alone are not a game: give each game its own signature mechanic.
- Widgets `K.w` (all return 0..1, all have an autopilot): `hold, needle, dial, slide, choose, sort, swipe, trace, tapmany`.

## The simulation gives you (`docs/ARCHITECTURE.md`, section Games)
`sim.jobs.take(kind, train|place, opts)`, `sim.follow(...)`, onward journeys past the map, tickets that tell the truth, passengers who remember.

## Rules for every game
- Nothing appears or vanishes in sight. Leave the simulation as the staff would have left it.
- No waiting longer than ten seconds for anything. The opening is your best minute.
- Works at 412x915 and 915x412, with thumbs; keys and mouse too.
- Invented names. Warm, dry humour. Short sentences.
- Test: autopilot, clumsy thumbs, leaving half way; look at real pictures of every scene in both shapes.

## What exists
| Game | Group | Files | State |
|---|---|---|---|
