# Clockwork station: how the pieces fit
Browser, ES modules, three.js 0.180 (`import * as THREE from 'three'`), bundled by `npm run build` into dist/. Target: high-end PHONE at 60fps, plus desktop. No network assets, no textures from files: everything procedural.
Shared, read first, do not edit without telling main: `src/layout.js` (station plan), `src/carplans.js` (train interiors), `src/network.js` (rails as arc-length paths, interlocking conflicts), `src/kit.js` (Builder, uber material, Signs).
Axes: +X out along tracks, y up, metres. Heading h: direction vector = (cos h, 0, -sin h) — i.e. rotation.y = h for an object whose front is local +x. PEOPLE face angle `ry`: local +z is forward, direction = (sin ry, cos ry) in (x,z), matching seat `ry` in layout/carplans.

## src/sim/index.js  → `createSim({seed}) → sim`   (pure JS, no DOM, no three; runs in node)
sim.step(dt): dt in MOTION seconds. Internally fixed 0.1s ticks for agents; trains integrated every tick. Clock: 1 motion second = CLOCK(=1/3) clock minute (a day = 72 real minutes at 1x). `sim.alpha` 0..1 interpolation fraction in the current tick.
sim.jump(week 0..51, day 0..6 Mon=0, minute 0..1439): rebuild that moment quickly (reset + warm-up so the hall is already busy) — must take < 1.5 s in node.
sim.time = {week, day, minute(float), date:{month,dom,label}, dayName, holiday|null, season, weather:{kind:'clear|cloud|rain|snow|fog', amount 0..1}, demandFactor}
sim.trains = [Train] active on the map: {id(stable int), type (key of consists), livery (string from consists), number:'ICX 412', name, line:'N|E|S', track, dir:'in|out', state:'approaching|holding|arriving|dwell|boarding|departing|line|stop', origin, dest, calls:[names], sched:{arr,dep}, est:{arr,dep}, delay(min), speed, path, s (front distance on path), doorOpen 0..1, doorSide +1|-1 (world-local z side of each car; per car in cars[i].doorSide), cars:[{kind, flip, x,y,z,h,pitch, px,py,pz,ph (previous tick), load (people aboard), cap, wcBusy, cafeSales, litter 0..1, temp}], pax (count), capacity, driver, conductor, cafeStaff names, energyKWh, revenue, punctuality log, next:{number,dest,dep} }
  Car i: local +x points along `h`; a flipped car (flip) has h already turned by PI so plan coordinates apply directly in the car frame: world = (x + lx*cos h + lz*sin h, y+CAR_FLOOR, z - lx*sin h + lz*cos h).
sim.agents: SoA, capacity sim.agents.MAX (≥3000): `n` high-water mark, alive[Uint8], state[Uint8] (sim.STATE names), x,y,z,ry + px,py,pz,pry (previous tick; world coords; when aboard they are CAR-LOCAL coords with y above car floor), train[Int16 = index into sim.trainSlots or -1], car[Int8], pose[Uint8] (sim.POSE: stand,walk,sit,sleep,lean,type(using a machine/laptop),phone,eat,play,read), speed, look[Uint32 seed bits], acc[Uint16 bitmask: 1 suitcase,2 backpack,4 briefcase/handbag,8 hat,16 long hair,32 dress/coat,64 headphones,128 coffee cup,256 uniform(staff),512 hi-vis,1024 child,2048 umbrella,4096 flowers, 8192 beard], role[Uint8: 0 passenger, 1 staff, 2 crew, 3 greeter], mood[Float32 0..1].
sim.trainSlots: array indexed by agents.train.
sim.getPerson(i) → rich plain object: name, pronoun-free bio line, age, role, purpose, home, trip{from,to,train,seat,class,ticketType,price,bought}, needs{energy,hunger,bladder,comfort,boredom} 0..1, mood, moodWhy[], wallet, spentToday, plan:[steps with done/current], log:[{t,text}], carrying[], state text ("Queueing for a flat white, 3rd in line").
sim.facilities[id] → live: {id,open,queue:[agent idx], serving, staff:[agent idx], sales, revenue, costs, served, avgWait, stock:{item:{name,qty,max,price,sold}}, faults, status text, log}
sim.objects also covers bins (fill 0..1), benches, gates {passed, denied, busy}, clocks: sim.objectInfo(id) → plain info object for ANY layout id (facility, bin, bench, gate, table, planter…).
sim.staff: summary by role {onDuty, needed, wagePerHour, morale}, sim.staffList. Roles: ticket clerk, barista, shopkeeper, cleaner, security, platform dispatcher, info, driver, conductor, café crew, maintenance.
sim.board(): next departures/arrivals [{time,est,number,type,dest,via,track,status,color}]
sim.interlocking: {routes:[{edge, trainId, state:'set|occupied'}], signals:[{id,x,y,z,h,aspect:'red|amber|green',edge}], blocks:[{line,dir,s0,s1,trainId}]}
sim.hold(trainId, bool), sim.setOpen(facilityId,bool)  → first interventions.
sim.stats: today: {arrivals, departures, passengersIn, passengersOut, ticketsSold, revenue:{tickets,food,retail,vending,lounge,lockers,onboard,...}, costs:{wages,energy,trackAccess,stock,maintenance,...}, onTimePct, avgDelay, missed, satisfaction, crowding, lost items, waste kg, energy kWh}, history arrays per 10 clock minutes: {t[],inStation[],onTrains[],revenue[],costs[],delay[],satisfaction[],queues[]}; flows: counts of people for a Sankey {street→hall, metro→hall, hall→tickets, …, platform→trains by line}; purposes, classes, moods histograms; trainGraph: recorded [{trainId,number,line,type,points:[[minute, distanceFromStation]]}] for a time–distance chart, plus `timetable` for the day.
sim.events: ring buffer [{t,text,kind,x,z,agent?,train?}] of small stories (missed train, lost teddy, pianist, proposal, reunion, spill, broken machine, fare dodger, delays with causes).
sim.year(): 52 × 7 × demand (0..1.6) with holiday names, theme per week; sim.forecast(week,day) → {hourly:[24], trains:[24], revenue, holiday}.
sim.population(): counts.

