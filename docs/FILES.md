# Every file
Made by `node tools/filemap.mjs`. Run it again after adding files. The first comment line of each file is its description, so keep that line true.

## src
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/carpark.js` | 9 | The two car parks and every simulated car. | CarPark |
| `src/carplans.js` | 9 | INTERIOR PLANS. Car-local metres: +x toward the car's front, z across (interior half-width 1.38), floor at y=CAR_FLOOR above rail. | CAR_FLOOR, plans, consists, GAP |
| `src/chores.js` | 0 | CHORES: things that will be wanted soon and take a moment to build (the inside of a carriage, a person seen close up). They are built ahead in small pieces while nobody is watching closely: | chore, left, work |
| `src/dress.js` | 10 | DRESSING OF THE STATION: what makes a shop a particular shop. Menus, goods on the counters, posters, hanging baskets. | dress |
| `src/engine.js` | 18 | THE ENGINE: the living station without any interface. Each prototype in src/games/<name>/ builds on this. See GAMES.md. | TEST, createEngine |
| `src/kit.js` | 23 | GEOMETRY + MATERIAL KIT. Everything solid in the world shares ONE uber-material driven by vertex attributes, so a whole building is one draw call. | U, PAT, m, patch, makeOpaque, makeGlass, Builder, Signs, peelable |
| `src/layout.js` | 10 | THE STATION PLAN. Single source of truth for where everything is. Metres. | FLOOR, HALL, SHED, PLAZA, PLATFORM, platforms, trackZ, trackPlatform, BUFFER_X, gates |
| `src/main.js` | 35 | THE STATION PAGE: everything around the picture (clock, buttons, sheets, calendar, lenses, film). The picture itself is engine.js; the games are play/. |  |
| `src/network.js` | 6 | RAIL GEOMETRY as an arc-length parametrised graph. Shared by the simulation (movement, interlocking) and the renderer (rails, terrain). | Edge, THROAT, lines, SEP, edges, conflicts, Path, arrivalPath, departurePath |
| `src/people.js` | 23 | THE CROWD. Four instanced draw calls (near / far / tiny / speck) sharing one vertex rig; all but the smallest throw the shadow of the next simpler body (Shade). Joint angles are computed on the CPU per visible agent (cheap, blenda | POSES, lookOf, strideOf, Crowd, personPreview |
| `src/pitches.js` | 5 | The five game directions, the activity deck and the art directions. shot = camera pose shown behind the card. | pitches, recommend, activities, styles |
| `src/quality.js` | 2 | QUALITY BY ITSELF: keeps the picture fluid on a phone that cannot keep up, and gives the quality back when it can. No three.js here, so it can be tested in seconds: node tools/break/quality.mjs | SLOW, levels, Quality |
| `src/render.js` | 15 | Light, sky and the post chain: MSAA HDR scene -> half-res AO -> blur pyramid (bloom + tilt-shift) -> grade. | Stage |
| `src/rig.js` | 5 | Camera rig: map-style gestures, smoothed; plus a train-focus mode that slides along the cars. | Rig |
| `src/sound.js` | 4 | Procedural ambience, no samples. Everything is driven by what the simulation is doing near the camera. | Sound |
| `src/station.js` | 52 | THE TERMINUS: architecture, shops, furniture. All merged into a handful of draw calls through the kit. | NAME, W, tree, Station |
| `src/tile.js` | 5 | BIG THINGS IN PIECES. The buildings are merged and the trees instanced over hundreds of metres, so a single corner in sight (or in the shadow map) used to draw all of it. | gather, tile |
| `src/trains.js` | 16 | THE FLEET. Exteriors: one instanced draw call per car kind + livery (near and far detail). The focused train swaps to cutaway shells with full interiors. | TrainFleet |
| `src/works.js` | 4 | WORKS: eight live pictures of everything the simulation does. DISPATCH: the overhead panel. Drawing kit in works/ui.js. | TABS, Works |
| `src/world.js` | 31 | Everything outside the station walls: terrain, rails, city, villages, viaduct, water, vehicles, weather. | railNear, height, World |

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
| `src/people/geo.js` | 19 | PERSON GEOMETRY. One mesh, bind pose standing, 1.72 m, +z forward, person's left = +x. aP = (part, colour slot, accessory bit test, shade) | BIT, HEAD_Y, personNear, personFar, personTiny, personSpeck |
| `src/people/shader.js` | 11 | iPos xyz,ry / iMisc height scale, girth, suitcase tilt 0..1, suitcase z / J0 hipL hipR kneeL kneeR / J1 shL shR elL elR / J2 lean twist headPitch headYaw / J3 rollL rollR rootPitch drop  (angles /PI) | personMaterials |

## src/play
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/all.js` | 0 | Every group of games, one line each. A group's index.js registers its scenes and games. |  |
| `src/play/guide.js` | 9 | WHAT THE MAIN MENU SAYS: how to approach the station, which games belong together by what one feels like doing, and three steps per game. | MOODS, STEPS, MOMENTS, HOW, picto |
| `src/play/kit.js` | 28 | THE STAGE FOR EVERY GAME: runs scripts written as generators, gives them the figure, the camera, the thumbs and the interface, and always cleans up after them. | createPlay |
| `src/play/menu.js` | 14 | THE MAIN MENU. A split-flap departure board to choose from, a printed sheet to read about one game, the living station behind both. What it says is in guide.js. | makeMenu |
| `src/play/reg.js` | 1 | THE REGISTER: every scene and every game announces itself here. See docs/GAMES.md. | SCENES, scene, game, GROUPS |
| `src/play/selftest.js` | 3 | A hidden game (?play=_kit) that uses every part of the kit once, so that the kit can be tested without the games. |  |
| `src/play/story.js` | 13 | STORY OF A TRAIN: one real train, followed from beginning to end, and you are whoever matters most right now. Scenes come from every group. | cast |
| `src/play/ui.js` | 16 | WORDS AND BUTTONS OF EVERY GAME: goal, clock, big button, speech, choices, widgets, cards, menu, settings. Cream enamel signs on navy, like the station's own. | esc, PlayUI |
| `src/play/walk.js` | 18 | THE FIGURE: one more agent in the crowd, moved by a thumb instead of a timetable. Feet, walls, doors, carriages, routes, the camera behind and the view from above. | Walker, solidAt, findPath |
| `src/play/widgets.js` | 11 | SMALL HANDS-ON THINGS: hold, needle, dial, slide, choose, sort, swipe, trace, tapmany. Each is a generator returning 0..1 and can be finished by the autopilot (K.auto) with a skill 0..1. | widgets |

