// COO: every word, price and place. No logic here except small geometry for where birds sit.
import { COLS } from '../../layout.js';
export const ZONES = {
  hall: { name: 'Waiting garden', at: [-37, 1, 0], tol: 7, say: 'Benches, sandwiches, people with time to be careless.' },
  south: { name: 'Krume’s corner', at: [-44, 1, 36], tol: 4, say: 'The bakery. The best crumbs in the building and the shortest tempers.' },
  north: { name: 'Coffee corner', at: [-50, 1, -36], tol: 4, say: 'Biscuits and spilt coffee. Quiet, thin pickings.' },
  plat: { name: 'Platforms', at: [20, 1, 0], tol: 7, say: 'A long flight, but nobody finishes a pretzel while running.' },
  plaza: { name: 'Forecourt', at: [-84, 1, 14], tol: 12, say: 'Open sky. Nobody minds you here. The hawk does not mind you either.' },
};
export const zoneOf = (x, z) => x > -5 ? (x < 175 && Math.abs(z) < 50 ? 'plat' : null) : x > -62 ? (z > 28 ? 'south' : z < -28 ? 'north' : 'hall') : x > -108 && Math.abs(z) < 58 ? 'plaza' : null;
// what a bird can be told to do. The first five are places to eat.
export const POSTS = {
  hall: { name: 'Waiting garden', col: '#f2b632', food: 1 }, south: { name: 'Krume’s corner', col: '#f0803a', food: 1 }, north: { name: 'Coffee corner', col: '#b98a5e', food: 1 }, plat: { name: 'Platforms', col: '#d9c93a', food: 1 }, plaza: { name: 'Forecourt', col: '#9cc443', food: 1 },
  twig: { name: 'Twigs and shiny things', col: '#1f9c86', say: 'Trees on the forecourt, coins under the parking meters.' },
  nest: { name: 'Sitting on eggs', col: '#ff6f86', say: 'Each sitter minds three eggs a night.' },
  watch: { name: 'Lookouts', col: '#3f86e0', say: 'Children scare fewer birds. The hawk is seen earlier.' },
  charm: { name: 'Charmers', col: '#9a5be0', say: 'Bow to contented people. They give, and they forgive.' },
  loaf: { name: 'Loafing', col: '#8b8798', say: 'Laps round the clock. Good for morale, useless for supper.' },
};
export const FOOD = ['hall', 'south', 'north', 'plat', 'plaza'];
export const TRAITS = {
  bold: ['Bold', 'Does not fly up for children.'], shy: ['Shy', 'Nobody notices this one. Counts half towards a crowd.'], greedy: ['Big crop', 'Carries two crumbs more and eats one more.'], nimble: ['Nimble', 'Flies a quarter faster.'],
  handsome: ['Handsome', 'Charms people twice as well.'], broody: ['Broody', 'Minds twice as many eggs.'], sharp: ['Sharp-eyed', 'Counts as two lookouts.'], onefoot: ['One foot', 'Lands slowly. People share with this one first.'], plain: ['Dependable', 'Turns up.'],
};
export const NAMES = 'Kurt,Frau Gurr,Ottilie,Bruno,Magda,Herr Taube,Lisbeth,Egon,Wilma,Falko,Trudi,Anselm,Rosl,Ignaz,Berta,Horst,Edda,Ludo,Gisela,Pankraz,Hedwig,Ulf,Minna,Oskar,Zita,Konrad,Elfriede,Jupp,Irmgard,Moritz,Käthe,Balthasar,Lotte,Heinz,Adele,Severin,Rike,Volkmar,Hilde,Emil,Traute,Gustl,Paula,Knut,Dorle,Alois,Senta,Fritz,Ilse,Veit,Agnes,Hanno,Marlies,Rudi,Clothilde,Bertram,Fanny,Jost,Walburga,Pepi,Theda,Leopold,Nanni,Arno,Josefa,Tilo,Erna,Kasimir,Bine,Wendelin,Afra,Hubert,Selma,Quirin,Meta,Dietmar,Lore,Ferdl,Gerlinde,Joachim,Hanne,Valentin,Roswitha,Benno,Ursel,Lorenz,Frieda,Detlef,Annegret,Poldi,Hertha,Eugen,Cilli,Rainer,Wally,Titus,Gundula,Sepp,Margret,Ansgar,Friedl,Hartmut,Elke,Notker,Inge,Schorsch,Bärbel,Odilo,Thekla,Udo'.split(',');
export const MORPHS = ['blue bar', 'chequered', 'red', 'white', 'black', 'pied'];
// PLACES. slots(k, n): where nest k sits. Every one is a real spot in the building.
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i / Math.max(1, n - 1), i));
export const PLACES = {
  ledge: { name: 'The old gantry', at: [-34, 13, 10.2], beds: 10, twigs: 0, start: true, say: 'Rust, a view of the clock, and home. It has always been yours.', view: { d: 58, yaw: 172, pitch: 24 },
    nests: row(10, u => [-50 + u * 32, 13.32, 10.2 + (u * 9 % 2 < 1 ? .28 : -.28)]), up: [{ id: 'straw', name: 'Double bunks', twigs: 12, say: 'Six more beds.', beds: 6 }, { id: 'curtain', name: 'Draught curtain', twigs: 10, say: 'Everyone eats a quarter less in the cold months.' }] },
  gantry: { name: 'The second gantry', at: [-34, 13, -10.2], beds: 12, twigs: 12, fame: 2, say: 'Same rust, morning sun. Families ask for it by name.', view: { d: 58, yaw: 188, pitch: 24 },
    nests: row(11, u => [-51 + u * 34, 13.32, -10.2 + (u * 10 % 2 < 1 ? .28 : -.28)]), up: [{ id: 'nursery', name: 'Nursery', twigs: 16, say: 'Every sitter minds one more egg.' }, { id: 'bunks', name: 'More bunks', twigs: 18, say: 'Ten more beds.', beds: 10 }] },
  trees: { name: 'The forecourt planes', at: [-78, 5, 11.5], beds: 10, twigs: 14, fame: 1, say: 'Traditional. Damp. Twigs on the doorstep.', open: true, view: { d: 46, yaw: 205, pitch: 22 },
    nests: row(10, (u, i) => [[-78, 11.5], [-78, -11.5], [-95, 11.5], [-95, -11.5]][i % 4].map((v, k) => v + (k ? Math.cos(i * 2.3) : Math.sin(i * 2.3)) * 1.9)).map(([x, z], i) => [x, 8.5 + (i % 3) * .35, z]), up: [{ id: 'weave', name: 'Weaving school', twigs: 12, say: 'Half as many twigs again from every trip.' }, { id: 'blossom', name: 'Sit prettily', twigs: 8, say: 'Eight more birds are welcome on the forecourt.' }] },
  lamps: { name: 'The lamp arms', at: [30, 5, 18], beds: 14, twigs: 22, fame: 4, say: 'Over platforms 3 to 8. Warm feet, and supper arrives by train.', view: { d: 60, yaw: 215, pitch: 18 },
    nests: COLS.slice(0, 4).flatMap(x => [-18, 18].flatMap(z => [-1.1, 1.1].map(o => [x, 5.06, z + o]))).slice(0, 14), up: [{ id: 'warm', name: 'Lamp warmth', twigs: 18, say: 'Eggs cost one crumb less.' }, { id: 'gap', name: 'Mind the gap', twigs: 12, say: 'Six more birds are overlooked on the platforms.' }] },
  board: { name: 'The departure board', at: [-9, 12, 24], beds: 16, twigs: 30, fame: 7, say: 'Four hundred kilos of warm machinery. Everybody looks at it all day.', view: { d: 52, yaw: 190, pitch: 16 },
    nests: row(16, (u, i) => [-9, 12.14, (i % 2 ? 1 : -1) * (16.5 + (i >> 1) * 2.1)]), up: [{ id: 'read', name: 'Read the trains', twigs: 20, say: 'Platform birds meet arriving trains and carry one crumb more.' }, { id: 'flaps', name: 'Behind the flaps', twigs: 24, say: 'Ten more beds. Letters will fall off.', beds: 10 }] },
  clock: { name: 'The great clock', at: [-33, 9, 0], beds: 6, twigs: 18, shiny: 2, fame: 8, say: 'The finest address in Sankt Aurel. Small. Extremely visible.', view: { d: 34, yaw: 200, pitch: 20 },
    nests: row(6, (u, i) => [-33 + Math.sin(i * 1.047) * 1.05, 9.44, Math.cos(i * 1.047) * 1.05]), up: [{ id: 'hand', name: 'Sit on the minute hand', twigs: 10, say: 'The station runs late, so you are always early. All flights a fifth faster. The clock keeper will remember.' }, { id: 'polish', name: 'Polish the glass', twigs: 10, say: 'With feathers. Goodwill rises by ten, and a little every night.' }] },
  awning: { name: 'Krume’s awning', at: [-54, 5.4, 42.6], beds: 8, twigs: 26, fame: 10, say: 'Directly above the croissants. A great responsibility.', view: { d: 30, yaw: 262, pitch: 22 },
    nests: row(8, u => [-58.4 + u * 8.8, 5.72, 42.35]), up: [{ id: 'crust', name: 'The burnt ones', twigs: 16, say: 'The apprentice drops an extra crust with every sale.' }, { id: 'still', name: 'Sit still and look carved', twigs: 14, say: 'Four more birds are overlooked in the corner.' }] },
  tower: { name: 'The clock tower', at: [-56, 35, -68], beds: 20, twigs: 44, open: true, fame: 3, say: 'Wind, bells, and the whole valley. The ancestors lived here.', view: { d: 70, yaw: 215, pitch: 10 },
    nests: row(20, (u, i) => { const s = i / 20 * 4, k = s | 0, t = (s - k) * 9.6 - 4.4; return [[-56 + t, 34.84, -68 + 4.8], [-56 + 4.8, 34.84, -68 - t], [-56 - t, 34.84, -68 - 4.8], [-56 - 4.8, 34.84, -68 + t]][k]; }), up: [{ id: 'post', name: 'Watch post', twigs: 18, say: 'The hawk is seen eight seconds earlier.' }, { id: 'belfry', name: 'Open the belfry', twigs: 30, say: 'Fourteen more beds, all of them loud.', beds: 14 }] },
  larder: { name: 'Locker 34', at: [-60.4, 3.2, 10.5], beds: 0, twigs: 10, say: 'Unclaimed since 1998. Holds 100 more crumbs.', store: 100, view: { d: 26, yaw: 10, pitch: 18 },
    nests: [], up: [{ id: 'dry', name: 'Dry shelf', twigs: 10, say: 'Nothing goes stale overnight.' }, { id: 'l35', name: 'Locker 35', twigs: 14, say: 'Room for 150 more crumbs.', store: 150 }] },
  bath: { name: 'The fountain', at: [-86, 2, 0], beds: 0, twigs: 12, say: 'A clean pigeon is hardly a pigeon at all. Notoriety drops by 3 more each night.', view: { d: 34, yaw: 205, pitch: 24 },
    nests: [], up: [{ id: 'soap', name: 'Morning baths', twigs: 10, say: 'Another 4 off your notoriety each night.' }, { id: 'coins', name: 'Fish for wishes', twigs: 6, say: 'Three shiny things each night. They were only wishes.' }] },
};
export const LESSONS = {
  lid: { name: 'Wait for the lid', shiny: 3, say: 'Full bins spill twice as much.' }, walk: { name: 'Walk, don’t flap', shiny: 5, say: 'A quarter more birds are overlooked everywhere.' }, crop: { name: 'Bigger mouthfuls', shiny: 5, say: 'Every bird carries one crumb more.' },
  form: { name: 'Fly in formation', shiny: 6, say: 'Everyone flies a sixth faster.' }, wet: { name: 'Ignore the weather', shiny: 3, say: 'Rain and snow no longer slow you down.' }, mob: { name: 'Shout together', shiny: 4, say: 'Counts half as many again when mobbing. Hawks miss more.' }, eyes: { name: 'The left eye', shiny: 5, say: 'Charmers succeed half as often again.' },
};
export const SEASONS = [
  { name: 'Spring', col: '#7fae3c', goal: 'Be 14 birds by the end of spring', line: 'Six birds, one gantry, a building full of weather that drops food.' },
  { name: 'Summer', col: '#e8a21c', goal: 'Be 28 birds and see off the gulls once', line: 'Holidays. Ice cream. And something large and white, from Seeblick.' },
  { name: 'Autumn', col: '#cf5b2a', goal: 'Be 50 birds with 100 crumbs put by', line: 'The wine festival, then fog. Winter is already asking questions.' },
  { name: 'Winter', col: '#4f7fc0', goal: 'Win five of the council’s seven votes', line: 'The Christmas market. Then the council meets about you.' },
];
// eight days: [week, day], two shifts each [name, minute]; hawk = shift in which the falconer calls
export const DAYS = [
  { s: 0, name: 'A Tuesday in March', w: 11, d: 1, win: [['Morning rush', 440], ['Evening rush', 1030]] },
  { s: 0, name: 'Easter getaway', w: 12, d: 3, win: [['Late morning', 560], ['Evening rush', 1015]], hawk: 1 },
  { s: 1, name: 'First day of the holidays', w: 25, d: 4, win: [['Morning', 520], ['Lunch', 750]], gulls: 1 },
  { s: 1, name: 'A Saturday in July', w: 30, d: 5, win: [['Late morning', 670], ['Evening', 1060]], gulls: 1, hawk: 0 },
  { s: 2, name: 'Wine festival', w: 38, d: 5, win: [['Late morning', 690], ['Evening', 1100]], gulls: 1, hawk: 1 },
  { s: 2, name: 'Fog and lanterns', w: 44, d: 2, win: [['Morning rush', 460], ['Evening rush', 1025]], gulls: 1 },
  { s: 3, name: 'Last market Saturday', w: 50, d: 5, win: [['Late morning', 680], ['Evening', 1050]], gulls: 1, hawk: 1 },
  { s: 3, name: 'The last week of the year', w: 51, d: 6, win: [['Late morning', 640], ['Afternoon', 900]], gulls: 1, hawk: 0 },
];
export const MEMOS = [
  { at: 25, id: 'signs', head: 'Please do not feed the pigeons', body: 'Signs have been put up. Passengers are reminded that crumbs are the property of the railway.', does: 'People drop a sixth less.' },
  { at: 45, id: 'sweep', head: 'Additional sweeping', body: 'Cleaning staff will prioritise anything a pigeon has looked at.', does: 'Cleaners sweep a wider path.' },
  { at: 65, id: 'spikes', head: 'Spikes', body: 'Spikes have been fitted where the birds appear most comfortable.', does: 'Your most famous place loses half its beds.' },
  { at: 82, id: 'falconer', head: 'Standing order: falconer', body: 'Herr Greif will now visit every day. He has asked for a parking space.', does: 'The hawk comes every day.' },
];
export const COUNCIL = [
  { id: 'manager', who: 'Direktorin Haldt', role: 'station manager', ask: 'Notoriety under 40', ok: c => c.fame < 40, num: c => `now ${Math.round(c.fame)}` },
  { id: 'baker', who: 'Frau Krume', role: 'bakery', ask: 'See off the gulls three times', ok: c => c.routs >= 3, num: c => `${c.routs} so far` },
  { id: 'cleaner', who: 'Herr Blum', role: 'cleaning', ask: 'Pick up 1,000 crumbs before he has to', ok: c => c.total.crumbs >= 1000, num: c => `${Math.round(c.total.crumbs)} so far` },
  { id: 'falconer', who: 'Herr Greif', role: 'falconer', ask: 'Lose fewer than 5 birds to his hawk', ok: c => c.total.taken < 5, num: c => `${c.total.taken} lost` },
  { id: 'child', who: 'Mila, 7', role: 'passengers’ delegate', ask: 'Goodwill of 60', ok: c => c.good >= 60, num: c => `now ${Math.round(c.good)}` },
  { id: 'clock', who: 'Uhrmacher Senn', role: 'clock keeper', ask: 'A clock that is on time, with a pigeon family in it', ok: c => !!c.places.clock && c.places.clock.up != 'hand', num: c => c.places.clock ? c.places.clock.up == 'hand' ? 'it is late' : 'on time' : 'nobody lives there' },
  { id: 'tourist', who: 'Herr Adebayo', role: 'tourist office', ask: 'A flock of 80, for the postcards', ok: c => c.birds.length >= 80, num: c => `${c.birds.length} birds` },
];
