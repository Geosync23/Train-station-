// occupancy and turnover by hour: arrivals parked, meters used, turned away
import { createSim } from '../src/sim/index.js';
const hrs = process.argv.slice(2).map(Number);
for (const h of hrs) { const s = createSim({ seed: 7, start: [9, 1, h * 60] }); const st = {}; let parked = 0, left = 0, seen = new Set(), away = 0, meter = 0; const f0 = s.parking.lots.map(l => l.free).join('/'); const was = {}; let q0 = 0;
  for (let i = 0; i < 1800; i++) { s.step(.1); if (i % 5) continue; for (const c of s.cars) { if (was[c.id] == 'parking' && c.state == 'parked') parked++; if (was[c.id] == 'parked' && c.state != 'parked') left++; was[c.id] = c.state; } q0 = Math.max(q0, ...Object.values(s.facilities).filter(f => /parkmeter/.test(f.type)).map(f => f.queue.length)); }
  console.log(`${h}:00  free ${f0} → ${s.parking.lots.map(l => l.free).join('/')}  in 1 h: parked ${parked}, left ${left}, circling ${s.parking.circling}, longest meter queue ${q0}, people ${s.agents.alive.reduce((a, b) => a + (b ? 1 : 0), 0)}`); }
