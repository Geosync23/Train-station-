# Design: what the owner wants, and what we decided
A summary in our own words. Newest wishes win. Everything here is an experiment: cast a wide net, interpret freely, keep the simulation central.

## The idea
A cute but believable, ridiculously detailed station that runs by itself. Watch any passenger, train or suitcase; then step into almost any role in it. Not a building game.
1. **One true simulation.** If I am the conductor of the 09:14 it is the real 09:14 with the real people who bought tickets, and it leaves whether or not I am ready. When I stop, the station's staff take over.
2. **Every role is a game unto itself.** Released alone, would it be fun? Own mechanic, skill, choices, consequences, humour. More "a full game driven by smaller experiences" than "a mini-game".
3. **"Walk there, press a button" is a failure.** Dexterity, timing, spotting, deduction, planning, judgement, conversation.
4. Games may control differently: third person, from above, a fixed close-up. They share goal, clock, prompts and end card.
5. Simple but real: look up how real railways do it, then shorten.

## Taste
Loves: seeing everything happen at once, detailed shops, landscaping, water, small beautiful animations, warm dry humour, following someone from arrival to departure.
Rejects: things bolted on, abrupt edges where the world stops, half-empty areas, novelty displays that break realism, trains that warp or bend wrongly, hostage plots, real brands, computer speech for announcements.

## Firm on presentation
- **Looking up and down is inverted by default** in walking and first-person games, with a setting; also look speed and vibration. (The orbit camera over the station keeps its standard touch controls: one finger turns, two fingers move, pinch zooms, world follows the fingers.)
- Wherever you walk there is also a view from above with tap or hold to walk; hide everything above the character's head.
- People and walls never block the camera.
- The game fills the whole window, upright and sideways. Nothing overlaps. Buttons are thumb-sized.
- The first two minutes of each game are its best advertisement. No empty screens.
- Explain a rule at the first mistake. Easy to finish, hard to perfect: clumsy play passes, three stars mean skill.
- Trains can be entered, seen from the driver's cab, seen from a passenger seat (eye at a natural height, looking straight out of the window, roomy carriage), cut as a flat ant farm, and cut open in 3D where they really stand or move.

## What makes this a station and not an airport
Fast rhythm (a two-minute dwell is a scene), shared track as the big puzzle, the journey itself is playable, people are loose and late, and trains come back, so mistakes and kindnesses return.

## Decisions
- Name: Sankt Aurel. Lines: N commuter (Lindenhof, Nordhafen), E high speed, S local (Alte Mühle, Seebad, Seeblick).
- **The noon ritual.** Every day at 12:00 the clock tower opens: the carillon plays and a small mechanical train runs out of one door, round the tower and in at the other. People on the square stop and look up. It is the thing visitors remember.
- **Beyond the map.** A real train keeps running past the end of the modelled line on a straight track through endless countryside, calls at an off-map stop, and comes back later as another service. Same train, same people, same seats. Shorten distance, never logic.
- **Lead-in.** A lively quarter in front of the station: park with water, a shopping boulevard, trams, buses, bicycles, taxis that really carry the people who then take the trains, fading through suburbs into landscape. Not a full city.
- Games live in the station's own page behind a Play button. Generators (`function*`) for scripts, so that quitting always runs the clean-up.
- The three December prototypes (Line by Line, COO, The night train) stay playable as they are; their best parts are mined for the new games.
- Voices and running jokes: Otti, the retired conductor who still turns up every day to check the clocks. The pigeon called Direktor. The coffee machine at Espresso Uno that everybody has a theory about. Announcements are text and slightly too honest.

- **No depth of field by default.** The blur is a setting that starts switched off; no view may depend on it.
- **People behind train windows are real 3D people**, in every view; painted figures are only the light fallback in Settings.
- **The page runs very smoothly on the owner's top-end phone** (25 December, with the finished town at rush hour). There is room for more people later; it was asked to keep that as an option, not to do it yet.
- **The main menu sets the scene.** Two materials only: the departure board for choosing, a printed sheet for reading. First question: watch or play. Then what one feels like doing, not which department. Pictograms where a direction is chosen, times only where they mean a time. Every game explains itself in three steps before it starts.
