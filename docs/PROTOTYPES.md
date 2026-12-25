# Three prototypes on one living station
Each prototype is a separate page, built by one owner, on `src/engine.js`. The sandbox (`src/main.js`, `index.html`) stays exactly as it is.

| key | game | owner |
|---|---|---|
| `line` | LINE BY LINE: the hybrid. Dispatcher + Stationmaster + All Aboard | sim worker |
| `coo` | COO: you manage the pigeons in the glass roof | works worker |
| `night` | THE NIGHT TRAIN: a 30-minute story on foot | main |

## Shared rules
- Files: `src/games/<key>/main.js`, `src/games/<key>/index.html`, plus any modules in that folder. Build: `node tools/build.mjs --game=<key>` → `dist-<key>/`. Shots: `DIST=dist-<key> timeout 90 node tools/multi.cjs shots/<key>_ 412x915 "t=480" "js1" "js2"`; the page must set `window.ready = 1` when playable, honour `?test=1` (no animation loop, no title wait: tests call `G.frame(dt)`), and put its own state on `G.game`.
- Engine API: read `src/engine.js` (short). `createEngine({canvas, seed, start, simOptions, onProgress})` → E with S, st, wd, rig, sim, fleet, crowd, snd; hooks `E.before(dt)`, `E.camera(dt)` (return true if you moved the camera yourself), `E.after(dt)`; `E.speed`, `E.paused`, `E.hidden`; `E.onTap(hit, x, y)`; `E.pick/ground/project/view/enterTrain/leaveTrain/setCar/agentPos`. `sim.world` (W) is the full internal state if you must reach in.
- Shared files may only gain ADDITIVE changes that are off by default, so the sandbox behaves the same. `src/sim/**` belongs to the sim worker: others ask them. `src/engine.js` belongs to main. `node tools/simtest.mjs` must still pass after any sim change. Nobody runs git: main commits.
- Look: phone first (412x915 portrait, thumbs at the bottom, 44 px targets, safe areas), also 1280x800 and 915x412. The canvas always fills the window; interface floats on it. No window.alert/confirm/prompt, no external files except Google Fonts. Each game gets its OWN interface identity (type, colour, shapes): they must not look like the sandbox reskinned, nor like generic dark dashboard cards. Text in plain, warm, funny-when-earned English, sentence case, no jargon, no emoji.
- It must be a GAME: a title screen, a first minute that teaches by doing, a goal always visible, choices with consequences, clear feedback for every action (sound via E.snd's audio context, motion, numbers that move), escalation, an ending with a summary, restart. Save progress in localStorage inside try/catch, versioned key; offer Continue on the title.
- Use the real simulation. If a number is shown, it comes from what happened. Never fake a crowd.
- Verify by playing: write `tools/play-<key>.mjs|cjs` with a bot that plays start to end headless (a sensible player must win, an idle player must not), plus real-tap checks of the main controls at 412x915. LOOK at screenshots of every screen yourself and fix what is ugly, overlapping or unclear. Balance with the bot's numbers.
- Machine: shared by three builders. At most 2 heavy processes at once each, every command about a minute, split long runs into parallel parts. Stop only what you started.
- Hand back: what is playable, how long a run lasts, what the bot runs showed, what you did not check, known flaws. Plain and exact.

## LINE BY LINE (`line`)
One railway seen from three distances. Each part feeds the next:
- DISPATCH earns TIME: automate a line and it runs without you. While you are off the desk, lines you have not automated are run by the Stand-in: safe, slow, delays pile up.
- STATION earns MONEY: people who arrive on time, find their platform and buy a coffee pay for everything.
- ABOARD earns REPUTATION: looked-after passengers come back. Reputation raises demand and unlocks lines.
Tone: cosy, you cannot be wiped out, but rush hour really tests you.
START SMALL: you inherit a grand station fallen asleep. One local line, two platform tracks, a kiosk. The rest is really closed: tracks unlit and empty, shops shuttered, dust sheets, hoardings, dim lamps. Every purchase visibly wakes part of the building, ending with the whole glass hall alive and the bullet train arriving.
A DAY (about 8–10 real minutes, campaign of 6 days, about an hour; day 1 is the tutorial and must be fun by minute 2):
 1 Plan: tomorrow's paper (weather, event, the ask of the day). Set a couple of things.
 2 Morning rush: trains call at the edge of the schematic and WAIT for you. Tap train, tap platform track, route is set and visibly locks; give departures the green flag (early leaves people behind, late delays everything behind it). Conflicts at the throat are the puzzle. Schematic and 3D are the same moment: flip between them instantly, and a picture-in-picture or split shows the crowd reacting to your platform choice.
 3 Midday ride (optional, 2 minutes, short of time: choose who to help): in the cutaway, moving car to car. Real passengers with real needs from the sim: lost child, no ticket and a story, sleeper about to miss the stop, café out of milk, broken toilet, someone ill, a lost bear. Two-choice moments with consequences that show up later in the hall or the paper. The person you help may be someone you saw miss their coffee.
 4 Evening rush with today's changes in place.
 5 Night: where people queued, gave up or missed trains is painted on the floor plan (footsteps heat). Spend on: automation per line (auto-route, auto-platform, auto-departure as three steps), reopening tracks and lines, shops and machines on FIXED plots, gates, staff, comforts. No free building. Each option says what it fixed last time it was needed.
Skip dead time between phases with a short time-lapse of the station, not a cut to black.
END: day 6 is the royal opening / first bullet train at full demand; a closing front page with your numbers, best and worst moment, named passengers.
Sim worker decides the sim options needed (enabled lines and tracks, demand scale, closed facilities, manual route and departure control, stand-in delay), all off by default.

## COO (`coo`)
A proper, traditional management game about a station, except that you run the pigeon colony living in its glass roof. Deadpan: the pigeons are entirely serious about it. They believe the humans are a kind of weather that drops food.
- ECONOMY from the real sim: crumbs fall where people really eat, buy at bakery/espresso, overfill bins and spill coffee. So rush hour is the harvest, 03:00 is famine, Saturday is croissants, week 50 is the Christmas market. Resources: crumbs (food, spoils), twigs and string (building, from plaza trees and litter), shinies (lost property, currency for special things).
- COLONY: named birds with a trait and one of a few jobs you assign (forager, twigger, nester, lookout, charmer who begs from people with a good mood). Start with 6 birds and one ledge; grow past 100. Eggs, fledglings, old birds, morale, hunger.
- BUILDING: rooms on real places: roof trusses, the grand clock, the departure board, clock tower, bakery awning, platform beams, plaza trees, fountain. Each place has its own bonus, capacity and danger. Upgrades with choices, 15+ things to build or learn.
- TERRITORY: hall, platforms, plaza, car park, café terrace, market. Send flocks to zones; the map is the 3D station itself.
- THREATS: cleaners really sweep the crumbs first (and are real sim staff you can watch coming), children chase, rain and snow, spikes and nets from management as your Notoriety rises, the falconer's hawk on certain mornings, and the seagulls: a rival gang from Seeblick that wants the bakery. Notoriety is the main tension: greedy flocks feed fast and draw a response.
- BIRDS on screen: instanced, animated (peck, walk, hop, flap, glide, puff up in the cold), hundreds, flocking properly, readable from high up and adorable close. They land by the people who are really eating. This is the visual heart: spend effort here.
- SHAPE: 4 seasons compressed into a run of about 25–30 minutes, with clear goals per season, ending in a decision by the station: eviction, or official mascots with a statue on the plaza. Then free play.
- Interface: its own world: scratched pigeon-ish field notes, ringed-bird tags, ledger of grain, whatever is best; warm and funny, but the management information must be first-class: what is limiting me, where are my birds, what happens tonight.

## THE NIGHT TRAIN (`night`)
A half-hour story on foot. First shift as conductor, the Sunday before Christmas, under Otti who retires that night. Five chapters: changing room and hall; platform and departure at 22:00; tickets and supper on board; a power cut in the snow with a stowaway and an old letter; Stockholm in the morning. Choices (a flag object `G.F`) change who arrives and how their stories end. Everyone in the station can be spoken to and answers from their own simulated day.
Design notes: printed matter is the interface (dialogue on ticket card, every choice is punched); one tune carries the feeling; real passengers do as they like around the story. Technically: `story.js` is async functions; `cast.js` borrows simulated people; `country.js` moves the landscape past a standing train; `player.js` walks.

## What testing showed
- **Line by Line**: sensible robot won three full games, idle lost. Too forgiving: about 13,000 left over at the end. A game takes about an hour.
- **COO**: sensible wins with 6 to 7 council votes, casual narrowly with 5, greedy and idle lose. About half an hour. Known flaw: can be won with Notoriety at 100.
- **The night train**: all chapters pass on two story paths with the real buttons; every carriage can be walked end to end. Length 20 to 30 minutes is a guess.
- None of them has been judged on a real phone or by ear.
