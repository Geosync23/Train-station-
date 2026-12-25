# Testing
- `node tools/build.mjs --out=dist-x` builds the station and all games. `--min` for release.
- `node tools/simtest.mjs` simulation only, all parts side by side (about a minute).
- `tools/slot.sh <cmd>`: every browser run goes through this (three at a time on this machine).
- `DIST=dist-x node tools/multi.cjs shots/name_ 412x915 "t=480" "js1" "js2"`: one page load, a picture after each piece of JS (`G` is the engine, `pose(x,y,z,dist,yaw,pitch)` moves the camera).
- `node tools/play.cjs <game|scene:id|story:kind> [WxH] [out] [secs,secs...] [key=value...]`: plays with the autopilot and takes pictures (see the header of the file).
- `node tools/ride.cjs shots/x_ 412x915 "t=600&w=20&day=5" "return cab('commuter')" "return away('bullet', 3300, 30, 'seat')"`: views from inside the trains, also beyond the map (helpers in `tools/ride-page.js`); prints draw calls and triangles. `node tools/standtest.mjs`: every car can be walked.
- `node tools/play-manager-sim.mjs sensible|idle|careless|greedy|free days seed save.json`: the station manager without a picture; with a save file it goes on where it stopped (about 4 days a minute early on, 1 or 2 late).
- `node tools/play-manager-touch.cjs 412x915 shots/x_ full|clumsy|free|late|lose`: the station manager with real touches. `late` needs `SAVE=save.json` from a far campaign and plays the last chapter and the ending; `QUICK=1` skips the tour of the pages. `lose` needs the save of an idle player and plays the end where the ministry signs. `otti` leaves a question unanswered.
- `python3 tools/sheet.py out.png cols files...`: contact sheet.
Every scene: finish it with the autopilot, with clumsy thumbs (late, shaky, letting go), and leave half way; then look at pictures upright (412x915) and sideways (915x412).
Limits: software rendering here is slow, so frame rate on a phone, vibration and sound cannot be judged.

## Testing beside colleagues
`tools/solo.sh <name> <your paths...>` builds the last commit plus only your files into `dist-<name>`, so a colleague's half-finished edit cannot break your test. Then run the tools with `DIST=dist-<name>`. If the build fails there is no `dist-<name>`, so you can never test an old page by mistake.
- `tools/sig.cjs`: one page load, several games one after the other, a picture upright and sideways at each stop; with `PRE=tools/thumbs.js` clumsy simulated thumbs play the signal box, shunter, technician and night shift (they know the answer: they test the hands, not the thinking).