## src/play/arrive
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/arrive/crowd.js` | 14 | THREE HUNDRED QUESTIONS: the train is broken, and everybody who wanted to go with it stands round you. Draw a string through the ones who belong together and lead | wants |
| `src/play/arrive/gates.js` | 11 | EVERYBODY AT ONCE: six gates in front of one platform. People always choose the same one. Draw a queue over to another gate, turn a gate round, and read the | lanesOf |
| `src/play/arrive/index.js` | 0 | ARRIVALS AND BAD DAYS: scenes for Story of a Train. Design in docs/games/arrive.md. |  |
| `src/play/arrive/left.js` | 20 | LEFT BEHIND: the train is empty, nearly. Slide along the opened carriages, find what does not belong there, work out from the thing itself whose it is, and get it |  |
| `src/play/arrive/lib.js` | 2 | ARRIVALS, SHARED: a clear sheet over the station to draw arrows, signs and strings on, and small helpers. Borrowing people comes from the passenger games. | C, sheet, platOf, leaving |

## src/play/crew
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/crew/adapter.js` | 7 | BETWEEN THE CASES AND THE STATION: real train, real passenger, the ticket the simulation wrote for them, and what a case changes about it. | ACC, people, info, facts, fits, makeCase, VERDICT, findTrain |
| `src/play/crew/art.js` | 16 | WHAT PEOPLE HAND YOU: tickets, cards and telephones, drawn on canvas. Every drawing also says where its parts are, so that a thumb can be put on them. | PX, tex, SHAPES, shape, MONEY, ticket, hole, ring, card, phone |
| `src/play/crew/cases.js` | 29 | WHO IS SITTING THERE. Every case is one real passenger with papers, answers and a truth: fine, a mistake, a trick, or bad luck. | HURRY, SMALL, CASES, SHIFTS |
| `src/play/crew/conductor.js` | 19 | THE CONDUCTOR: eight shifts on real trains, and scenes for Story of a Train. |  |
| `src/play/crew/desk.js` | 24 | THE TICKET IN YOUR HAND. A small stage of its own in front of the real carriage: one table unit is a hundred points on the screen, x to the right, y up. | Desk |
| `src/play/crew/index.js` | 0 | ON BOARD: conductor, trolley, night attendant. |  |
| `src/play/crew/night.js` | 19 | THE NIGHT ATTENDANT: knock between the snores, under cover of the neighbours. And somebody is collecting things in the corridor. | NIGHTS |
| `src/play/crew/person.js` | 22 | THE PERSON IN FRONT OF YOU: the same body the crowd has, with a face that can be read. Takes the place of one real passenger while you talk to them. | FACES, ARMS, lookFor, makeHead, Person, photo |
| `src/play/crew/shift.js` | 29 | A SHIFT ON BOARD: the aisle, the look when the door opens, one person after another, the stops, and what everybody will remember. | Aboard |
| `src/play/crew/trolley.js` | 37 | THE TROLLEY: ninety kilos on four small wheels. Push, stop before the points, hear the order once, pour while the floor moves, and give the right thing to the right person. | GOODS, LEVELS |

## src/play/depot
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/depot/bench.js` | 23 | The underside of a train from the inspection pit, by lamplight: wheels that ring, bearings that warm the hand, hoses that hiss, a gauge with a pump. Drawn with K.table(). | Bench |
| `src/play/depot/current.js` | 3 | NIGHT SHIFT, the rules without a picture. Every consumer gulps when it is switched on and sips afterwards; the fuse holds `limit`. | LIMIT, Current, next, NIGHTS |
| `src/play/depot/fault.js` | 3 | TECHNICIAN: the train as air, steel and heat, without a picture. Cocks sit behind each carriage; the pump is at the front. | PARTS, Train, make, report, CASES |
| `src/play/depot/index.js` | 0 |  |  |
| `src/play/depot/night.js` | 18 | NIGHT SHIFT: the first train of the day sleeps in the depot, cold, dark and in two halves. sim.jobs 'prepare' and 'couple' on the real train. |  |
| `src/play/depot/shunter.js` | 26 | SHUNTER: a handle, a fan of sidings, real carriages. Everything on the rails is sim.jobs 'shunt'; this file is hands and eyes. | Yard, shunt |
| `src/play/depot/tech.js` | 11 | TECHNICIAN: something is wrong with a real train. Its fault, its departure and what happens after a bad repair are the simulation's. |  |
| `src/play/depot/yard.js` | 4 | SHUNTER: the rules that need no picture. A small solver knows how few couplings a slip needs; the puzzle itself is sim.jobs 'shunt'. | PULL, CAP, NAME, solve, SHIFTS |

## src/play/drive
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/drive/glass.js` | 6 | A GLASS OF WATER on the driver's desk: a damped pendulum with a rim. What is still in it says how gently you drove. | Glass |
| `src/play/drive/hud.js` | 6 | The driver's lever, the horn and the ribbon of what lies ahead. | DriveHud |
| `src/play/drive/index.js` | 6 | THE DRIVER: six shifts and an open cab, and two scenes for Story of a Train. Design: docs/games/driver.md |  |
| `src/play/drive/run.js` | 16 | DRIVING a real train with one lever and a glass of water. run(c, K, o) drives until o.until says so; games and scenes are made of it. | eta, run |