## src/trains.js → `class TrainFleet { constructor(scene, renderer) ; update(sim, alpha, dt, camera) ; setFocus(trainId|null, carIndex, mode:'iso'|'side'|null) ; pick(raycaster) → {trainId, car}|null ; previewGroup(type) }`
Exteriors instanced per car kind+livery; focused train swaps to cutaway cars with full interiors.
## src/people.js → `class Crowd { constructor(scene, max) ; update(sim, alpha, dt, camera, focus) ; pick(raycaster, camera) → agent index|-1 }`
One or two instanced draw calls, vertex-shader animated.

## Sim additions
Creation: `createSim({seed, extraSolids:[[x0,z0,x1,z1]], start:[week,day,minute]})`. `sim.time.clock` 'HH:MM', plus theme, timetable ('weekday|saturday|sunday'), sunrise, sunset. `sim.world` is the internal state (read only for tools). `sim.debug()` → {stuck, doubleBooked, nav}.
Getters `sim.staff` and `sim.interlocking` rebuild on every read: call them once per refresh, not per item. `sim.board(n)` → {departures, arrivals}. Call `sim.refreshStats()` before reading stats.purposes, classes, moods, ages, tickets. `sim.stateText(i)` is the one-line state only.
People: STATE.inside (14) means out of sight in the toilets, lounge or staff room: do not draw. U-Bahn travellers climb from (x-5, FLOOR-3) to the stair mouth. Small-station people live in world coordinates at |lateral| 5.7..8.5 with y = rail y + 1. Greeters have role 3.
Trains, extra fields: slot, tier, unit, reversed, atPlatform, doorSide, delayCauses:[{min,cause}], crew, cafe:{stock}, energyKWh. Trains appear and vanish with their cars beyond the ends of the line. At the terminus the car poses stay put and the train leaves with the last car leading.
`sim.cars` = active cars {id, x,z,h, px,pz,ph, y, kind 0..3 (hatchback, estate, van, small electric), color, len, plate, state:'driving in|barrier|looking|parking|parked|leaving|dropoff|pickup', bay, lot, owner (agent or -1 while away), ownerName, party, braking, ticketShown, paidUntil (minute of today), fine, arrived, returnAt (motion s), short}. The array object is stable, its contents change.
`sim.parking` = {lots:[{id:'P1|P2', name, free, total, barrierIn, barrierOut (0..1), revenue}], tariff:{perHour, dayMax, fine}, history:{t,P1,P2}, circling, fines}. objectInfo() takes lot ids, bay ids and 'car<id>'. getPerson().parkedCar = {id, bay, lot}. The car count follows a target curve per day type; arrivals and returns are real parties.
`sim.stats.staffByHour` = {roles, planned:{role:[24]}, actual:{role:[24] or null for hours not watched}, observedFrom}. `stats.trainGraph[].points` = [minute, metres from the terminus], complete from the start of the trip. `stats.history` before a jump is an estimate from the same timetable; after it, measured.
`sim.spills` = coffee on the floor {x,z}. Ledger categories added: parking, toilets, fines, compensation, leasing. New role: 'parking warden'. Ways in and out: metro, tram, taxi, street, car, dropoff. Event kinds added: parking, fine, platform, hold, sleep, found, fixed.
Checks: `node tools/simtest.mjs` runs all parts side by side; `node tools/simtest.mjs moments|sweep0..3|shows|day` runs one.

