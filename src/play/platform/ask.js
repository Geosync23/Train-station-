// WHAT PEOPLE ASK at the information desk, made from what they really need. Every question knows which places are a right answer and how the person says it a second time, more plainly.
import { stopById } from '../../sim/rail.js'; import { ACC } from '../../sim/motion.js'; import { firstName } from '../../sim/text.js';
import { PLACES } from './wood.js'; import { canDraw } from './doodle.js';
const types = (...t) => PLACES.filter(p => t.includes(p.type)).map(p => p.id);
// kind: [right places, first try, second try, what the mistake sounds like when they come back]
const PLACE = {
  toilet: [['toilet'], ['It is urgent. I would rather not say it louder.', 'Where does one go, when one has to go?', 'The little one is hopping. You understand?'], 'The toilets. Please.'],
  coffee: [['coffee'], ['I have been awake since four. Help.', 'I need something black and hot, to become a person.'], 'Coffee. A cup of it.'],
  bakery: [['bakery'], ['Something warm in a paper bag. With salt, or sugar.', 'I followed a smell of butter and lost it here.'], 'Bread. A roll. A pretzel, if there is one.'],
  pharmacy: [['pharmacy'], ['My head. Who sells quiet here?', 'New shoes. Now I need something for the heel.'], 'A plaster and a tablet. A pharmacy.'],
  florist: [['florist'], ['I meet my mother-in-law in ten minutes. My hands are empty.', 'I forgot a birthday. It has to look as if I did not.'], 'Flowers, then.'],
  news: [['news'], ['Four hours on a train, and nothing to read.', 'I would like a crossword that is too hard for me.'], 'A paper or a book.'],
  grocery: [['grocery'], ['There is no milk at home. I will be asked about it.', 'Noodles, uncooked, and something green. Then I can go home.'], 'Milk, eggs, that kind of shop.'],
  restaurant: [['restaurant'], ['Something hot, with a chair under me.', 'Lunch. Not a sandwich. I have had this year\'s sandwich.'], 'A bowl of something. Noodles would do.'],
  lounge: [['lounge'], ['First class. Somebody promised me an armchair.'], 'The lounge.'],
  tickets: [['ticketOffice'], ['I need a ticket, and a person to discuss it with.', 'Two adults, a dog and a cello. The machine gave up on me.'], 'The counter where they sell tickets. With people in it.'],
  machine: [['tvm', 'ticketOffice'], ['A ticket, quickly. I do not want to talk to anybody.'], 'A machine that sells tickets.'],
  atm: [['atm'], ['The flower lady does not take cards.', 'I have to pay somebody back. He is standing over there, waiting.'], 'Money. Out of a wall.'],
  lockers: [['lockers'], ['Can Gerald stay here for an afternoon? Gerald is the suitcase.', 'I want to see the town. This does not.'], 'A locker, for the luggage.'],
  photobooth: [['photobooth'], ['My passport is fine. The face in it is not.', 'They want a picture of me, and no smile.'], 'Passport photos.'],
  piano: [['piano'], ['They say anybody may play here, if they play well. Or at all.'], 'The piano.'],
  taxi: [['taxi'], ['Seven bags and a grandmother. How do we get home?', 'I want to sit in the back and say an address.'], 'A taxi.'],
  town: [['metro', 'tram'], ['Into town, for the price of a sandwich?', 'I have been told it is only three stops.'], 'The U-Bahn, or a tram. Either.'],
  parking: [['parking'], ['I left the car somewhere flat, among other cars.', 'It is grey, it has four wheels, and I do not know where it is.'], 'The car park.'],
  city: [['city'], ['I have an hour and a camera. Which way is old?', 'Is there a town with this station?'], 'Out. Into the town.'],
};
export const kindsFor = (P, A, i) => { const p = P[i], a = A.acc[i], L = ['toilet', 'coffee', 'bakery', 'news', 'atm', 'restaurant', 'piano', 'pharmacy']; if (p.phase == 'exit') L.push('taxi', 'town', 'city', 'grocery', 'city', 'town', 'taxi', 'parking'); else L.push('grocery', 'tickets', 'machine', 'florist'); if (a & ACC.suitcase) L.push('lockers', 'lockers', 'lockers'); if (p.cls == 'business') L.push('lounge', 'lounge'); if (!(a & ACC.child) && p.age < 70) L.push('photobooth'); if (p.kind == 'visit') L.push('florist', 'florist'); return L; };
// no sentence twice in one shift, while there is another
const said = new Set(), fresh = L => L.filter(t => !said.has(t)); export const newShift = () => said.clear(); export const line = (r, L) => { let M = fresh(L); if (!M.length) { L.forEach(t => said.delete(t)); M = L; } const t = pick(r, M); said.add(t); return t; };
const pick = (r, L) => L[Math.min(L.length - 1, r() * L.length | 0)], nice = d => d.replace(' Centrale', '').replace(' Est', '');
// the trains on the strip: what goes in the next hours, from the real timetable
export const strip = (W, n = 9) => W.turns.filter(u => !u.out.empty && u.state != 'done' && u.state != 'cancelled' && u.dep - W.now > 14 && u.dep - W.now < 600 && !(u.train && u.train.run === u.out && !u.train.atPlatform)).sort((a, b) => a.out.sched - b.out.sched).slice(0, n);
export const viaOf = u => { const v = u.out.via || ''; return (Array.isArray(v) ? v.map(q => q && q.name || q) : String(v).split(', ')).filter(q => q && q != u.out.dest); }; // the timetable gives one string, or nothing
// a person at the desk still catches a train that leaves in this many seconds
export const REACH = 34, calls = (u, name) => u.out.dest == name || viaOf(u).includes(name);
export function placeQuestion(K, W, i, r, only) { const { P, A } = W.M, L = kindsFor(P, A, i).filter(k => !only || only.includes(k)), N = L.filter(k => fresh(PLACE[k][1]).length), k = pick(r, N.length ? N : L.length ? L : ['toilet', 'coffee']), q = PLACE[k]; return { kind: 'place', key: k, ok: new Set(types(...q[0])), type: q[0], text: line(r, q[1]), plain: q[2], draw: canDraw(q[0][0]) ? q[0][0] : null }; }
export function trainQuestion(K, W, i, r, hard = 0) { const p = W.M.P[i], S = strip(W, 10), run = p.run, u0 = run && run.turn; if (!u0 || !S.includes(u0)) return null; const stop = p.dest && stopById[p.dest] ? stopById[p.dest].name : run.dest, sure = u => u.dep - W.now > REACH, tracks = L => new Set(L.map(u => 't' + u.track)), to = S.filter(u => sure(u) && calls(u, stop)), hm = W.hm(run.sched), first = to[0], name = nice(stop); if (!first) return null;
  const Q = [];
  if (p.missedN) Q.push({ w: 9, ok: to.slice(0, 1), text: [`${name}. I had a train. It was not very patient.`, `I have just waved to my train to ${name}. When is the next one?`], plain: `The next train to ${name}. Which track?` });
  Q.push({ w: hard ? 1 : 4, ok: to, any: stop, text: [`${name}, please. The rest is up to you.`, `My sister lives in ${name}. She says there are trains.`, `${name}. I have been here since breakfast, and I like it, but still.`], plain: `Which track, for ${name}?` });
  if (hard && to.length > 1) Q.push({ w: 3, ok: to.slice(1, 2), text: [`${name}, but not the next one. The one after. I want to eat something first.`], plain: `The second train to ${name} from now. Which track?` });
  if (hard && u0.planTrack && u0.planTrack != u0.track) Q.push({ w: 12, ok: [u0], text: [`My ticket says track ${u0.planTrack}, the ${hm}. There is nobody there except a pigeon.`], plain: `The ${hm} to ${nice(run.dest)}. Where is it?` });
  if (hard) { const heads = S.filter(u => sure(u)); if (run.type == 'heritage') Q.push({ w: 9, ok: heads.filter(u => u.type == 'heritage'), text: ['The one with the smoke. My nephew knows the wheel arrangement. I do not.'], plain: 'The steam train.' }); if (run.type == 'night') Q.push({ w: 9, ok: heads.filter(u => u.type == 'night'), text: ['The train with the beds in it.'], plain: 'The night train.' }); const T = S.filter(u => calls(u, stop) && u.out.sched >= run.sched - 1); if (first !== u0 && T.length) Q.push({ w: 3, ok: T.slice(0, 1), text: [`${name}, at ${hm} or a little later. Not before. I am meeting somebody.`], plain: `To ${name}, from ${hm} on.` }); }
  const W0 = Q.filter(q => q.ok.length).reduce((a, q) => a + q.w, 0); let x = r() * W0, q = Q.find(q => q.ok.length && (x -= q.w) <= 0) || Q[0]; if (!q || !q.ok.length) return null; return { kind: 'train', dest: stop, runs: q.ok, ok: tracks(q.ok), text: line(r, q.text), any: q.any, plain: q.plain, draw: canDraw(stop) ? stop : canDraw(run.dest) ? run.dest : null, key: 'train' }; }
