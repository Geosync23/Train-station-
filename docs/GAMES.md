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
- `alike: 'face'`: scenes with the same word never appear together in one story.
- `bad: true`: drawn first on a bad day. What a scene leaves for the next one is in `LINKS` in `story.js` (a sentence on the next card and a real change of mood); scenes read `c.trail[id]` (score, note and whatever else they returned).
- `kinds: ['bad']`: only in these kinds of story (`arrival`, `turnaround`, `quick`, `first`, `bad`).
- `types: ['night']`: only for these kinds of train. `pax: 9`: only with at least so many people aboard.
- `solo: true` keeps a scene out of stories; `key: true` always includes it; `cap: 60` most play-seconds a story waits before leaving it out.
- A scene works on any suitable train, by night and in snow, cleans up, and can be finished by the autopilot.

| part | order | what |
|---|---|---|
| `C` cold start, depot | 0–9 | wake the train, checks, couple, bring it to the platform |
| `A` arriving | 10 on board before arrival · 18 signal box · 24 driver brakes to the mark · 30 platform · 34 doors · 36 goodbye, helping hands · 40 barrier, lost property |
| `D` turnaround and leaving | 50 clean · 54 stock · 58 technician · 62 ticket office, help desk · 66 announcer · 70 passenger · 76 assistance · 80 crew change, cab set-up · 84 late runner · 86 signal out · 88 dispatch · 95 driver pulls away |
| `O` on the move | 100 first ticket check · 104 trolley · 108 trouble on board · 112 next stop |

## A game
```js
game({ id: 'conductor', group: 'crew', name: 'Conductor', line: 'Everybody has a ticket. Nearly.', pitch: 'Two or three sentences for the menu.', order: 1, go: 'Clock in', mins: 12,
  options: K => [{ id: 'shift1', name: 'First shift', text: 'Valid and expired', stars: 2, locked: false }],   // optional: days, levels
  *script(H, c, K) { const r = yield* H.play('cond_check', { train, rules }); ...; return { title, text, rows: [['Fines', '€120']], score }; } });
```
**The main menu** (`src/play/menu.js`, words in `src/play/guide.js`): home (watch, play, once more, how it works, settings) as a split-flap board over the live station; *Watch* offers moments of the year, *Play* asks what one feels like doing (`MOODS`) and leads to the games; every game has a sheet with three steps (`STEPS`: pictogram and sentence), its levels and the start button. **A new game needs an entry in `MOODS` and in `STEPS`.** `?home` shows the menu in test mode, `play.menu('home' | 'play' | 'watch' | 'how:0' | 'mood:think' | 'set')` opens a page.

Extras for a game's menu page: `first` (option chosen at first), `extra(K)` returns HTML, buttons in it with `data-q="x"` call `act('x', K)`. End card: `next: { id, option, label }` offers the next level; `quiet: true` leaves out the card (the game showed its own).

Test: `node tools/play.cjs <game[:option]|scene> 412x915 shots/x_ "" t=1035` lets the autopilot play and takes a picture at every change of scene (`quit=9` leaves after nine seconds, `skill=.4` plays badly, `skill=none` does nothing). `src/play/selftest.js` (`_kit`) shows every part of the kit in use.

Groups (menu order): `story` Story of a Train · `pass` Passenger · `crew` On board · `drive` Driver · `signal` Signal box · `platform` Platform and station team · `depot` Depot · `manager` Station manager · `extra` Something else.

`H.play(id | def, ctx)` · `H.card(role, name, line)` · `H.idle(until, text)` (watch, then fast-forward, never over ten real seconds of nothing) · `H.results` · `H.total()`.