### Sim additions for games (off unless `createSim({ game })` is given)
`game` is a plain object of optional rules: `turns()`, `manual` (trains wait for `T.setRoute`, `T.send`), `late(turn)`, `closed(facId)`, `seat(s)`, `post(p)`, `ways`, `cars`, `gatePace`, `doorPace`, `pace(f)`, `weather(min)`, `solids`, `staffDoor`, `home`, `roam(x,z)`, `hook(kind, i, o)` with kinds aboard, missed, moved, gaveup, nothing, gone, departed, feel.
`sim.setGame(patch)`, `sim.addTurns(list)`, `sim.skip(minutes)`. `world.T`: `tryRoute / setRoute(train, track)`, `dropRoute(train)`, `trySend / send(train)` return `{ok}` or `{ok:false, why, by, route}`.

## Town: how it looks (`src/town/*`, `src/dress.js`)
Looks only; life is in the next section. Every position both sides need is in `src/town/plan.js` (pure data, also read by the simulation). Metres; pavement y = 1, carriageway about .85, depot cinders -.3, pond .88, canal and harbour -3.6.

| File | What |
|---|---|
| `index.js` | `Town`: builds all parts, seasons, `update(sim)`. Reads `sim.town.shops[id].open`, `.market`, `.noon`, `.swings`, `.lights`; each has a fallback by the clock |
| `quarter.js` | street, boulevard, Kornmarkt with stalls, park, forecourt planting, market hall |
| `districts.js` | blocks, villas, allotments, works, canal with lock, ring lane, scattered houses |
| `harbour.js` | basin west of the canal (x 156..207, z -116..-90): steps to sit on, storehouses, lifting bridge, boats; crane, tour boat and swans move (functions of time, not simulated) |
| `yard.js` | depot: `GROUND, RECT, TABLE, STALLS, HUT, BENCH`; `town.table.rotation.y` turns the turntable. Rails come from `src/sim/yard.js` |
| `throat.js` | ballast field between the lines: `bed()` is two flat boxes whose shader reads the distance to the nearest rail from a small table (rust, oil, weeds, puddles by `U.uWet`, snow beside the rails); `throat()` places huts, lamps, troughs, flowers and the old signal bridge only where `railDist` leaves room. `report.skipped` lists what found none |
| `edges.js` | where things end: grass creeping into the yard, canteen carriage, gardens, beer garden behind the market hall, orchards, sheep, windmill. `town.fringe.keep` lists circles no scattered house may stand in |
| `clock.js`, `fun.js` | noon ritual; fountains, carousel, chimney smoke, swings, crossing lights |
| `facade.js`, `plants.js`, `mats.js` | houses near and far; trees, hedges, flowers; materials, light pools, water |
| `../dress.js` | goods, menus and posters of the station shops, hanging baskets on the platforms. Nothing in it stands where people walk |

- **`aTag` in town meshes**: 0 plain; between 0 and 1 a home window (the number decides bedtime); 4 and 5 leaves, moved to the leaf material by `put()`; `10 + i` inside shop i; 34 to 36 shops nobody runs; 38 always lit; 40 lamps and lit signs, dark by day.
- **Ground**: `height()` in `world.js` presses the streets beside the station flat (they used to lie buried under the hill south of the canal), carves canal and harbour and sinks the depot. The terrain shader paints gravel round depot and throat with a ragged rim: the two boxes stand as numbers in that shader and must follow `RECT` and the ballast box. Meadow flowers are drawn there too.
- **Moving parts** are added to `town.group` directly, never to `parts`: what is in `parts` is merged and cut into tiles by the engine.
- **Lamps mirrored in water** are given to `waterMat(list)`; every entry costs on each water pixel, so keep the lists short.
- **Cost** (`tools/break/cost.cjs`, 412x915) after harbour and edges: whole 3102k triangles and 340 calls, town 2754k and 268, depot 1088k and 123; 5 to 9% more triangles than before them. Not measured: time per pixel of the ground shader on a real phone.

