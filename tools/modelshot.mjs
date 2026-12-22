// usage: node tools/modelshot.mjs name[,name...]  → shots/<name>.png . Scenes live in tools/modelshot-scenes.js
import { build } from 'esbuild'; import fs from 'fs'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const only = (process.argv[2] || '').split(',').filter(Boolean), [W, H] = (process.argv[3] || '1280x720').split('x').map(Number);
const res = await build({ entryPoints: ['tools/modelshot-page.js'], bundle: true, format: 'iife', write: false, target: 'es2022', logLevel: 'warning' });
fs.mkdirSync('shots', { recursive: true }); const scenes = (await import('./modelshot-scenes.js')).scenes;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
p.on('console', m => { const t = m.text(); if (m.type() == 'error' || /THREE/.test(t)) console.log('  [page]', t.slice(0, 1800)); }); p.on('pageerror', e => console.log('  [error]', e.stack?.slice(0, 900)));
await p.setContent('<body style="margin:0;overflow:hidden"></body>'); await p.addScriptTag({ content: res.outputFiles[0].text }); 
for (const [n, fn] of Object.entries(scenes)) { if (!only.some(o => n == o || (o.endsWith('*') && n.startsWith(o.slice(0, -1))))) continue; const t0 = Date.now(); const info = await p.evaluate(fn.toString().startsWith("function") ? `(${fn.toString()})()` : `({${fn.toString()}})["${n}"]()`).catch(e => 'ERR ' + e.message.slice(0, 600)); await p.screenshot({ path: `shots/${n}.png` }); console.log(n, JSON.stringify(info), Date.now() - t0 + 'ms'); }
await b.close();