// no common language: they talk, and then they draw
const TALK = ['Mirelo tavu? Tavu!', 'Osk lennart hovi, hovi?', 'Pelimo. Pe-li-mo!', 'Suri vanto, ama tekki?', 'Ilu? Ilu. Ilu!', 'Dovre katta minno, sa?'];
export const foreign = (q, r) => q && q.draw ? { ...q, foreign: true, text: line(r, TALK), plain: pick(r, TALK) + ' ' + pick(r, TALK) } : null;
export const BACK = { place: n => [`That was: ${n.toLowerCase()}. Very nice. Not what I asked for.`, `I have now seen the ${n.toLowerCase()}. And you again.`], track: n => [`I stood at ${n.toLowerCase()}. Nobody there goes where I go.`, `${n}, you said. The man at ${n.toLowerCase()} laughed.`], foreign: ['Ne! Ne, ne, ne.', 'Tavu? Ne tavu!'] };
export const THANKS = { place: ['Ah. Behind me the whole time.', 'You have saved a life. A small one.', 'Thank you. I will tell nobody.', 'So simple.'], train: ['Then I had better walk.', 'Finally somebody who can read a timetable.', 'Good. My feet know the way from here.'], foreign: ['Ilu! Ilu ilu!', 'Tavu. Tavu mirelo!'] };
export { firstName, nice, pick };