## src/play/extra
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/extra/index.js` | 0 | SOMETHING NOBODY ASKED FOR. |  |
| `src/play/extra/tune.js` | 25 | EARWORM: you are eight notes in somebody's head. People carry you where they are going anyway. Tap the next head on the beat. | worm |

## src/play/manager
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/manager/bot.js` | 4 | PLAYERS WHO ARE NOT PEOPLE: for tests, the autopilot, and nobody else. night(B) does the evening's work, call(B) answers a small question. | player |
| `src/play/manager/core.js` | 42 | STATION MANAGER, the rules without a page. Runs in node too (tools/play-manager-sim.mjs). | VER, mod, eur, TRACKS, REV, EXP, fresh, Boss, topCause |
| `src/play/manager/data.js` | 48 | STATION MANAGER, words and numbers: companies, parts of the building, teams, calls, events, chapters. No page and no simulation in here. | CYC, WIN, RUNS, RUN_NAME, TYPES, CO, coById, MODS, modById, TEAMS |
| `src/play/manager/index.js` | 15 | STATION MANAGER: evenings at the desk, days in the living station. Rules: core.js, words: data.js, one real day: live.js, plan: plan.js, screens: ui.js, lights on the rails: scene.js. docs/ARCHITECTURE.md, section Manager. |  |
| `src/play/manager/live.js` | 25 | ONE DAY OF THE PLAN IN THE REAL SIMULATION: lays on the trains, passes lateness from a train to the one it comes back as, counts everything, and carries out what the manager decides. | Live |
| `src/play/manager/plan.js` | 14 | THE PLAN YOU CAN TOUCH: tracks from top to bottom, two hours from left to right. By night you drag trains on it, by day the same picture shows where they really are. | PlanView |
| `src/play/manager/scene.js` | 5 | THE STATION AS THE MANAGER SEES IT: sleeping parts, the ways of a train lit up on the real rails while you drag it, red where two of them meet, arcs where people change. | Scene |
| `src/play/manager/ui.js` | 38 | THE MANAGER'S DESK: six pages by night, one strip by day. Cream enamel and navy like the rest of the station; every list works on an upright phone. | Desk |

## src/play/pass
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/pass/cake.js` | 26 | THE CAKE: a late train, a real connection, and a case with a bad wheel. The case has its own momentum, and the cake remembers everything. | pairFor, caseRig, carry, reveal |
| `src/play/pass/chess.js` | 8 | THE LAST MOVE: a small chess board on a table, enough rules to know a legal move and a checkmate, and an opponent who thinks for exactly as long as is polite. | parse, legal, name, GAMES, lastMove |
| `src/play/pass/class.js` | 36 | TWO BY TWO: lead eight children through the station with one finger, from above. They walk the way you walked. Nobody tells you if one is missing. | lead |
| `src/play/pass/clock.js` | 28 | UNDER THE CLOCK: find somebody you have never seen by what they see. Every answer on the phone is read from the simulation at that moment. | hunt |
| `src/play/pass/index.js` | 0 | PASSENGER: all scenes and games of this group. |  |
| `src/play/pass/lib.js` | 16 | PASSENGER GAMES, SHARED: borrowing real people and giving them back, seeing with their eyes, colours in words, two people talking, small panels of our own. | cl, borrow, pauseOne, colour, traits, MARKS, sees, inView, hallCount, goodHour |
| `src/play/pass/scenes.js` | 10 | SHORT SCENES FOR STORY OF A TRAIN: somebody you have never seen, the bad wheel, the late runner. | doorNear |

## src/play/platform
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/platform/announce.js` | 37 | ANNOUNCER, "Your attention please": the station from above, a wooden mixing desk below. Slot a tape, open the right zones, hold the key and pace the words between the trains. The crowd believes what it heard, and nothing else. | chances, mic |
| `src/play/platform/ask.js` | 8 | WHAT PEOPLE ASK at the information desk, made from what they really need. Every question knows which places are a right answer and how the person says it a second time, more plainly. | kindsFor, strip, viaOf, REACH, placeQuestion, trainQuestion, foreign, BACK, THANKS |
| `src/play/platform/desk.js` | 30 | HELP DESK, "Ask me": the person at the counter is real, so is the queue. Pick up their little wooden figure and set it down where they should go. They walk there. If you were wrong, they walk back. | lookAt, describe, desk |
| `src/play/platform/dispatch.js` | 34 | DISPATCHER: "Right away". One hand on the whistle, one on the baton, eyes down the train. Design: docs/games/platform.md | stand, verdict |
| `src/play/platform/doodle.js` | 6 | DRAWINGS: what somebody without a common language puts on the back of a ticket, and the little signs burnt into the wooden model. All in a 100 x 100 box, one shaky pen. | canDraw, doodle |
| `src/play/platform/hands.js` | 6 | THE DISPATCHER'S TWO HANDS: whistle on the left, baton on the right, drawn over the station. A thumb on each. | hands |
| `src/play/platform/index.js` | 0 | PLATFORM AND STATION TEAM. Design: docs/games/platform.md |  |
| `src/play/platform/meet.js` | 4 | THE FACE IN THE CROWD: a whole train walks towards you, and one of them is yours. The person is real, on this train, with these clothes. |  |
| `src/play/platform/people.js` | 4 | Helpers shared by the platform games: finding trains, reading and moving real passengers, what a missed train costs. The only file here that touches the insides of the simulation. | cl, WHAT, people |
| `src/play/platform/style.js` | 2 | The few pieces of flat interface the platform games need: a pair of scales, marks for people who run, captions under the hands. |  |
| `src/play/platform/wood.js` | 10 | THE WOODEN STATION on the help desk: a carved model of the hall, squares and tracks, with a turned wooden figure for everybody you have sent somewhere. It shows where the real people really are. | PLACES, placeById, pawn, model |

