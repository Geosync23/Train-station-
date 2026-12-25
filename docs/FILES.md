# Every file
Made by `node tools/filemap.mjs`. Run it again after adding files. The first comment line of each file is its description, so keep that line true.

## src
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/carpark.js` | 9 | The two car parks and every simulated car. | CarPark |
| `src/carplans.js` | 9 | INTERIOR PLANS. Car-local metres: +x toward the car's front, z across (interior half-width 1.38), floor at y=CAR_FLOOR above rail. | CAR_FLOOR, plans, consists, GAP |
| `src/engine.js` | 15 | THE ENGINE: the living station without any interface. Each prototype in src/games/<name>/ builds on this. See GAMES.md. | TEST, createEngine |
| `src/kit.js` | 19 | GEOMETRY + MATERIAL KIT. Everything solid in the world shares ONE uber-material driven by vertex attributes, so a whole building is one draw call. | U, PAT, m, patch, makeOpaque, makeGlass, Builder, Signs |
| `src/layout.js` | 10 | THE STATION PLAN. Single source of truth for where everything is. Metres. | FLOOR, HALL, SHED, PLAZA, PLATFORM, platforms, trackZ, trackPlatform, BUFFER_X, gates |
| `src/main.js` | 31 | THE STATION PAGE: everything around the picture (clock, buttons, sheets, calendar, lenses, film). The picture itself is engine.js; the games are play/. |  |
| `src/network.js` | 6 | RAIL GEOMETRY as an arc-length parametrised graph. Shared by the simulation (movement, interlocking) and the renderer (rails, terrain). | Edge, THROAT, lines, SEP, edges, conflicts, Path, arrivalPath, departurePath |
| `src/people.js` | 19 | THE CROWD. Three instanced draw calls (near / far / tiny detail) sharing one vertex rig. Joint angles are computed on the CPU per visible agent (cheap, blendable, no foot skating) and posed in the vertex shader. | POSES, lookOf, strideOf, Crowd, personPreview |
| `src/pitches.js` | 5 | The five game directions, the activity deck and the art directions. shot = camera pose shown behind the card. | pitches, recommend, activities, styles |
| `src/render.js` | 15 | Light, sky and the post chain: MSAA HDR scene -> half-res AO -> blur pyramid (bloom + tilt-shift) -> grade. | Stage |
| `src/rig.js` | 5 | Camera rig: map-style gestures, smoothed; plus a train-focus mode that slides along the cars. | Rig |
| `src/sound.js` | 4 | Procedural ambience, no samples. Everything is driven by what the simulation is doing near the camera. | Sound |
| `src/station.js` | 52 | THE TERMINUS: architecture, shops, furniture. All merged into a handful of draw calls through the kit. | NAME, W, tree, Station |
| `src/trains.js` | 11 | THE FLEET. Exteriors: one instanced draw call per car kind + livery (near and far detail). The focused train swaps to cutaway shells with full interiors. | TrainFleet |
| `src/works.js` | 4 | WORKS: eight live pictures of everything the simulation does. DISPATCH: the overhead panel. Drawing kit in works/ui.js. | TABS, Works |
| `src/world.js` | 37 | Everything outside the station walls: terrain, rails, city, villages, viaduct, water, vehicles, weather. | railNear, height, World |

## src/games/coo
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/games/coo/birdview.js` | 16 | THE BIRDS: one low-poly bird, posed in the vertex shader, instanced. Pigeons, gulls and the hawk share it. | BirdView |
| `src/games/coo/colony.js` | 43 | THE COLONY: all rules, no pictures. Runs in the browser and headless in node (tools/play-coo.mjs). | ROOST, Colony |
| `src/games/coo/data.js` | 12 | COO: every word, price and place. No logic here except small geometry for where birds sit. | ZONES, zoneOf, POSTS, FOOD, TRAITS, NAMES, MORPHS, PLACES, LESSONS, SEASONS |
| `src/games/coo/main.js` | 21 | COO: a management game about a station, run from the glass roof. Flow, camera, sound, saving. |  |
| `src/games/coo/places.js` | 9 | THINGS THE BIRDS HAVE MADE OR FOUND: gantries, nests, eggs, crumbs, coins, spikes, the statue. All real places in the station. | PlacesView |
| `src/games/coo/ui.js` | 30 | THE INTERFACE: leg rings, field sheets, pins on the real station. Reads the colony, changes it only through `act`. | h, IC, portrait, UI |

