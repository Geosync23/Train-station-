# Handing the project over (or picking it up after a break)

## Where things stand (25 December, 08:20 UTC)
The owner's page shows commit `fe3635b`. Phase 3 is built: 17 games with 73 levels and scenes inside the one simulation, a main menu, two rounds and a short third by an independent reviewer (docs/REVIEW.md: nothing seriously wrong left, no game weak), tests by an independent tester (docs/BREAK.md). The builders have finished. The branches `review` and `breaker` are merged; `wip` is history.

Known and open, none of it stops anybody playing:
1. **Not testable here:** a real phone beyond the owner's short look (heat, long sessions), sound, vibration, Safari, Firefox.
2. **Drawing:** Trolley, Help desk, Announcer and Conductor sideways need 430 to 490 draw calls (many small parts on the table); distant trees are heavy. Only matters on weaker phones; quality adjusts itself (`src/quality.js`).
3. **Shorter or narrower than the rest:** shunter, dispatcher, under the clock, night shift.
4. **More passengers** is a wish for later, measured but not built: 1.5 and 2 times as many people fit (docs/BREAK.md, "How many people could it carry?", with the three limits that would have to move).

How to go on: `docs/PLAN.md`, `node tools/simtest.mjs` (on a busy machine the time limit for calendar jumps can fail: repeat that part alone), `node tools/smoke.cjs` (every game in one page), `node tools/play.cjs story:first` (a whole story).

Read this first if you are new: another account, another session, or this one after its memory was shortened.

## In one minute
Sankt Aurel is a model railway station that lives by itself, in one web page. Phase 1 built the station and its simulation. Phase 2 made three separate prototypes. Phase 3 turned the station into a world of games, all played inside the one simulation, on the pattern of a sister project (an airport, also a public repository of the same owner).

1. `CLAUDE.md`: rules. 2. `docs/PLAN.md`: what is open, who owns it. 3. `git log --oneline | head -40`: what really happened last. 4. `npm install && node tools/build.mjs --out=dist-me && node tools/simtest.mjs`: does it stand.

## Where to find what
| Question | Document |
|---|---|
| What does the owner want, what was rejected? | `DESIGN.md` |
| How do the pieces fit, what does the simulation offer? | `ARCHITECTURE.md` |
| How does the simulation think? Numbers, order of a tick, tuning | `SIMULATION.md` |
| How is everything drawn? Kit, materials, trains, people, light, performance | `RENDERING.md` |
| How do I add a scene or a game? What exists? | `GAMES.md` |
| What were the ideas, art styles, activity cards, stories and characters? | `IDEAS.md` |
| The three prototypes: design, balance, how they are tested | `PROTOTYPES.md` |
| Which file does what? | `FILES.md` (generated) |
| How do I test, and what cannot be tested here? | `TESTING.md` |
| Which mistakes were made already? | `HISTORY.md` |

## The published pages
Four private pages belong to the owner's account: the station itself, The night train, Line by Line, COO. The owner has the links; they are left out here because this repository is public. Each page is two files: `index.html` and `app.js` from a `--min` build, uploaded together. Another account cannot update those pages: it builds the same files and publishes its own. A page needs its `<title>` and the `claude:search` description in `index.html`. Fonts come from Google Fonts with a system fallback; nothing else is loaded from outside.

## Working environment
Node 22, esbuild, three.js 0.180 (one version only, bundled). Playwright with Chromium for pictures, software rendering: slow, so a frame takes from half a second to several seconds; never judge smoothness from it. Four processor cores, hence `tools/slot.sh`.

## How the team works
A lead plans, writes the shared kit, looks at everything and publishes. Helpers own areas with their own files. One shared folder, small exact edits in shared files, commits by path. An hourly check looked for helpers that had stopped. Reviewers who did not build a thing are the ones who judge it.

## Habits that paid off
- Look at real pictures of every screen, upright and sideways, before calling it finished. Most faults were only visible there.
- Test with real touches on the live loop as well as with fast hand-drawn frames; each finds what the other hides.
- Give the automatic player realistic limits. A teleporting robot proves nothing about walking.
- Let the rules of a game run without a picture, so balance can be measured in seconds.
- Numbers shown to the player come from what happened in the simulation, always.