## src/play/signal
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/play/signal/box.js` | 17 | THE SIGNAL BOX WITHOUT A PICTURE: who may move, who waits for whom, what it costs. Runs in node too, so that levels can be measured. | short, Box, Hand, typeName |
| `src/play/signal/calls.js` | 5 | THE TELEPHONE. It does not stop the clock. Two answers, each with its price; not answering is an answer. | Phone |
| `src/play/signal/desk.js` | 36 | THE DESK: a tiled relay panel in front of the window. Ten tracks at the bottom, three lines at the top, a small train for every train outside. Draw a way with a finger. | INK, Desk, NAME |
| `src/play/signal/index.js` | 15 | SIGNAL BOX: the game, its levels, and two scenes for Story of a Train. |  |
| `src/play/signal/levels.js` | 6 | LEVELS: a real day of the calendar, extra trains laid on in the real timetable, and what goes wrong. | layOn, LEVELS, levelById, moves |

## src/ride
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/ride/ahead.js` | 2 | WHAT LIES AHEAD of a train, read from the simulation: signals, speed limits, stops, the end of the track. Distances in metres from the front of the train, speeds in m/s. | signalsAhead, limitAt, nextLimit, nextStop |
| `src/ride/cab.js` | 20 | THE DRIVER'S CAB: a real desk in the leading car of a real train. The models are in desks.js. | metres, CabView |
| `src/ride/country.js` | 37 | THE LAND BEYOND THE MAP. Every line leaves the valley through a tunnel; behind it this country runs along the straight track of the simulation for ever: tiles of terrain built as they come near, a dozen kinds of instanced things,  | Country |
| `src/ride/desks.js` | 32 | THE FIVE CABS. Every cab returns { fixed: Builder, parts: {name: {b: Builder, ...}}, ... } in car-local metres above the car floor, +x forwards. | mt, hand, sleeve, face, angleOf, SPEC, gauge, Labels, buildCab |
| `src/ride/eye.js` | 4 | AN EYE INSIDE A CAR: shared by the driver's cab and the passenger seat. Positions are car-local metres (plan coordinates, y above the car floor). | Eye |
| `src/ride/index.js` | 0 | RIDING: eyes inside the trains. const v = seatView(E, train, car, seat) or cabView(E, train); each frame v.update(dt) places the camera (use it as E.camera); v.look(dx, dy); v.close(). See docs/ARCHITECTURE.md, section Ride. | seatView, cabView |
| `src/ride/lineside.js` | 5 | BESIDE THE TRACK: signals and speed boards of the real interlocking, in the valley and beyond it. Every train sees green in front of a stretch that is locked for itself. | Lineside, plate |
| `src/ride/pane.js` | 11 | WEATHER ON GLASS and in the air. Pane: drops that bend the picture behind them (they read the blurred picture of the last frame), run with the wind, and are wiped away. Fall: rain and snow around the eye, driven by the speed of th | Pane, Fall, Mirror |
| `src/ride/peel.js` | 1 | OPENED UP WHERE IT STANDS: whatever stands between the camera and the train you look into (columns, roofs over the platform, trains on other tracks, trees) is left out above platform height. | peel |
| `src/ride/seat.js` | 6 | A PASSENGER'S SEAT: the eye of somebody sitting in a real seat of a real train, looking out of the window. | seatsOf, pickSeat, SeatView |
| `src/ride/stand.js` | 5 | WHERE A PERSON CAN STAND in every car, worked out once per kind of car from its plan (seats, tables, walls, doors). Pure data, no drawing. Positions are car-local metres. | canStand, nearest, path, picture |
| `src/ride/things.js` | 8 | THINGS IN THE COUNTRY: one small model for each kind, drawn as instances. x along the line, z to the right, y up from the ground (track things: from the rail top). | plantKinds |