## src/games/line
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/games/line/closed.js` | 8 | THE SLEEPING STATION: painted hoardings, roller shutters, dust sheets, boards across the gates. Each piece belongs to something you can wake. | Closed |
| `src/games/line/main.js` | 31 | LINE BY LINE: the desk, the station, the ride. One railway from three distances. |  |
| `src/games/line/night.js` | 9 | NIGHT: yesterday's footsteps on the floor plan, and what the money can wake. | Night |
| `src/games/line/panel.js` | 12 | THE DESK: a mosaic signal panel. Sage tiles, black rails, ivory lamps for a locked way, red for a train on it, round push buttons. | K, Panel |
| `src/games/line/paper.js` | 7 | THE SANKT AUREL TAGBLATT: every line in it is taken from what really happened. | story, friendLines, paperPlan, paperEnd |
| `src/games/line/plan.js` | 10 | WHAT THERE IS TO WAKE, AND WHAT EACH DAY BRINGS. Plain data plus the planner that lays on the trains. | RUSH, PARTS, partById, strip, FENCES, OFFERS, offerById, facPart, PLOTS, DAYS |
| `src/games/line/ride.js` | 17 | ABOARD: two minutes in the aisle. Every encounter sits on a real passenger of the simulation, and what you choose changes them. | RIDE_SECONDS, Ride |
| `src/games/line/rules.js` | 16 | THE GAME WITHOUT A PICTURE: the campaign, the desk, the Stand-in, the till, the regulars, the marks on the floor. Runs in node too. | VER, fresh, Campaign |
| `src/games/line/sfx.js` | 1 | Small mechanical sounds through the station's own reverb. | Sfx |

## src/games/night
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/games/night/cast.js` | 5 | THE CAST: characters are ordinary agents of the simulation, borrowed by the story and dressed by hand. | Cast |
| `src/games/night/country.js` | 15 | THE NIGHT COUNTRY: a winter landscape that travels past the train, tile by tile, for as long as the story needs. | Country |
| `src/games/night/main.js` | 14 | THE NIGHT TRAIN: a half-hour story on foot, set inside the running simulation. |  |
| `src/games/night/player.js` | 11 | THE PLAYER: one more agent in the crowd, moved by a thumb instead of a timetable. Feet, walls, doors, carriages, and the camera behind them. | canStand, Player, solidAt |
| `src/games/night/score.js` | 5 | THE WALTZ, and every small sound of the job. One tune runs through the whole night: hummed, picked out on the piano, played by candlelight. | TUNE, Score |
| `src/games/night/story.js` | 69 | THE STORY. Five chapters, one night. Real passengers do what they like around it. | chapters, helpers |
| `src/games/night/ui.js` | 7 | WORDS ON CARD: dialogue, choices, tickets, letters. Everything printed is a railway ticket; every choice is punched. | UI |

