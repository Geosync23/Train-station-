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
- **The crowd chose its detail for a screen 900 pixels high**, also on a phone lying on its side with 412. The Dispatcher drew 5.6 million triangles, most of them for people a few pixels tall. Level of detail must ask the real screen.
- **Automatic quality that could only fall.** It waited for frames shorter than a 60 Hz screen ever gives, so it never climbed back. Test such rules on make-believe phones (`tools/break/quality.mjs`).
- **An animation counted in ticks shows nonsense on a slow device.** The menu's flap letters now settle by the clock.
- **Everything with wheels is not a train with seats.** Real passengers for every carriage also tried to furnish the shunting engine and broke every picture of the depot. The smoke test over all games caught it before the page was updated: run it before every update, without exception.
- **One bad picture stopped the station for good.** The menu held on to a train whose journey had ended; the error came inside the drawing loop, and three.js asks for the next picture only after a good one. The loop now survives and reports it. Whoever keeps a train must expect it to be gone (`node tools/break/gone.cjs`).
- **A promise reckoned from the timetable, broken by the train.** The cake promised so many seconds for the connection, counted from the expected arrival; a late train took them from the player. Reckon again when the doors open. And a robot that loses may be a robot walking the wrong way: trace its steps before changing the difficulty.
