import { build } from 'esbuild'; import fs from 'fs';
fs.mkdirSync('dist', { recursive: true });
await build({ entryPoints: [process.argv.includes('--still') ? 'tools/still.js' : 'src/main.js'], bundle: true, format: 'iife', outfile: 'dist/app.js', target: 'es2022', loader: { '.css': 'text' }, legalComments: 'none', minify: process.argv.includes('--min'), logLevel: 'warning' });
fs.copyFileSync('index.html', 'dist/index.html'); console.log('built', (fs.statSync('dist/app.js').size / 1024 | 0) + 'KB');