## The kit `K`
- `K.E` engine, `K.sim`, `K.W` (inner world of the simulation), `K.t` play time, `K.port` (upright?), `K.rng`.
- `K.figure(look?)` puts a walking figure into the world and returns it (`K.noFigure()` removes it; the kit removes it when the game ends). `K.me` is that figure: `put(x,z,ry)`, `board(train,car,x,z)`, `go(x,z)` (generator), `x z ry train car`, `frozen`, `look`. `K.me.on` false means there is no figure in this game. View from above is offered wherever walking is used.
- `K.on({ all: true, down, move, up })`: the game follows every finger itself (id is the last argument), no pinch or drag from the kit.
- `K.goal(title, line, target)`; target is a world point, an agent index or an object id, shown as a pin and an arrow at the edge of the screen.
- `K.spot({ at|agent|obj, r, label, go })` something nearby the big button can do. `K.say(who, text, secs)`, `K.phone(who, text, replies)` (generator, returns the chosen index), `K.ask({ who, text, opts: [{ t, s, r }] })` (generator), `K.toast(text)`, `K.teach(key, title, text)` (generator, once per player: explains a rule at the first mistake).
- Seen from above: hold a finger and the figure walks towards it, round obstacles. `K.me.top` limits the speed, `K.me.aDist` is the height, `K.me.aOff = {x,z}` moves the picture off the figure (used to keep a line of children in view; set it to null afterwards). A shot set with `K.cam` lies over the walking camera until `K.cam(null)`.
- `K.cam(o)`: fixed or moving shot `{ at:[x,y,z], yaw, pitch, dist, fov, snap }` or a function returning one. `K.eye({ pos:[x,y,z], look:[x,y,z], fov })`: a first-person or close-up camera. `K.seat(train, car, seat)`: from a passenger seat.
- `K.view(v)` / `K.cab(train)` / `K.seat(train, car, seat)`: views from `src/ride`, return `{ view, close() }`; dragging looks around with the player's settings.
- `K.talk(who, text)` (generator, waits for a tap), `K.fade(fn, text)` (generator: dark, do fn, light), `K.fork(generator)` runs beside the scene, `K.keep = [agents]` people the walking camera must not hide, `K.bot` is `{ skill }` while the autopilot plays.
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
| Story of a Train | story | `src/play/story.js` | five kinds, three to ten jobs each; links between the jobs |
| Under the clock | pass | `src/play/pass/clock.js`, `chess.js` | three people to find by what they see; design in docs/games/passenger.md |
| Two by two | pass | `src/play/pass/class.js` | a line of eight children, out and back again |
| The cake | pass | `src/play/pass/cake.js` | a case with a bad wheel, three connections |
| Conductor | crew | `src/play/crew/conductor.js`, `shift.js`, `cases.js`, `adapter.js`, `desk.js`, `art.js`, `person.js` | eight shifts and any train; scenes `cond_check`, `cond_trouble`; design in docs/games/conductor.md |
| Trolley | crew | `src/play/crew/trolley.js` | three levels; scene `cond_trolley` |
| Night attendant | crew | `src/play/crew/night.js` | three nights; scene `cond_night` |
| (short scenes) | pass | `src/play/pass/scenes.js` | `pass_meet`, `pass_case`, `pass_run` |
| (arrivals, bad day) | platform | `src/play/arrive/` | `arr_gates`, `arr_left`, `arr_crowd` (`bad: true`); design in docs/games/arrive.md |
| Earworm | extra | `src/play/extra/tune.js` | you are a tune: four levels; design in docs/games/extra.md |
| Station manager | manager | `src/play/manager/` | campaign `camp` (six chapters, an ending) and `free` (everything open); scene `mgr_day`; how it works in ARCHITECTURE.md, Manager |
| Nobody noticed (driver) | drive | `src/play/drive/` | six shifts and an open cab; scenes `drive_in`, `drive_out`; design in docs/games/driver.md |
| Dispatcher | platform | `src/play/platform/dispatch.js`, `hands.js` | five shifts; scene `plat_dispatch`; design in docs/games/platform.md |
| Help desk | platform | `src/play/platform/desk.js`, `wood.js`, `ask.js`, `doodle.js` | four shifts; scene `desk_ask` |
| Announcer | platform | `src/play/platform/announce.js` | four shifts; scene `desk_announce` |
| (short scene) | platform | `src/play/platform/meet.js` | `plat_meet`, the face in the crowd |
| Signal box | signal | `src/play/signal/` | six levels, open shift, telephone, automatic box; scenes `sig_in`, `sig_out`; design in docs/games/signal.md |
| Shunter | depot | `src/play/depot/shunter.js`, `yard.js` (rules, solver) | four shifts; design in docs/games/depot.md |
| Technician | depot | `src/play/depot/tech.js`, `bench.js`, `fault.js` | five cases; scene `tech` |
| Night shift | depot | `src/play/depot/night.js` | three nights; scenes `wake`, `halves` |