## Town life (`src/sim/town*.js`, drawn by `src/town/life.js` + `lifekit.js`)
Every position comes from `src/town/plan.js`. The town runs when `createSim` gets no `game`; `game.town` (true or false) decides otherwise. With the town off, people start at the old entrances as before.

| file | what |
|---|---|
| `town.js` | pavement graph and `T.send(i, toNode, finalSpot, cb)`, crossings and lights, who comes and goes by what (`wayOf`, `arrange`, `come`, `exitFor`, `out`), noon |
| `townroads.js` | timetable (tram 3 and 5 both ways, bus 12 and 27), trams, buses, stops, taxis and their rank |
| `townbikes.js` | 96 real slots; a bicycle stays until its owner comes back |
| `townfolk.js` | residents, shops with hours and takings, market (Wed and Sat 07:00 to 14:00), musician, dogs, ducks, swings |
| `townplaces.js` | harbour (steps, swans, fish rolls, cafe boat, houseboat), end of bus 12, beer garden with waiters, boules, depot canteen. At most about 115 people on top of the quarter; `goal` says how many by weather, hour and weekday |
| `cars.js` | the lanes. Buses and taxis are guests there (`C.guests`), so everybody keeps distance from everybody |

**An agent belongs to the town while `P[i].tw` is set.** Its act is `TOWN_ACT` (60), so arriving goes to `W.town.arrive`, thinking to `W.town.think`; `tw.mode` says what it is doing. Role 4 is a resident: not a passenger, not in the station's statistics. `T.joined(i)` hands an agent to the hall, `T.out(i, exit)` takes it back.

**`sim.town`**: `on, noon` (0..1 during the ritual, else null), `market, count, lights, crossings, trams, buses, taxis, stops, bikes, shops, dogs, ducks, swings, musician, board(n)`, `today {in, out` (people by way)`, late, takings, taxiFares, unjams, ghosts, gaveUp}`, `yesterday`. Everything that moves has `x z h` and `px pz ph` (previous tick) for the picture. `sim.getPerson(i).travel = { came, home }`. `sim.objectInfo(id)` knows `tram…`, `bus…`, `taxi…`, `bike…`, `dog…`, `duck…`, `musician`, shops, benches, tables, stalls, stops (`stop-north` …), `rank`, `rack-north`, `rack-south`.

**Places further out.** Seats and paths are `places` at the end of `plan.js`. A seat with `sink` is an edge to sit on: the agent is lowered by that much once seated. Bus 12 that leaves the station comes to the harbour 18 s later as `sim.town.harbourBus`, with the same driver; it is not in `sim.town.buses` and does not use the lanes of `cars.js`. One traveller in ten on foot goes by the harbour in good weather, or comes from there with a train to catch (`way`, `linger`).

**Clothes by trade.** `sim.agents.trade[i]` (0 none, 1 baker, 2 barista, 3 grocer, 4 florist, 5 pharmacist, 6 waiter, 7 bookseller, 8 cook) picks a row of `TRADES` in `people.js`; the apron is drawn by the shader (bit 4194304). Ticket office, information and platform staff keep the railway uniform.

**Traffic cannot stop for good.** `c.by` is whoever a vehicle stands behind: the one in front, the owner of a reserved junction, somebody alongside when it wants to pull out. A ring of those is a gridlock; a queue at a light is not one. `unjam()` in `cars.js` gives one of the ring right of way after 25 s (`today.unjams`) and lets it drive slowly through the others after 45 s (`today.ghosts`). `c.merge`: 1 asks to be let out, 2 is on its way out, and nobody behind its middle may move up beside it. Without that rule a bus leaving the bay and a taxi swinging into the rank crossed each other and the whole street died in the evening.

**Waiting.** After 18 s any line will do, after 45 s (a quarter of an hour) people walk (`today.gaveUp`). A stop takes about 20 people, counting those still walking to it (`R.heading`); the rest go by U-Bahn.

**Traps.**
- 1 s of the simulation is a third of a clock minute. "15 minutes" is 45.
- `agents.MAX` (motion.js) is 6144; the picture takes its size from it. Never write a second number.
- Plan service hours with the time of the ride (`at`), not with the time of planning, or nobody comes by tram in the morning.
- A person who is left behind by a party must notice it themselves (`lost` in `joinTaxi`).
- Instanced colour: only faces with tag 7 in `lifekit.js` take it; 5 is window glass, 6 the inside of a door.

**Tests.** `node tools/simtest.mjs town` runs two days: vehicles apart, nobody forgotten, all counters agree with real people, the town does not empty. The same checks run inside every other part.

