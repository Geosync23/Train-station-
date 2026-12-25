# Sankt Aurel: start here
A living railway station in one web page (three.js, ES modules, esbuild). Thousands of simulated people, real timetable, real tickets, five kinds of train. It runs on a high-end phone. **The simulation is the heart; every game is a job or a story played inside that one simulation.**

New here, or back after a break: `docs/HANDOFF.md` first.
Then read in this order: `docs/PLAN.md` (what is being built, who owns what) · `docs/DESIGN.md` (wishes, taste, decisions) · `docs/ARCHITECTURE.md` (code and simulation) · `docs/GAMES.md` (how to write a scene or game, list of games) · `docs/TESTING.md` (tools, limits) · `docs/HISTORY.md` (bugs worth remembering). For depth: `docs/SIMULATION.md`, `docs/RENDERING.md`, `docs/IDEAS.md`, `docs/PROTOTYPES.md`, `docs/FILES.md`.
The documents are part of the work: whoever changes how something works updates its document in the same commit.

## Rules
- One simulation. A game never starts its own copy of a train, platform or passenger. It takes over a real job on a real train and hands it back, also when the player quits half way.
- Invented names only: no real railways, companies, people or station names. Real cities as destinations are fine (Paris, never "Paris Est").
- This repository is public: no personal details, no keys, no model names, nothing the owner said word for word.
- Player text: short, plain, sentence case, readable at arm's length. Touch first; keyboard and mouse also work.
- Say what was not tested. A real phone and the sound cannot be tested here.
- Everything is procedural: no image, sound or model files, no network.

## Working side by side
- One shared working folder. Each file has an owner (docs/PLAN.md). In a file you do not own: small exact replacements only, re-read just before editing, never reformat, never rewrite, never `git checkout`/`stash`/`reset` it.
- Many source lines are very long. Read with `cut -c` or grep; edit with an exact-replace script.
- Commit often, only your own paths: `git add <paths> && git commit -m ... -- <paths>`. The team lead pushes.
- Build to your own folder: `node tools/build.mjs --out=dist-<you>`. Never test from someone else's.
- The machine has 4 cores. Wrap every browser run and every simulation run over 20 s in `tools/slot.sh <command>`; it allows four at a time. Keep single runs to about a minute; split longer ones.
- Keep your pictures and helper scripts in a folder of your own name (`shots/<you>/`, scratchpad `<you>/`): two helpers once overwrote each other.
- Stop only processes you started.