## src/sim
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/sim/acts.js` | 0 | What an agent does on arriving at a walking target. | ACT |
| `src/sim/calendar.js` | 6 | THE YEAR: 52 weeks starting on a Monday 1 January. Holidays, seasons, weather, and how many people want to travel. | DAYS, dateOf, dayInfo, isMatchDay, weekTheme, season, schoolHoliday, dayProfile, hourShape, weatherAt |
| `src/sim/cars.js` | 35 | THE CAR PARKS: cars follow lanes, keep their distance, stop at the barrier, nose into a bay. Owners pay at the meter, travel, and come back to the same car. | CAR_LEN, line, at, nearestS, createCars |
| `src/sim/depot.js` | 23 | THE DEPOT. The first S train of the day sleeps here: cold, dark, in two halves. The crew wakes it, couples it, and it runs out over the lead, turns back on the | createDepot |
| `src/sim/facilities.js` | 11 | PLACES: queues that shuffle, counters that need staff, stock that runs out, machines that break, gates, bins, seats. | SELF, openHours, createFacilities |
| `src/sim/index.js` | 19 | THE CLOCKWORK. createSim({seed}) builds a station that runs itself. Pure JS: no DOM, no three.js. | CLOCK, createSim |
| `src/sim/inspect.js` | 14 | LOOKING CLOSER: turns raw state into sentences, tables and boards for the interface. | createInspect |
| `src/sim/jobs.js` | 37 | JOBS A PLAYER CAN TAKE OVER. take(kind, train / turn / place, opts) → { ready, done, state, ..., finish(result), release() }. | createJobs |
| `src/sim/life.js` | 17 | LIFE ON BOARD, for play. The ordinary simulation seats, feeds and wakes people; this adds what a game can ask for: who wants something from the trolley, who | createLife |
| `src/sim/motion.js` | 13 | BODIES IN SPACE: structure-of-arrays agent state and the per-tick movement loop (crowd steering outdoors, aisle walking on board). | MAX, STATE, POSE, ACC, createAgents |
| `src/sim/nav.js` | 7 | WALKING SPACE. A fine 0.25 m bitmap decides what is solid; a 1 m grid carries cached distance fields, one per destination. | X0, PLAT_HALF, STAIR, fine, blockedAt, LOT_Z, regionOf, los, buildNav, cellAt |
| `src/sim/onboard.js` | 22 | LIFE ON BOARD: finding the seat, the café car, the WC queue, naps, tickets, getting off, and the small-station platforms. | createOnboard |
| `src/sim/onward.js` | 20 | BEYOND THE MAP: a train somebody rides, or a game keeps, runs on past the end of the modelled line, calls at two stops out there, turns round at the | FAR, crossOf, createOnward |
| `src/sim/pax.js` | 52 | PASSENGERS IN THE STATION: who they are, the ticket they hold, the list of things to do before the train, and how they get through it. | WAYS, createPax |
| `src/sim/rail.js` | 3 | RUNNING: paths cut into signalled sections, speed limits, station stops, and the speed controller shared by timetable planning and live trains. | VLINE, blocksOf, stopS, stopById, route, control, profile, profileAt, profileV |
| `src/sim/rng.js` | 1 | Seeded randomness. `Rng` is a small stateful stream; `hash` gives a stable number for a set of integers. | Rng, hash, hash01, clamp |
| `src/sim/staff.js` | 18 | PEOPLE AT WORK: shifts, counters, patrols, cleaning and repairs in the station; drivers, conductors and café crews on the trains. | ROLES, createStaff |
| `src/sim/stand.js` | 9 | A LONG STAND BY TIMETABLE, for a story that follows one train: its departure is moved ahead of time, as a real change of the timetable, so nobody is late and | createStands |
| `src/sim/stats.js` | 6 | THE BOOKS: every euro is one transaction, every movement is counted, every ten clock minutes a sample is kept. | REV, createStats, createMoney |
| `src/sim/stories.js` | 5 | SMALL EVENTS: the things people tell each other about when they get home. | createStories |
| `src/sim/text.js` | 5 | WORDS: names, trades, towns, shop goods, thoughts. No gendered pronouns anywhere. | firstName, TOWNS, bioOf, homeOf, GOODS, BOARD_GOODS, CATEGORY, PURPOSE, eur |
| `src/sim/tickets.js` | 26 | TICKETS THAT TELL THE TRUTH. Every ticket is worked out from the person who holds it the first time somebody looks. Nearly all are right; the rest are wrong | FINE, createTickets |
| `src/sim/timetable.js` | 9 | THE TIMETABLE: a clock-face pattern per line, shaped by day type, then a planner that finds a platform and a free path through the throat. | HOME, DEST, TYPE_NAME, CAP, buildDay, forecastDay |
| `src/sim/town.js` | 18 | THE TOWN AT THE DOOR: people really come from somewhere. This file walks them along the pavements, decides who takes which means of transport, and hands them to the station and back. | TOWN_ACT, pathLen, LIGHTS, WAY_NAME, createTown |
| `src/sim/townbikes.js` | 8 | BICYCLES: ridden in, locked in a real slot of the rack, still there in the evening when the owner comes back by train. | createBikes |
| `src/sim/townfolk.js` | 33 | PEOPLE WHO ARE NOT TRAVELLING: errands, cake, ducks, dogs, swings, market days, a musician. And the shops they keep alive. | createFolk |
| `src/sim/townplaces.js` | 18 | PLACES FURTHER OUT: the harbour with its steps, swans and the end of bus 12; the beer garden and the boules court behind the market hall; the canteen at the depot. | TRADE, createPlaces |
| `src/sim/townroads.js` | 29 | TRAMS, BUSES, TAXIS. Timetables, doors, crowding and lateness; a rank that moves up; drivers who know the way. | createRoads |
| `src/sim/trains.js` | 26 | LIVE TRAINS: movement, block signalling, throat interlocking, doors, station calls, turnrounds, delays with causes. | MAXT, mkSeats, createTrains |
| `src/sim/yard.js` | 3 | THE DEPOT'S TRACKS: five dead-end sidings side by side, fanning into one lead that joins the track out of the city on the S line. Pure geometry, for the | join, leadEdge, sidings, YARD |

## src/town
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/town/clock.js` | 10 | THE NOON RITUAL. A gallery round the clock tower: at twelve the shutters open, Otti raises the signal disc, a small brass train runs once round the tower, five bells swing, the pigeon called Direktor inspects it all. | track, Ritual |
| `src/town/districts.js` | 24 | Everything further out: town blocks, streets beside the tracks, allotments, canal, suburbs that thin into gardens and fields. | build |
| `src/town/edges.js` | 12 | WHERE THINGS END: the ragged rim of the depot, gardens behind it, orchards, sheep and a windmill in the fields round the town. Everything here follows the real ground. | edges |
| `src/town/facade.js` | 19 | Houses. house(): a real front with frames, sills, shutters, shop windows with goods behind them. far(): a cheap one for the distance. | plate, flat, tri, roof, far, chimneys, house |
| `src/town/fun.js` | 8 | Things that move by themselves: fountain jets, the carousel on the Kornmarkt, smoke from the chimneys. | Jets, Carousel, Smoke, Swings, Lights |
| `src/town/harbour.js` | 13 | THE HARBOUR: a small basin beside the canal, below the end of the platforms. Bus 12 has always claimed to go there. Steps down to the water, two warehouses, a crane that turns, moored boats, swans, a tour boat. | LAMPS, strings, harbour |
| `src/town/index.js` | 5 | The town in front of the station. Looks only: positions come from plan.js, life from src/sim/town*.js. | Town |
| `src/town/life.js` | 14 | EVERYTHING THAT MOVES IN TOWN: trams, buses, taxis, bicycles, dogs, ducks, pigeons, a boat, the accordion. (Crossing lights and swings: fun.js.) | Life |
| `src/town/lifekit.js` | 11 | Shapes for life.js. Forward is +x, doors on the right-hand side (+z), wheels stand on y = 0. White paint takes the instance colour. | lifeMat, lampMat, tramHead, tramMid, busBody, doorLeaf, taxiBody, taxiSign, bike, bikeFar |
| `src/town/mats.js` | 5 | Town materials: one shared opaque material (windows that light up by the hour, shops that light up when open), leaves, light pools, water. | T, townMat, townGlass, leafMat, Pools, waterMat |
| `src/town/plan.js` | 23 | THE TOWN PLAN. Pure data, no three.js: the simulation imports it in node, src/town/build.js draws it. | FLOOR, street, service, medians, tram, bus, taxi, sideStreets, walkStreet, bikes |
| `src/town/plants.js` | 7 | Trees, hedges, flower beds. Trees are instanced per species and per map tile. | lump, SPECIES, TreeField, hedge, flowers |
| `src/town/quarter.js` | 37 | The quarter in front of the station: street, tram stops, boulevard, Kornmarkt, park with pond, market hall. | lamp, benchG, street, boulevard, kornmarkt, stalls, parkland, forecourt, marketHall |
| `src/town/throat.js` | 12 | THE THROAT: the ballast field where all tracks meet outside the roof, and what lives between them. The ground is one flat box; its shader knows the distance to the nearest rail from a small table, so it needs no triangles. | bed, throat, report |
| `src/town/yard.js` | 16 | The depot: sheds round the south side of the turntable, five sidings (rails: src/sim/yard.js, drawn by world.js rails()), and everything that gathers in such a place. | GROUND, RECT, TABLE, yard |