**Crossings.** Pedestrian lights run a 29 s round. At the tram tracks people yield, but after 14 s of waiting trams that can still brake stop for them (`c.since`, `c.open`).

**Measured** (week 20 or 21, seed 7). A Tuesday brings about 880 people on foot, 730 by tram, 330 by bus, 230 by taxi and 145 by bicycle; the others come by U-Bahn and car. Two days: no gridlock, about 25 people a day give up waiting. Cost is about 1.8 times that of the station without a town (30 against 16 ms of processor time per simulated second in the morning rush, on a loaded machine), a jump takes under a second. Missed trains on a full Wednesday: 270 with the town, 203 before; satisfaction .72 against .73.

## Games: taking part in the railway (`src/sim/jobs.js onward.js tickets.js life.js depot.js`)
Everything here works on the one running simulation. Nothing happens until it is called, and everything can be handed back at any moment. "s" are motion seconds (3 to a clock minute), distances metres, speeds m/s. `t` is a train from `sim.trains`, `i` an agent index.

### Finding a train and giving a scene time
- `sim.follow(query)` → train or null. `{ type, line, state, dir, at: 'platform'|'line'|'away'|'coming', arr: [min, max] s until arrival, dep: [min, max], pax: [..], full: [0..1], delay: [..] clock minutes, not: [trains], free: false (also trains somebody has taken), turn: true (also a turn whose train does not exist yet: returns the turn) }`. Each of type, line, state, dir may be a list. Short forms: `state: 'coming'` (inbound, not in yet), `state: 'depot'`, `full: true`, `late: true`, `turnaround: true` (prefer, do not insist).
- `sim.stage(t, { dwell, why, story })` → `{ until, late, why, scene(s, secs), extend(secs), release() }` or null. The stop lasts longer for a reason people are told. Also for a train that is still outside.
  - With `story: true` the train gets a long stand BY TIMETABLE instead: departure (`turn.dep`, `out.sched`, boards) moves ahead of time, trains that wanted the platform go to another one, its passengers come aboard and the few who cannot make it are rebooked calmly. Nobody is late. `scene(s)`: for `s.order` 84 to 95 the departure is `s.lead` s away (default 45, at 95: 15; up to 30 more to find a minute in which the way out is free); for any other scene at least `s.stay` or `s.cap` + 75 s, and it keeps moving while the scene lasts. Between two scenes the train waits up to 8 s with its doors shut, and opens them again if the next scene needs them. A red signal while the dispatcher job is held moves the time too. In the depot, scenes of `part: 'C'` hold it, the next scene sends it off. `release()`: it leaves in 25 s, or at its original time if that is later. Handle: `{ until, late, why, orig, over, scene, extend, release }`.
- Rails: rain and snow lower the grip a little for every train (`W.grip`); set `W.slip` (0.5..0.99) to decide it yourself, 0 or 1 gives it back to the weather.

