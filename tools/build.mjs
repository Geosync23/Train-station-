// node tools/build.mjs [--game=line|coo|night] [--min]: the sandbox goes to dist/, a game to dist-<name>/
import { build } from 'esbuild'; import fs from 'fs';
const g = process.argv.find(a => a.startsWith('--game='))?.slice(7), o = process.argv.find(a => a.startsWith('--out='))?.slice(6), out = o || (g ? 'dist-' + g : 'dist'); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [g ? `src/games/${g}/main.js` : process.argv.includes('--still') ? 'tools/still.js' : 'src/main.js'], bundle: true, format: 'iife', outfile: out + '/app.js', target: 'es2022', loader: { '.css': 'text' }, legalComments: 'none', minify: process.argv.includes('--min'), logLevel: 'warning' });
fs.copyFileSync(g ? `src/games/${g}/index.html` : 'index.html', out + '/index.html'); console.log('built', (fs.statSync(out + '/app.js').size / 1024 | 0) + 'KB');