## src/people
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/people/geo.js` | 18 | PERSON GEOMETRY. One mesh, bind pose standing, 1.72 m, +z forward, person's left = +x. aP = (part, colour slot, accessory bit test, shade) | BIT, HEAD_Y, personNear, personFar, personTiny |
| `src/people/shader.js` | 10 | iPos xyz,ry / iMisc height scale, girth, suitcase tilt 0..1, suitcase z / J0 hipL hipR kneeL kneeR / J1 shL shR elL elR / J2 lean twist headPitch headYaw / J3 rollL rollR rootPitch drop  (angles /PI) | personMaterials |

## src/play
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/all.js` | 0 | Every group of games, one line each. A group's index.js registers its scenes and games. |  |
| `src/play/kit.js` | 25 | THE STAGE FOR EVERY GAME: runs scripts written as generators, gives them the figure, the camera, the thumbs and the interface, and always cleans up after them. | createPlay |
| `src/play/menu.js` | 4 | THE MENU: groups of games beside the living station; the camera goes and looks at the place you are reading about. | makeMenu |
| `src/play/reg.js` | 1 | THE REGISTER: every scene and every game announces itself here. See docs/GAMES.md. | SCENES, scene, game, GROUPS |
| `src/play/selftest.js` | 2 | A hidden game (?play=_kit) that uses every part of the kit once, so that the kit can be tested without the games. |  |
| `src/play/story.js` | 7 | STORY OF A TRAIN: one real train, followed from beginning to end, and you are whoever matters most right now. Scenes come from every group. | cast |
| `src/play/ui.js` | 15 | WORDS AND BUTTONS OF EVERY GAME: goal, clock, big button, speech, choices, widgets, cards, menu, settings. Cream enamel signs on navy, like the station's own. | esc, PlayUI |
| `src/play/walk.js` | 15 | THE FIGURE: one more agent in the crowd, moved by a thumb instead of a timetable. Feet, walls, doors, carriages, routes, the camera behind and the view from above. | canStand, Walker, solidAt, findPath |
| `src/play/widgets.js` | 11 | SMALL HANDS-ON THINGS: hold, needle, dial, slide, choose, sort, swipe, trace, tapmany. Each is a generator returning 0..1 and can be finished by the autopilot (K.auto) with a skill 0..1. | widgets |

## src/play/manager
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/manager/core.js` | 34 | STATION MANAGER, the rules without a page. Runs in node too (tools/play-manager-sim.mjs). | VER, mod, eur, TRACKS, REV, EXP, fresh, Boss, topCause |
| `src/play/manager/data.js` | 41 | STATION MANAGER, words and numbers: companies, parts of the building, teams, calls, events, chapters. No page and no simulation in here. | CYC, WIN, RUNS, RUN_NAME, TYPES, CO, coById, MODS, modById, TEAMS |

## src/ride
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/ride/ahead.js` | 2 | WHAT LIES AHEAD of a train, read from the simulation: signals, speed limits, stops, the end of the track. Distances in metres from the front of the train, speeds in m/s. | signalsAhead, limitAt, nextLimit, nextStop |
| `src/ride/eye.js` | 4 | AN EYE INSIDE A CAR: shared by the driver's cab and the passenger seat. Positions are car-local metres (plan coordinates, y above the car floor). | Eye |
| `src/ride/index.js` | 0 | RIDING: eyes inside the trains. const v = seatView(E, train, car, seat); each frame v.update(dt) places the camera (use it as E.camera and return true); v.look(dx, dy); v.close(). | seatView |
| `src/ride/pane.js` | 8 | WEATHER ON GLASS and in the air. Pane: drops that bend the picture behind them (they read the blurred picture of the last frame), run with the wind, and are wiped away. Fall: rain and snow around the eye, driven by the speed of th | Pane, Fall |
| `src/ride/seat.js` | 3 | A PASSENGER'S SEAT: the eye of somebody sitting in a real seat of a real train, looking out of the window. | seatsOf, pickSeat, SeatView |

