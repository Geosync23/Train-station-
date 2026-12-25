# Sankt Aurel
A living model railway station in one web page. Thousands of simulated passengers buy tickets, queue for coffee, miss trains and get home again; you can watch any of them, open any train, or step into a job and play it. Built with three.js; everything you see is made by code, with no image, sound or model files.

```
npm install
node tools/build.mjs            # builds dist/ (add --min for release)
npx http-server dist -c-1       # then open the address it prints
```
Earlier prototypes: `node tools/build.mjs --game=night`, `--game=line`, `--game=coo`.

Working on it? Start with [CLAUDE.md](CLAUDE.md), then [docs/PLAN.md](docs/PLAN.md).