## src/trains
| File | KB | What it is | Exports |
|---|---|---|---|
| `src/trains/interior.js` | 35 | CAR INTERIORS, built from carplans at the very coordinates the simulation walks people to. Everything here is instanced per car kind and built on first focus. | buildInterior |
| `src/trains/pose.js` | 2 | Interpolated car pose shared by trains and people. World = pose * (lx, ly, lz) | lerpAng, LAND, AXES, along, axisAt, bendPoint, carPose, beyondPortal |
| `src/trains/shader.js` | 17 | TRAIN MATERIALS. The exterior is ONE opaque draw call per kind+livery: paintwork, lettering, windows (true interior mapping: a ray is traced into a virtual saloon behind each pane) and lamps are all resolved in the fragment shader | PT, wheelTag, VDECL, FDECL, TU, exteriorMaterial, CU, CLIP, cutMaterial, cutGlass |
| `src/trains/shell.js` | 17 | CAR BODY TOOLKIT: profile sweeps with real window/door apertures, sculpted noses, bogies, bellows. All coordinates car-local (rail top y=0). | Patch, profile, zAt, shell, carEnd, loft, domeFront, bogie, pantograph |
| `src/trains/shunter.js` | 4 | THE SHUNTING ENGINE "Hummel": three axles, a long bonnet, a tall cab, yellow with black bands, one big lamp, a brass bell. 9 m over the buffers, front is +x. | shunter |
| `src/trains/smoke.js` | 2 | Steam and coal smoke: one instanced billboard draw call, soft-shaded puffs simulated on the CPU. | Smoke |
| `src/trains/steam.js` | 9 | OLD MATILDA: a 4-6-0 with tender. Boiler bands, copper cap, brass dome, working rods. | DRV, steamLoco |
| `src/trains/stock.js` | 27 | ROLLING STOCK EXTERIORS. buildCar(kind, livery, {cut, lo}) → {opaque, glass, tris, shadowCount} | atlas, label, destBoard, finish, xNose, buffers, crest, buildCar |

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