## src/sim
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/sim/acts.js` | 0 | What an agent does on arriving at a walking target. | ACT |
| `src/sim/calendar.js` | 6 | THE YEAR: 52 weeks starting on a Monday 1 January. Holidays, seasons, weather, and how many people want to travel. | DAYS, dateOf, dayInfo, isMatchDay, weekTheme, season, schoolHoliday, dayProfile, hourShape, weatherAt |
| `src/sim/cars.js` | 33 | THE CAR PARKS: cars follow lanes, keep their distance, stop at the barrier, nose into a bay. Owners pay at the meter, travel, and come back to the same car. | CAR_LEN, line, at, nearestS, createCars |
| `src/sim/facilities.js` | 11 | PLACES: queues that shuffle, counters that need staff, stock that runs out, machines that break, gates, bins, seats. | SELF, openHours, createFacilities |
| `src/sim/index.js` | 18 | THE CLOCKWORK. createSim({seed}) builds a station that runs itself. Pure JS: no DOM, no three.js. | CLOCK, createSim |
| `src/sim/inspect.js` | 13 | LOOKING CLOSER: turns raw state into sentences, tables and boards for the interface. | createInspect |
| `src/sim/motion.js` | 13 | BODIES IN SPACE: structure-of-arrays agent state and the per-tick movement loop (crowd steering outdoors, aisle walking on board). | MAX, STATE, POSE, ACC, createAgents |
| `src/sim/nav.js` | 7 | WALKING SPACE. A fine 0.25 m bitmap decides what is solid; a 1 m grid carries cached distance fields, one per destination. | X0, PLAT_HALF, STAIR, fine, blockedAt, LOT_Z, regionOf, los, buildNav, cellAt |
| `src/sim/onboard.js` | 21 | LIFE ON BOARD: finding the seat, the café car, the WC queue, naps, tickets, getting off, and the small-station platforms. | createOnboard |
| `src/sim/onward.js` | 20 | BEYOND THE MAP: a train somebody rides, or a game keeps, runs on past the end of the modelled line, calls at two stops out there, turns round at the | FAR, crossOf, createOnward |
| `src/sim/pax.js` | 50 | PASSENGERS IN THE STATION: who they are, the ticket they hold, the list of things to do before the train, and how they get through it. | WAYS, createPax |
| `src/sim/rail.js` | 3 | RUNNING: paths cut into signalled sections, speed limits, station stops, and the speed controller shared by timetable planning and live trains. | VLINE, blocksOf, stopS, stopById, route, control, profile, profileAt, profileV |
| `src/sim/rng.js` | 1 | Seeded randomness. `Rng` is a small stateful stream; `hash` gives a stable number for a set of integers. | Rng, hash, hash01, clamp |
| `src/sim/staff.js` | 17 | PEOPLE AT WORK: shifts, counters, patrols, cleaning and repairs in the station; drivers, conductors and café crews on the trains. | ROLES, createStaff |
| `src/sim/stats.js` | 6 | THE BOOKS: every euro is one transaction, every movement is counted, every ten clock minutes a sample is kept. | REV, createStats, createMoney |
| `src/sim/stories.js` | 5 | SMALL EVENTS: the things people tell each other about when they get home. | createStories |
| `src/sim/text.js` | 5 | WORDS: names, trades, towns, shop goods, thoughts. No gendered pronouns anywhere. | firstName, TOWNS, bioOf, homeOf, GOODS, BOARD_GOODS, CATEGORY, PURPOSE, eur |
| `src/sim/timetable.js` | 9 | THE TIMETABLE: a clock-face pattern per line, shaped by day type, then a planner that finds a platform and a free path through the throat. | HOME, DEST, TYPE_NAME, CAP, buildDay, forecastDay |
| `src/sim/town.js` | 17 | THE TOWN AT THE DOOR: people really come from somewhere. This file walks them along the pavements, decides who takes which means of transport, and hands them to the station and back. | TOWN_ACT, pathLen, LIGHTS, WAY_NAME, createTown |
| `src/sim/trains.js` | 24 | LIVE TRAINS: movement, block signalling, throat interlocking, doors, station calls, turnrounds, delays with causes. | MAXT, mkSeats, createTrains |

## src/town
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/town/facade.js` | 18 | Houses. house(): a real front with frames, sills, shutters, shop windows with goods behind them. far(): a cheap one for the distance. | plate, flat, roof, far, house |
| `src/town/mats.js` | 5 | Town materials: one shared opaque material (windows that light up by the hour, shops that light up when open), leaves, light pools, water. | T, townMat, townGlass, leafMat, Pools, waterMat |
| `src/town/plan.js` | 19 | THE TOWN PLAN. Pure data, no three.js: the simulation imports it in node, src/town/build.js draws it. | FLOOR, street, service, medians, tram, bus, taxi, sideStreets, walkStreet, bikes |
| `src/town/plants.js` | 6 | Trees, hedges, flower beds. Trees are instanced per species and per map tile. | lump, SPECIES, TreeField, hedge, flowers |