### Jobs: `sim.jobs.take(kind, train | turn | place, opts)` → job or null (`sim.jobs.why` says why)
Every job: `ready` (can be worked on now), `state` (short text), `done`, `lost` (the train went away), `train`, `finish(result)`, `release()`. Give a turn to wait for its train. One job of a kind per train; different kinds may be held together. The usual member of staff stands aside and carries on from the present state after `release()`.
- `drive`: `set(power, brake)` 0..1, `stopNow()`, `horn()`, `setBack()` (ran past the mark by up to 32 m), `info()` → `{ v, limit, nextLimit: {v, dist, why}, signal: {dist, aspect}, stop: {name, dist, brakeAt, terminus}, doors, standing, dep, late, over, forced, power, brake }`. Counts `stops: [{name, err}]`, `missed`, `harsh`, `over`, `maxOver`, `guard`. From the depot the train has to change ends once: it waits for `changeEnds()` if you took the job with `{ waitEnds: true }`. The train protection stops it before a red signal and the buffers; doors open only when it stands at the mark (within 11 m).
- `dispatch`: `secs` (to departure), `state` 'arriving' 'doors open' 'doors closing' 'doors shut' 'gone', `runners()` → `[{agent, name, secs, running, x, z}]`, `doors()`, `whistle()`, `close()` → `{ok, left, caught}`, `open()`, `signalClear()`, `go({force})` → `{ok, why: 'doors'|'someone in the door'|'signal'|'early', late, left}`. Works at small stops too. If something is `caught`, open again before `go()`.
- `tickets` (also `night`): `people({car, unchecked})`, `enter(car, x, dirn)` when the player walks into a car (some people make themselves scarce), `ticket(i)`, `ask(i, q)`, `decide(i, what)`. Counts `checked found wrongly let money`. `night` adds `berths()`.
- `trolley`: `stock`, `car(k)` → `[{agent, item, second, pay, text, hint}]`, `wants(i)`, `sell(i, item, {price, gift})`.
- `clean`: train or `'all'` (the station list): `items()`, `do(id)`, `found()` (things left behind). `stock`: train or facility id: `list()`, `forecast()`, `load(name, n)`.
- `signal`: `'S'`, `['N','E']` or `'all'`: `list()`, `setRoute(t, track)`, `tryRoute(t, track)`, `clearOut(t)`, `cancel(t)`, `platform(turn, track)`, `hold(t, on)`, `blocks()`.
- `announce`: `pending()` (changes people do not know), `say('platform', {run, track})`, `'delay' {run, min}`, `'last' {run}`, `'spread' {run, part}`, `'calm' {track}`, `'lost' {what}`. While taken, people go to the platform they were told, right or wrong.
- `help`: facility id (`'info'`, a ticket office): `next()` → `{agent, name, text, options, right}`, `answer(agent, k)`.
- `assist`: train or null: `requests()`, `call('ramp'|'arm'|'child')`, `start(r)`, `help(r, score)`. `gate`: platform index: `queue()`, `ticket`, `ask`, `pass(i, {how})`.
- `repair`: train or `'all'`: `faults()`, `fix(id, score)`.
- `prepare`: a train asleep in the depot: `steps` `[{id, name, at, done}]` (battery first, then lights heating lamps doors brakes), `do(id, score)`, `secs` until it should leave. `couple`: `gap` in metres, `set(v)` 0..2.5 m/s, `v`, `at` (place of the gap), afterwards `coupled`, `bump` (0 = gentle, up to .55 m/s).
- `shunt`: `take('shunt', null, { rows: { 0: ['h_coach', 'n_seat'], 1: ['h_tea'] }, loco: 4, goal: { 3: ['n_seat'] } })` (all optional; rows are listed from the buffers): `set(power -1..1, brake 0..1)`, `points(siding)` (only when everything is out on the lead: `canThrow()`), `uncouple(n)` leaves the n cars nearest the buffers, coupling happens by touching. Reads `rows() coupled() cars() loco() siding gap() room(k) east() hit bumps moves stopped solved()`.

### The depot: `sim.depot` and `src/sim/yard.js`
Five sidings (z 80 to 100, buffers at x 226) fan into a lead (from x 372, z 90) that joins the S line's outward track at (562, 50); all curves have a radius of 110 m or more. `YARD`, `sidings[k] {edge, len, clear}`, `leadEdge` give the rails. The first S train of each day sleeps on siding 3 (index 2), in two halves, cold and dark (`t.cold`, `t.dark`, `t.split {at, gap}`, `t.state == 'depot'`, `t.go` = when it should leave). In the evening the last S train (`turn.home`, no passengers out) runs back to that siding (`t.stabled`) and is the same unit next morning. Its crew wakes it in the last 210 s; then it runs out, stops, changes ends and runs in to its platform.
- `sim.depot.next()` → `{ turn, train, leaves, minute, secs }` for the first train of the day. It exists from 11 minutes of play before it leaves: to begin a story with it, jump to `minute - 80` or so.
- `sim.depot.spare({ secs, load })` → a sleeping train for an extra S service, at any time of day (null if the depot is full).
- `sim.depot.extra`: the standing carriages and the shunting engine as train-like objects of one car each, for drawing.

### Tickets, people, memory
- `sim.ticket(i)` → `{ date: {label, name}, train ('any' or a number), bound, from, to, class, seat: {car, seat}|null, name|null, age: 'child'|'adult'|'senior', discount, railcard: {kind, name, until, valid}|null, type, medium: 'paper'|'phone'|'card', until, price, boughtWhere, boughtWhen, serial, conditions: [], looks }`, `{ none: true }`, or null (not a passenger).
- `sim.truth(i)` → `{ ok, reason, intent: 'honest'|'careless'|'cheat', clues: [], why, story, goodStory, owes, borrowedFrom, payer }`. Reasons: `day train seat short class card nocard expired overage borrowed forged screenshot none`.
- `sim.askTicket(i, q)`, q one of `ticket from to name age card when where why neighbour` → `{ text, tell: 'calm'|'nervous'|'vague'|'helpful', agent, saw? }`.
- `sim.people.decide(i, what, {train, by})` with `ok warn sell excess fine report move` → `{ ok, right, wrongTicket, reason, intent, harsh, lenient, paid, text }`. Money, mood, neighbours and memory follow.
- `sim.people.make(i, { what, why })` turns a real passenger into a case (`none day train beyond class seat card_missing card_expired borrowed forged screenshot overage ok`; `mistake trick luck`) → false if it does not fit.
- `sim.people.remember(i, who, what, feel)`; `person.memory` = `[{day, t, who, what, feel}]`. A person is known by `person.seed`. Commuters and students who remember something come back later (`person.regular`), also after `sim.jump`; `save()` and `load(list)` for a game's own store.