## tools/break
| File | KB | What it is | Exports |
|---|---|---|---|
| `tools/break/aboard.mjs` | 3 | Hard on people aboard: trains end out of sight, conductors walk in, seats change, quarrels and lost children are settled late, all at once. |  |
| `tools/break/all.sh` | 0 | tools/break/all.sh <out folder> <play/leave/thumbs>... : every game and scene of list.txt, three side by side, one JSON file each; finished ones are skipped, so it can be stopped and started again |  |
| `tools/break/cost.cjs` | 7 | What a picture costs, and who asks for it. Draw calls and triangles for every view, split into picture and shadow, by owner. |  |
| `tools/break/foot.mjs` | 1 | A train ends out of sight at the very moment somebody is in its door. node tools/break/foot.mjs |  |
| `tools/break/gone.cjs` | 1 | The menu looks at a train, the train's journey ends, the player goes back to the station: does the picture go on? With the live loop. DIST=dist-x node tools/break/gone.cjs |  |
| `tools/break/hitch.cjs` | 3 | The slowest frames of a game (script only, nothing drawn) and what they were doing; also whether a full-screen close-up hides a station that is still being drawn. |  |
| `tools/break/leak.cjs` | 3 | Ten games one after another, each played for some seconds and left, then the whole round again: what is left behind? |  |
| `tools/break/left.py` | 1 | python3 tools/break/left.py <folder> : what the leaving runs found different afterwards, most frequent first |  |
| `tools/break/menu.cjs` | 9 | The main menu, first page by page (does it fit, is every button big enough and in reach), then mishandled for a while with real touches: taps, back, turning the phone, close and reopen, start a game and quit back. |  |
| `tools/break/more.mjs` | 1 | What more people cost the simulation: node more.mjs <src folder>  (rush hour: half a minute to settle, one minute measured, processor time) |  |
| `tools/break/overtaken.mjs` | 1 | A train overtaken for ever: one morning with an extra train from the depot. node tools/break/overtaken.mjs 0 (no job at all) / 1 / 2 (depot job taken and released). Healthy: 'nothing overdue'. |  |
| `tools/break/quality.mjs` | 2 | The automatic quality on make-believe phones: goes down in steps, comes back, never flickers. node tools/break/quality.mjs |  |
| `tools/break/run.cjs` | 12 | Plays one game or scene with the autopilot, or leaves it at three random moments, and reports everything that is different afterwards. |  |
| `tools/break/sit.cjs` | 2 | A long sitting: DIST=dist-x node tools/break/sit.cjs 0 10 (rounds from, to; two minutes of play each): menu, a game, the station, inside a train, again and again; prints memory and errors |  |
| `tools/break/sum.py` | 1 | python3 tools/break/sum.py <folder> [play/leave/thumbs] : one line per run, only what is not normal |  |

