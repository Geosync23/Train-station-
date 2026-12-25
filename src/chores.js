// CHORES: things that will be wanted soon and take a moment to build (the inside of a carriage, a person seen close up). They are built ahead in small pieces while nobody is watching closely:
// the menu, a card or a dark screen, or a calm camera. chore(fn): fn does one piece and returns true when it is finished. `urgent` ones do not wait for a quiet moment, but still come one piece at a time.
const list = []; let wait = 1;
export const chore = (fn, urgent = false) => { const c = { fn, urgent }; urgent ? list.unshift(c) : list.push(c); return c; };
export const left = () => list.length;
// calm: 0 busy, 1 nothing much happens, 2 nobody can see
export function work(dt, calm) { if ((wait -= dt) > 0 || !list.length) return; let c = list[0]; if (!c.urgent && !calm) return; wait = calm == 2 ? .05 : c.urgent ? .12 : .8; let done = true; try { done = c.fn(); } catch (e) { console.error('Chore failed: ' + (e.stack || e)); } if (done) list.splice(list.indexOf(c), 1); }