- `sim.people.schoolClass(t, { kids: 14, adults: 2 })` → `{ teacher, adults, kids, car }` or null: a class takes neighbouring seats in a train that is boarding, to the end of its line. The teacher's ticket has `type: 'group ticket', group: { kids, adults }`; everybody else's reads `{ covered: { agent, name } }`.

### Life on board: `sim.life`
`happen(t, 'unwell'|'explore'|'sleeper'|'quarrel')` → event `{agent, name, text, options?, ...}` or null, `now(t)`, `settle(event, how)`; `knock(t, car)` empties an occupied toilet; `leftBehind(t)`, `faults(t)`, `breakDown(t, kind)`, `mend(t, fault, score)`, `berths(t)`, `wears(i)`.

### Onward: beyond the edge of the map (`sim.onward`)
- `keep(t, { why, legs })` → truthy: the train does not vanish. `legs: 1` out and stay at the last stop, `2` out and home again as the unit's next real service (default), `3` for an arriving train: in, out and home. About 5 to 6 minutes out and 6 home. `release(t)`: out of sight it ends quietly, on the map it goes on as usual.
- `meet(turn, minutes)` → `{ turn, train, ready, at, cancel() }`: a planned inbound train, that many minutes of play before arrival, full of its real passengers.
- `t.away` = null on the map, else `{ line, dir, d, stops: [{name, d, len, side, last}], end, limits: [{d0, d1, v, why}], signals: [{d, dir, aspect}], next, cross }` with `d` metres past the edge. `info(line)`, `list()`.

## Ride: being in a train (`src/ride/*`)
Eyes inside the real trains. Nothing here changes the simulation; it only reads it.
- `cabView(E, train)` and `seatView(E, train, car?, seat?)` (`index.js`; also `E.ride` inside the engine). Each frame `v.update(dt)` places the camera, so use it as `E.camera` and return true. `v.look(dx, dy)` turns the head, `v.turnTo(yaw, pitch)` in degrees from straight ahead of the car (right is positive), `v.zoomBy(f)`, `v.close()` puts everything back (field of view, focus, depth of field, weather).
- **Seat** (`seat.js`): `seat` is an index into `plan.spots`. Without it a window seat with somebody opposite and nobody beside is chosen. `v.leanTo(-1..1)`. Upright the eye sits back towards the aisle and looks along the car, so that the window has an edge.
- **Cab** (`cab.js`, desks in `desks.js`): `v.set({ power, brake, wiper, horn, lights, ... })`, `v.get()`, `v.pick(ray)` returns the control under a finger, `v.handle(name)`, `v.pull`, `v.press`, `v.onControl(fn)`, `v.info()` what the instruments show. A handle that nobody holds follows the real train. The arms are placed every frame from the wrist to the shoulder. On an upright phone the cab is built with a taller windscreen (`TALL` in `desks.js`) and the eye sits further back; both are decided when the view opens.
- **Ahead** (`ahead.js`): `signalsAhead(t, n)`, `limitAt`, `nextLimit`, `nextStop`: metres from the front of the train.
- **Glass** (`pane.js`): `Pane` rain, snow, wipers; `Fall` rain and snow in the air; `Mirror` the lit car in the dark window (a second picture at half size every second frame, only at night, not at low quality).
- **Beyond the map** (`country.js`, things in `things.js`): `E.land`. Takes over when the train being watched is more than a metre past the end of its line. Then `LAND.on` (in `trains/pose.js`) is true, the valley is hidden and `E.away` is set. The simulated track out there is dead straight; `LAND.bend` curves it for the picture, and `carPose` applies that to every train. `Plan` lays out sections (forest, village, hills, river, lake, fields, tunnel) from a fixed seed; the places where the simulation slows trains (`onward.js`) are fixed in `MUST`. If `FAR` changes there, change `MUST` too. The change of scene happens inside the tunnel at the end of each line.
- **Beside the track** (`lineside.js`): signals and speed boards from `sim.interlocking.signals`, `train.away.signals` and the limits. A stretch locked for a train shows green to that train.
- **Nobody hidden** (`see()` in `src/play/pass/lib.js`, `uSeeA`/`uSeeB` in `kit.js`): the same for people a game must not lose from sight, seen from above. Give two points on the floor and a radius every frame; crowns, roofs and signs over them are left out. `see(null)` at the end.
- **Opened where it stands** (`peel.js`, shader in `kit.js`): in the angled cutaway, anything standing in the line of sight to the train is left out above platform height. Every material made with `patch()` or `Signs` takes part; for a plain material call `peelable(mat)`. People are not left out.
- **Walking** (`stand.js`): `canStand(car or kind, x, z)`, `nearest(...)`, `path(car, x0, z0, x1, z1)`, all car-local metres. Free space is worked out from the car plans, and pockets nobody can leave count as blocked. Check with `node tools/standtest.mjs [kind]`.
- **Depot** (`src/trains.js`): `sim.depot.extra` (standing carriages, the shunting engine `y_shunter`, modelled in `trains/shunter.js`) is drawn with the timetable trains but cannot be picked unless `fleet.pickYard = true`. `t.dark` puts out windows, saloon, headlights and cab screens; when it goes false the lamps flicker and stay on. In the shaders this is the size of `iB.w` (.5 dark, 1 lit; its sign is the cut side).
- Pictures: `tools/ride.cjs` (test page `tools/ride-page.js`).

