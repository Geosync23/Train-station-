# History
1. Station, world, five trains, people, calendar, money, car parks (first showing).
2. Camera made standard, panels docked, picture follows the window.
3. Three prototypes: Line by Line, COO, The night train.
4. One world of games (this round).
## Bugs worth remembering
- The camera picture was fixed at the size the window had while loading. It now follows the window.
- Left and right were inverted in the orbit camera.
- The engine crashed on the first live frame when the sky was not set yet: a test mode that draws frames by hand hid it. Always run the live loop too.
- A player got stuck in carriage doorways although the automatic player finished: it was teleporting. Test real walking.
- A test robot that waited for its own action to end stopped for ever.
- **Wrappers that call themselves.** The page puts its own `enterTrain`/`leaveTrain` on the engine object; they must call the saved originals (`core.enter`, `core.leave` in `src/main.js`), not `E.enterTrain`.
- **An empty game passed its test.** `tools/play.cjs` now fails when no scene was played.
- **Trace widget counted honest fingers as wrong**: the progress point runs ahead of the finger, so measure the distance to the nearest part of the line, not to the point.
- **Doing nothing earned stars.** In five games a player who never touched the screen, or always gave the same answer, passed. Test every game with no input, the same input and mashing.
- **One word gave the answer away.** The conductor's glove said "Give back" for good tickets and "Let go" for bad ones. Buttons must read the same until the player has found out.
- **The story's waiting shot lay over the next scene.** Cameras belong to the scene; the director clears its own.
- **Late through nobody's fault.** Scenes take longer than a real stop. A story now moves the timetable (`src/sim/stand.js`) instead of making the train late.
- **Helpers on one machine queue for the tester.** Reviewers in their own cloud sessions, working from GitHub, were several times faster.
- A `//` comment put into the middle of one of the very long lines switched off everything behind it (all weather in `World.update`), and the page still ran. Inside a long line only `/* */`; and look at a picture of every weather after touching that function.
