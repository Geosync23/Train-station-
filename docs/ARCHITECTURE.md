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

## Games: taking part in the railway (`src/sim/jobs.js onward.js tickets.js life.js depot.js`)
Everything here works on the one running simulation. Nothing happens until it is called, and everything can be handed back at any moment. "s" are motion seconds (3 to a clock minute), distances metres, speeds m/s. `t` is a train from `sim.trains`, `i` an agent index.

### Finding a train and giving a scene time
- `sim.follow(query)` → train or null. `{ type, line, state, dir, at: 'platform'|'line'|'away'|'coming', arr: [min, max] s until arrival, dep: [min, max], pax: [..], full: [0..1], delay: [..] clock minutes, not: [trains], free: false (also trains somebody has taken), turn: true (also a turn whose train does not exist yet: returns the turn) }`. Each of type, line, state, dir may be a list. Short forms: `state: 'coming'` (inbound, not in yet), `state: 'depot'`, `full: true`, `late: true`, `turnaround: true` (prefer, do not insist).
- `sim.stage(t, { dwell, why, story })` → `{ until, late, why, scene(s, secs), extend(secs), release() }` or null. The stop lasts longer for a reason people are told. With `story: true` nothing is added until `scene(s)`, which takes `secs`, `s.stay` or `s.cap`. Also for a train that is still outside.
- Rails: rain and snow lower the grip a little for every train (`W.grip`); set `W.slip` (0.5..0.99) to decide it yourself, 0 or 1 gives it back to the weather.

### Jobs: `sim.jobs.take(kind, train | turn | place, opts)` → job or null (`sim.jobs.why` says why)
Every job: `ready` (can be worked on now), `state` (short text), `done`, `lost` (the train went away), `train`, `finish(result)`, `release()`. Give a turn to wait for its train. One job of a kind per train; different kinds may be held together. The usual member of staff stands aside and carries on from the present state after `release()`.
- `drive`: `set(power, brake)` 0..1, `stopNow()`, `horn()`, `setBack()` (ran past the mark by up to 32 m), `info()` → `{ v, limit, nextLimit: {v, dist, why}, signal: {dist, aspect}, stop: {name, dist, brakeAt, terminus}, doors, standing, dep, late, over, forced, power, brake }`. Counts `stops: [{name, err}]`, `missed`, `harsh`, `over`, `maxOver`, `guard`. The train protection stops it before a red signal and the buffers; doors open only when it stands at the mark (within 11 m).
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
Five sidings (z 80 to 100, buffers at x 226) fan into a lead (from x 372, z 90) that joins the S line's outward track at (562, 50); all curves have a radius of 110 m or more. `YARD`, `sidings[k] {edge, len, clear}`, `leadEdge` give the rails. The first S train of each day sleeps on siding 3 (index 2), in two halves, cold and dark (`t.cold`, `t.dark`, `t.split {at, gap}`, `t.state == 'depot'`, `t.go` = when it should leave). Its crew wakes it in the last 210 s; then it runs out, stops, changes ends and runs in to its platform.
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