## Manager: running the station (`src/play/manager/*`)
One evening at the desk, one day in the real simulation, again and again. `sa.mgr.camp` and `sa.mgr.free` hold the two saves.
- **`core.js`** `Boss(M)`: every rule, no page, no simulation. `M` (from `fresh('camp' | 'free')`) is the save and plain JSON. Evening: `clashes`, `threads` (a train that leaves comes back as another), `links` (connections), `add`, `tidy`, `talk/push/agree` (contracts), `advice`, `stuck` (what is missing for the next chapter and the way out), `why` (what changed and the causes). Day: `morning`, `calls`, `reply`, `evening`.
- **`data.js`**: companies, parts of the building (`MODS`), teams, calls, evening events, chapters, the finale.
- **`live.js`** `Live(boss, sim)`: gives the plan to the simulation as its timetable, closes what sleeps, and counts. Nothing is estimated: punctuality, missed trains, connections, moods and their reasons, shop sales and queues all come from the simulated trains and people. Each delay keeps its cause and the train that caused it. `stop()` hands everything back.
- **`plan.js`** the timetable you touch (canvas; also the moving strip by day). **`scene.js`** the decisions in 3D: sleeping parts under sheets, a ribbon on the chosen track, red rings at a clash, arcs for connections. **`ui.js`** the desk and the day strip. **`index.js`** scene `mgr_day`, game `manager`, chapters, the ending. **`bot.js`** five test players.
- **The pattern**: two hours, repeated from 06:00 to 22:00. A stand blocks its track from 16 minutes before arrival to 9 after departure. Two trains on one line need 22 minutes between them (14 on the fast line). Measured in the simulation: the north and south lines carry five trains in two hours only in a perfect rhythm, four in comfort; the fast line eight and six. One more, and the delays never drain.
- **Changing trains** takes 18 minutes on the same platform, about 44 plus twice the platforms in between across the hall.
- **The clock of the campaign**: every chapter has `days` (its last day), `need` (trains promised to the town, also a fifth part of the daily score) and `hours` (blocks of two hours the station is open: the first chapters have short days). `left()`, `late()`; once in a campaign `plead()` buys two more days, after that the ministry signs and the chapter starts again from `M.back`. `on` in EVENTS: questions that come on a fixed evening (the roof, the bus, the cold); what is not paid for stays as `M.flags`.
- **Neglect**: rails wear by the train; below 60% they rattle, below `BAR` (40%) the track stays closed and its trains do not run.
- **Time**: "Next" runs at 16 times (20 on short days) and slows down for a question or an open train card.
- **Money**: the companies pay less for late trains (60% of the fee over 5 minutes, 25% over 15) and the town's grant follows punctuality (all of it from 80% on time, a tenth at 35%). Without that, careless play got rich.
- **Simulation hooks** (only while the game runs, `W.G`): `track(n, t)` may a train stand here; `T.moveTo(unit, n)` moves a booked train; `X.transfer(i, to)` and `W.G.change` choose a connection; the feel hook passes the reason. `setGame(null)` clears them.
- **Tests**: `tools/play-manager-sim.mjs` whole campaigns without a picture, `tools/play-manager-touch.cjs` real touches in the page (see TESTING.md).
