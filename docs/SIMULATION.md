# How the simulation thinks
Plain JavaScript in `src/sim/`, no page and no three.js, so it runs in node. Data shapes are in `ARCHITECTURE.md`; this is the why and the how.

## Time
- **Motion seconds** drive everything that moves. One motion second is a third of a clock minute (`CLOCK = 1/3`), so a day lasts 72 real minutes at normal speed, and people still walk at walking pace. A train that stands 20 clock minutes stands 60 real seconds. Always say which clock you mean.
- Fixed ticks of 0.1 s. The page draws between ticks with `sim.alpha`; that is why agents and cars keep previous positions (`px, py, pz, ph`).
- `sim.jump(week, day, minute)` rebuilds any moment of the year in about a second: resets, puts trains where the plan has them, fills them, scatters people in the hall, warms up. History before the jump is an estimate from the same timetable; after it, it is measured.
- Same seed, same actions, same day. Random choices go through `Rng` or `hash(seed, id, k)`, never `Math.random`.

## A day
1. `calendar.js` says what kind of day it is: holiday, season, weather, football, demand by hour.
2. `timetable.js` lays a clock-face pattern per line (weekday, Saturday, Sunday), finds a platform and a free path through the station throat, and joins each arrival with a later departure of the same unit: a **turn** (`{ in, out, track, arr, dep, unit }`).
3. `pax.js` books people on trains according to demand and gives each a home, a purpose, a ticket, a seat, a wallet, needs and a list of errands with time to spare. They arrive by a means of transport early enough, or not quite.
4. `staff.js` fills posts by shift; an empty post means a closed counter and a longer queue.

## A train
Path = line edge + throat curve + platform edge, one continuous distance `s` of its front. Lines are cut into block sections, each with one owner; throat curves that cross exclude each other (`conflicts`). `authority()` reserves sections ahead of the braking curve and releases them behind the last car. The speed controller obeys limits, stops and the end of authority; the planner uses the same controller, so planned times are possible times. States: line, approaching, holding, arriving, dwell, boarding, departing, stop. At the terminus the car poses stay and the train leaves with the other end in front (`reversed`), so a car keeps its place and its people.

## People
Structure of arrays for whatever moves (`motion.js`), plain objects for whoever they are (`world.M.P[i]`). Station: distance fields on a 1 m grid, one per destination, over a 0.25 m map of what is solid; on top a light push between neighbours. On board: positions are car-local, moving along the aisle from spot to spot (`carplans.js`), so anybody can be drawn in the right seat of a moving train at no extra cost. Needs grow, plans change: hungry people buy something if there is time, late people run, people who miss a train rebook, grumble or give up. Every thought and event is logged with its clock time, which is what the person card shows.

## Money and counting
Every euro is one ledger transaction (`stats.js`): tickets, food, shops, vending, parking, fines, wages, energy, track access, stock, repairs. Every movement through a door is counted for the flow picture. A typical weekday: about 100 trains in and 100 out, some 250 people miss a train, profit about 42,000; some Saturdays lose money.

## Known sizes
2,000 to 2,900 people at rush hour before the town was added. `agents.MAX` and the renderer limit must be raised together.

## Tuning without breaking it
Change one thing, run `node tools/simtest.mjs` (all parts at once): it checks jumps to many moments, stuck people and trains, double bookings, whole days and special events. Watch missed trains, satisfaction and queue times; they react to almost everything.

## Rules for games
Extra rules are switched on per game and are off by default (`game` hooks, jobs). A game may borrow a person: they keep their identity and are returned to their plan.
