// PLAYERS WHO ARE NOT PEOPLE: for tests, the autopilot, and nobody else. night(B) does the evening's work, call(B) answers a small question.
import { D, trackPlatform } from './core.js';
const ORDER = ['bakery', 'side', 'benches', 'market', 'clock', 'machines', 'north', 'tram', 'tickets', 'noodle', 'depot', 'far', 'info', 'pretzel', 'wcN', 'park', 'coffee', 'fast', 'news', 'flowers', 'lounge', 'nightline', 'book', 'lockers', 'piano', 'pharmacy'], ON = { N: [1, 2, 3, 4], E: [4, 5, 6, 7], S: [7, 8, 9, 10] };
export function player(kind) {
  if (kind == 'idle') return { night: B => { const M = B.M; if (M.ask) B.answer(1); return []; }, call: () => { } };
  const careless = kind == 'careless', greedy = kind == 'greedy';
  return {
    night(B) {
      const M = B.M, did = []; let g = 0; if (M.ask) { const i = greedy || careless ? 0 : M.cash > 5000 && M.ask != 'offer' ? 0 : 1; did.push(M.ask + i); B.answer(i); }
      if (B.ready()) { if (M.chap < D.CHAPTERS.length - 1) { B.advance(); did.push('CHAPTER ' + (M.chap + 1)); } else if (!M.flags.final) { M.flags.final = 1; did.push('INVITE'); } }
      const need = B.goals().filter(q => !q.ok).map(q => (q.k || '').split(':')).filter(q => q[0] == 'open').map(q => q[1]), order = [...need.flatMap(n => { const m = D.modById[n]; return m.needs ? [m.needs, n] : [n]; }), ...ORDER], floor = greedy ? 0 : 1500; let blocked = false;
      if (B.goals().some(q => q.k == 'co:nacht' && !q.ok) && !B.has('nightline')) order.unshift('fast', 'nightline');
      for (const id of order) { const m = D.modById[id], c = B.canOpen(m); if (c == 'have' || c == 'later' || c == 'needs') continue; if (blocked && !greedy) continue; if (M.cash > m.cost + floor) { B.openMod(id); did.push('+' + id); } else if (need.includes(id)) blocked = true; }
      for (const c of B.callers()) { if (c.id == 'nacht' && !B.has('nightline')) continue; if (!B.tracks.some(t => ON[c.line].includes(t))) continue; const T = B.talk(c.id), n = greedy ? 9 : careless ? 0 : 2; if (!careless && !greedy) B.vow(T); for (let k = 0; k < n && !T.over && (greedy || !T.no); k++) B.push(T); if (!T.over) { B.agree(T); did.push('sign ' + c.id + ' ' + T.fee); } }
      const h = M.hist[M.hist.length - 1], ok = greedy || careless || !h || h.onTime > 72; if (ok) for (const c of M.con.slice().sort((a, b) => B.count(a.co) - B.count(b.co))) if (!B.more(c.co) && g < (greedy ? 5 : 2)) { const line = D.coById[c.co].line, room = Math.min(B.easy(line), B.tracks.filter(t => ON[line].includes(t)).length * 2), use = M.plan.filter(e => B.line(e) == line).length; if (!greedy && !careless && use >= room) continue; B.add(c.co); g++; did.push('more ' + c.co); }
      if (careless) { for (const e of M.plan) if (!e.tr) { const L = B.tracks.filter(t => B.canStand(e, t)); if (L.length) { e.tr = B.pick(L); e.a = Math.floor(B.rnd() * 60) * 2; } } } else { if (!greedy) for (const e of M.plan) if (e.co == 'mat' && e.stay < 46) { e.stay = 46; e.tr = 0; } B.tidy(); } M.plan.filter(e => !e.tr).forEach(e => did.push('unplaced ' + B.name(e)));
      if (greedy) { M.rent = 4; M.park = 3; for (const k in D.TEAMS) M.staff[k].n = k == 'plat' ? 2 : 1; } else if (!careless) { const w = B.want(); for (const k in w) M.staff[k].n = Math.min(D.TEAMS[k].max, Math.max(k == 'plat' ? 2 : 1, w[k] + (M.staff[k].tired > 45 ? 1 : 0))); M.rent = 2; for (const k in w) if (M.cash > 9000 && M.staff[k].skill < 1) { B.course(k); break; } }
      if (!careless && !greedy) for (let k = 0; k < B.gangs; k++) { const c = ['points', ...B.tracks.map(n => 't' + n)].filter(q => !M.works.includes(q)).sort((a, b) => M.wear[a] - M.wear[b])[0]; if (M.wear[c] < 72 && M.cash > B.workCost(c) + 500) M.works.push(c); }
      if (M.cash < -500 && !M.loans.length) { B.borrow('small'); did.push('LOAN'); } return did;
    },
    call(B) { const q = B.call; if (!q) return; if (careless) return void B.reply(B.rnd() < .5 ? 0 : 1); if (greedy) return void B.reply(['band', 'stall', 'taxi', 'lostsale'].includes(q.id) ? 0 : 1); const d = q.d; let i = 0; if (q.id == 'cut') i = d.n > 60 ? 1 : 0; if (q.id == 'conn') i = d.back > 6 || d.hold > 16 && d.n < 12 ? 1 : 0; if (q.id == 'outside') i = trackPlatform(d.to) == trackPlatform(d.tr) || d.n < 60 ? 0 : 1; if (q.id == 'band') i = 1; B.reply(i); },
  };
}