## src/trains
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/trains/interior.js` | 35 | CAR INTERIORS, built from carplans at the very coordinates the simulation walks people to. Everything here is instanced per car kind and built on first focus. | buildInterior |
| `src/trains/pose.js` | 2 | Interpolated car pose shared by trains and people. World = pose * (lx, ly, lz) | lerpAng, LAND, AXES, along, axisAt, bendPoint, carPose, beyondPortal |
| `src/trains/shader.js` | 15 | TRAIN MATERIALS. The exterior is ONE opaque draw call per kind+livery: paintwork, lettering, windows (true interior mapping: a ray is traced into a virtual saloon behind each pane) and lamps are all resolved in the fragment shader | PT, wheelTag, VDECL, FDECL, TU, exteriorMaterial, CU, CLIP, cutMaterial, cutGlass |
| `src/trains/shell.js` | 17 | CAR BODY TOOLKIT: profile sweeps with real window/door apertures, sculpted noses, bogies, bellows. All coordinates car-local (rail top y=0). | Patch, profile, zAt, shell, carEnd, loft, domeFront, bogie, pantograph |
| `src/trains/smoke.js` | 2 | Steam and coal smoke: one instanced billboard draw call, soft-shaded puffs simulated on the CPU. | Smoke |
| `src/trains/steam.js` | 9 | OLD MATILDA: a 4-6-0 with tender. Boiler bands, copper cap, brass dome, working rods. | DRV, steamLoco |
| `src/trains/stock.js` | 26 | ROLLING STOCK EXTERIORS. buildCar(kind, livery, {cut, lo}) → {opaque, glass, tris, shadowCount} | atlas, label, destBoard, finish, xNose, crest, buildCar |

## src/works
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/works/data.js` | 3 | Readers for the simulation's published state. Everything here tolerates fields that are not there yet. | T, today, sum, hist, nowMin, LABEL, label, yearOf, forecast, dateOf |
| `src/works/dispatch.js` | 25 | The dispatcher's panel: the whole railway as a straightened diagram. u runs out from the buffers, v runs across the tracks. | Dispatch |
| `src/works/flow.js` | 9 | The river: everyone who has come through today. Ribbon width is people, and each spark is one person counted by the simulation a moment ago. | flow |
| `src/works/money.js` | 8 | The books as a pair of scales, a waterfall made of coins, the day's running profit, and the till roll. | money |
| `src/works/people.js` | 8 | One dot for every living person in the simulation. Regroup them and they walk to their new place on the page. | people |
| `src/works/ring.js` | 6 | The day as a clock with one turn in 24 hours, midnight at the bottom and noon at the top, like the sky. | ring |
| `src/works/staff.js` | 10 | Who is working, and what is on the shelves. The rota is a rank of figures: solid when somebody is there, hollow when a post stands empty. | staff |
| `src/works/strings.js` | 7 | The string diagram railway planners draw: distance one way, time the other, one thread per train. Late trains bend away from their pale planned thread. | strings |
| `src/works/systems.js` | 8 | Everything the simulation works out, drawn as a transit map: one line per subject, one stop per system, each with a live reading. | SYSTEMS, systems |
| `src/works/ui.js` | 9 | Shared drawing kit for the Works overlay and the Dispatch view: palette, type, canvas, hit areas, tolerant readers. | C, lineFill, FONT, font, reduced, clamp, num, ease, arr, int |
| `src/works/year.js` | 8 | The year as a sheet of 364 days. Portrait: weeks run down like a wall planner with the named days written beside them. Landscape: weeks run across. | year |