## tools
| File | KB | What it is | Exports |
|---|---|---|---|
| `tools/build.mjs` | 0 | node tools/build.mjs [--game=line/coo/night] [--min]: the sandbox goes to dist/, a game to dist-<name>/ |  |
| `tools/filemap.mjs` | 1 | node tools/filemap.mjs : rewrites docs/FILES.md from the first comment line and the exports of every source file and tool |  |
| `tools/gametest.mjs` | 14 | The games' railway: every kind of job is taken and handed back at random moments, on many trains, by good and careless players; then everybody goes home. |  |
| `tools/gestures.cjs` | 5 | real multi-touch: does the world follow the fingers, and does the canvas fill the window whatever happens while loading? |  |
| `tools/line-ride.cjs` | 2 | pictures of the midday ride with a choice open. node tools/line-ride.cjs WxH out |  |
| `tools/live.cjs` | 1 | runs a game as a person gets it (no test mode): node tools/live.cjs <dist> <WxH> <prefix> 'selector or js to start' secs... ; reports page errors and whether the picture moves |  |
| `tools/merge-review.sh` | 0 | lead only: takes the reviewer's text and tools from the branch `review` into main |  |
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
| `tools/play-manager-sim.mjs` | 2 | The manager played in node without a picture: node tools/play-manager-sim.mjs [sensible/idle/careless/greedy/free] [days] [seed] [save.json] [v] |  |
| `tools/play-manager-touch.cjs` | 11 | Station manager with real touches: node tools/play-manager-touch.cjs 412x915 shots/boss_t_ [full/clumsy/free/late/lose/otti]. DIST as for play.cjs |  |
| `tools/play-night.cjs` | 3 | plays the story by itself. node tools/play-night.cjs <chapter> <choice seed> [shots,comma] : hops to each goal and uses it; choices from the seed. Prints the script it heard and any errors. |  |
| `tools/play.cjs` | 4 | The autopilot plays a game or a scene and takes pictures. |  |
| `tools/pn.sh` | 0 | all five chapters at once-ish: tools/pn.sh <seed> |  |
| `tools/ride-page.js` | 3 | Test page for src/ride: the engine without any interface. See tools/ride.cjs |  |
| `tools/ride.cjs` | 2 | Pictures of src/ride: node tools/ride.cjs out WxH "query" "js1" "js2" ...   Builds dist-ride first unless NOBUILD=1. Globals: G engine, V the view, Ride, T(type) a train, out(train, d, v) puts it d metres beyond the map, wx(kind,  |  |
| `tools/sheet.py` | 0 |  |  |
| `tools/shot.cjs` | 1 | node tools/shot.cjs out.png "query" [w h] |  |
| `tools/sig.cjs` | 3 | One page load, a game played step by step, a picture in both shapes at each stop. |  |
| `tools/simtest.mjs` | 21 | Runs the clockwork headless and checks that it is sound. |  |
| `tools/slot.sh` | 0 | tools/slot.sh cmd args... : runs cmd when one of four slots is free, first come first served, so that helpers do not overload the machine |  |
| `tools/smoke.cjs` | 3 | every game and option in one page: start it, let the autopilot play some seconds, leave, look for errors and leftovers. DIST=dist-x node tools/smoke.cjs [WxH] [seconds] [filter] |  |
| `tools/solo.sh` | 0 | tools/solo.sh <name> <path>... : builds the last commit plus only the files you name into dist-<name>, so that a colleague's half-finished edit cannot break your test. Then: DIST=dist-<name> node tools/play.cjs ... |  |
| `tools/standtest.mjs` | 1 | Can a person walk through every car and up to every seat? node tools/standtest.mjs [kind] draws a map |  |
| `tools/still.js` | 1 |  |  |
| `tools/taps.cjs` | 3 | real pointer taps in the full app: people, cars, trains, dock, panels, speed |  |
| `tools/thumbs.js` | 5 | Clumsy thumbs for tools/sig.cjs (PRE=tools/thumbs.js): real pointer events on the game's own surface, with jitter and mistakes. |  |
| `tools/touch-line.cjs` | 4 | LINE BY LINE as a person gets it: real taps, real clock, no test mode, then a reload to check the saved game. node tools/touch-line.cjs [WxH] |  |
| `tools/ui-night.cjs` | 6 | the story with its real cards: every line tapped, every choice, ticket, letter, ring and note pressed as a button, clocks run fast. |  |
| `tools/worksshot-page.js` | 1 |  |  |
| `tools/worksshot.mjs` | 2 | node tools/worksshot.mjs outPrefix [tabs/all] [WxH[@dpr],...] ["w=9&d=1&m=480"] [seconds to run first] |  |

## tools/review
| File | KB | What it is | Exports |
|---|---|---|---|
| `tools/review/baton.cjs` | 1 | dispatcher: is a baton held up for three seconds enough? arg: seconds to wait before the first lift, cards(1: no lesson cards) |  |
| `tools/review/bot.cjs` | 1 | the autopilot plays, fast; pictures at given play seconds or at each change of scene. arg: game[:opt]/scene/story:kind,skill,max,every(0 = change of scene) |  |
| `tools/review/cond.cjs` | 2 | arg: policy,option,max : punch / hand / fine / read (reads the ticket? uses key if visible) ; real touches |  |
| `tools/review/cond2.cjs` | 5 | careful conductor with real touches. arg: option,max play seconds,picture every,mode(good/label/dragpunch) |  |
| `tools/review/cough.cjs` | 1 | the cough: force somebody asleep whose stop is next (as the game does), then hold too short, too long, right, or not at all. Does the panel close? |  |
| `tools/review/disp.cjs` | 2 | arg: policy(clock/mash/early/clumsy/look),option,max,every  whistle left thumb, baton right thumb, as seen |  |
| `tools/review/doors.cjs` | 1 | night attendant: arg: option,policy(mash/none),max. mash: knocks at the door in the middle of the picture again and again; questions: the first answer |  |
| `tools/review/drive.cjs` | 2 | arg: policy[,option[,maxsec[,shotEvery]]] |  |
| `tools/review/face.cjs` | 1 | is the face of the person you talk to in the picture? arg: option,pause before the next person (s),people,drawn(1 = every frame drawn, slow) |  |
| `tools/review/first.cjs` | 0 | first minute of several games, nobody plays, text and overlaps: arg "game/game/game",secs-list |  |
| `tools/review/help.cjs` | 4 | arg: policy(read/same),option,max,every |  |
| `tools/review/idle.cjs` | 0 | arg: game[:opt],maxsec,shot-times separated by /   : nobody touches the screen (except Got it if gotit=1) |  |
| `tools/review/ink.cjs` | 1 | one case on purpose: does a tap on the guilty part count? arg: case,region |  |
| `tools/review/klass.cjs` | 1 | the school class: get to it quickly, then look round and find the way to the end |  |
| `tools/review/lampe.cjs` | 2 | dispatcher: whistle at the time, then find the lit lamp the way the screen says, free it, lift the baton. arg: option,max |  |
| `tools/review/lazy.cjs` | 2 | lazy conductor: one tool for everybody, no pictures, only the end. arg: option,tool(0 hand 1 till 2 pad 3 punch 4 = by the word under the glove),max seconds |  |
| `tools/review/lib.cjs` | 6 | real-touch player. usage in scenario: require('./lib.cjs')(async T => {...})  Run: DIST=dist-x node tools/review/help.cjs 412x915 tag 't=1035' arg |  |
| `tools/review/menu.cjs` | 0 |  |  |
| `tools/review/mgrday.cjs` | 1 | manager: open the doors at once, 12x, never help: how long is a day, what is asked of me, what does the evening say. arg: camp/free,max |  |
| `tools/review/mic.cjs` | 2 | announcer with real fingers, 412x915 only. arg: option,policy(all/right),max. all: every zone open from the start, tap the tape, hold the key. right: only the zones with a number |  |
| `tools/review/phone.cjs` | 1 | under the clock: ask every question on the phone once, look at the answers and the pictures. arg: option |  |
| `tools/review/press.cjs` | 1 | always the same button. arg: game,regex of the button,max : e.g. night,Knock,200 or technician:hiss,Sign,150. Choices: the first one |  |
| `tools/review/quit.cjs` | 0 | arg: game,sec  : real pause button, Leave the job; then look at the station |  |
| `tools/review/riders.cjs` | 1 | people behind the windows: real or painted, what a picture costs here (software renderer: only the comparison counts), and close-ups. arg: 1 real / 0 painted |  |
| `tools/review/sigbox.cjs` | 2 | signal box with real fingers. arg: level,policy(book/mash/none),max,every. book: pulls every train to the number on its label, presses every lever that is due. mash: random pulls and levers |  |
| `tools/review/troll.cjs` | 3 | trolley with real fingers. arg: option,policy(push/serve),max. push: hold for ever, never stop. serve: let go at "Points!" and when somebody asks; tap or drag the asked thing to the person |  |
| `tools/review/walk.cjs` | 3 | arg: game[:opt],pick(first/last/rand),max,every  : a person who runs at the pin, presses the big button, and gives the same answer to everything |  |
| `tools/review/worm.cjs` | 2 | arg: policy(mash/beat/none),option,max,every |  |