## tools
| File | KB | What it is | Exports |
|---|---|---|---|
| `tools/build.mjs` | 0 | node tools/build.mjs [--game=line/coo/night] [--min]: the sandbox goes to dist/, a game to dist-<name>/ |  |
| `tools/filemap.mjs` | 1 | node tools/filemap.mjs : rewrites docs/FILES.md from the first comment line and the exports of every source file and tool |  |
| `tools/gestures.cjs` | 5 | real multi-touch: does the world follow the fingers, and does the canvas fill the window whatever happens while loading? |  |
| `tools/line-ride.cjs` | 2 | pictures of the midday ride with a choice open. node tools/line-ride.cjs WxH out |  |
| `tools/live.cjs` | 1 | runs a game as a person gets it (no test mode): node tools/live.cjs <dist> <WxH> <prefix> 'selector or js to start' secs... ; reports page errors and whether the picture moves |  |
| `tools/modelshot-mock.js` | 2 |  | POSE, mockSim |
| `tools/modelshot-page.js` | 3 |  |  |
| `tools/modelshot-scenes.js` | 10 |  | scenes |
| `tools/modelshot.mjs` | 1 | usage: node tools/modelshot.mjs name[,name...]  → shots/<name>.png . Scenes live in tools/modelshot-scenes.js |  |
| `tools/multi.cjs` | 2 | one page load, many views: node tools/multi.cjs out WxH "query" "js1" "js2" ... (js runs with G in scope; pose(x,y,z,d,yaw,pitch) helper; then 2 frames and a screenshot) |  |
| `tools/ntshot.sh` | 2 | tools/ntshot.sh name chapter 'extra F json' /line to stop at/ js...   (await to(/next line/)) ; story words are silent, choices take the first option |  |
| `tools/parkday.mjs` | 0 | occupancy and turnover by hour: arrivals parked, meters used, turned away |  |
| `tools/play-coo.bots.mjs` | 3 | the players used by play-coo.mjs (headless) and play-coo.cjs (through the real page) | BOTS |
| `tools/play-coo.cjs` | 11 | COO through the real page. node tools/play-coo.cjs full [WxH] [bot]  : a whole year, every screen photographed |  |
| `tools/play-coo.mjs` | 2 | COO without pictures: a player plays the whole year in node. node tools/play-coo.mjs [sensible/casual/idle/greedy/all] [seed] | play |
| `tools/play-line-sim.mjs` | 3 | The rules played in node, without a picture: node tools/play-line-sim.mjs [idle/sensible/good] [seed] |  |
| `tools/play-line.cjs` | 5 | Plays LINE BY LINE from the title to the last paper in a real browser page, through its own buttons. node tools/play-line.cjs sensible/idle [seed] [shotprefix] |  |
| `tools/play-night.cjs` | 3 | plays the story by itself. node tools/play-night.cjs <chapter> <choice seed> [shots,comma] : hops to each goal and uses it; choices from the seed. Prints the script it heard and any errors. |  |
| `tools/play.cjs` | 4 | The autopilot plays a game or a scene and takes pictures. |  |
| `tools/pn.sh` | 0 | all five chapters at once-ish: tools/pn.sh <seed> |  |
| `tools/ride-page.js` | 2 | Test page for src/ride: the engine without any interface. See tools/ride.cjs |  |
| `tools/ride.cjs` | 2 | Pictures of src/ride: node tools/ride.cjs out WxH "query" "js1" "js2" ...   Builds dist-ride first unless NOBUILD=1. Globals: G engine, V the view, Ride, T(type) a train, out(train, d, v) puts it d metres beyond the map, wx(kind,  |  |
| `tools/sheet.py` | 0 |  |  |
| `tools/shot.cjs` | 1 | node tools/shot.cjs out.png "query" [w h] |  |
| `tools/simtest.mjs` | 14 | Runs the clockwork headless and checks that it is sound. |  |
| `tools/slot.sh` | 0 | tools/slot.sh cmd args... : runs cmd when one of three slots is free, so that helpers do not overload the machine |  |
| `tools/solo.sh` | 0 | tools/solo.sh <name> <path>... : builds the last commit plus only the files you name into dist-<name>, so that a colleague's half-finished edit cannot break your test. Then: DIST=dist-<name> node tools/play.cjs ... |  |
| `tools/still.js` | 1 |  |  |
| `tools/taps.cjs` | 3 | real pointer taps in the full app: people, cars, trains, dock, panels, speed |  |
| `tools/touch-line.cjs` | 4 | LINE BY LINE as a person gets it: real taps, real clock, no test mode, then a reload to check the saved game. node tools/touch-line.cjs [WxH] |  |
| `tools/ui-night.cjs` | 6 | the story with its real cards: every line tapped, every choice, ticket, letter, ring and note pressed as a button, clocks run fast. |  |
| `tools/worksshot-page.js` | 1 |  |  |
| `tools/worksshot.mjs` | 2 | node tools/worksshot.mjs outPrefix [tabs/all] [WxH[@dpr],...] ["w=9&d=1&m=480"] [seconds to run first] |  |
