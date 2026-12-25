// THE TOWN PLAN. Pure data, no three.js: the simulation imports it in node, src/town/build.js draws it.
// Same axes as layout.js: +x along the tracks (east), the town lies at x < -108. Metres. Heading h: direction (cos h, -sin h) in (x, z). People face ry: (sin ry, cos ry).
// Everybody drives on the right. Pavements are y = 1.0 (FLOOR), carriageways y = ROAD_Y. Trams and cars run along z.
export const FLOOR = 1, ROAD_Y = .86, END = 430; // END: |z| where vehicles appear and vanish
const N = Math.PI / 2, S = -Math.PI / 2; // heading north (-z), south (+z)

// ---------------------------------------------------------------- vehicles
// Station street, one lane each way. North-going traffic can take the service lane past the forecourt: kiss and ride, bus, then taxi rank.
export const street = { south: -128.6, north: -123.4, x0: -130.5, x1: -121.5, cross: [-420, -336, -252, -168, -84, 84, 168, 252, 336, 420] }; // cross = z of the side streets
export const service = { x: -114.2, bay: -110.9, kerb: -109.4, in: [[-123.4, 60], [-114.2, 50]], out: [[-114.2, -50], [-123.4, -60]], dir: 'north' };
export const medians = [[-121.3, -44.5, -116.6, -5], [-121.3, 5, -116.6, 20], [-121.3, 24, -116.6, 45]]; // planted islands between street and service lane, x0 z0 x1 z1
// Trams west of the street, never across the car lanes of the station street. [x, z, corner radius]
export const tram = { len: 27, w: 2.4, tracks: [
  { id: 'north', x: -134.8, h: N, pts: [[-134.8, END], [-134.8, -END]], stop: { x: -132.1, z: 20.5, len: 29, side: 1, y: 1.05 } },   // platform between street and track
  { id: 'south', x: -138.6, h: S, pts: [[-138.6, -END], [-138.6, END]], stop: { x: -141.3, z: 20.5, len: 29, side: -1, y: 1.05 } } ] }; // platform is the town pavement
export const bus = { len: 12, w: 2.5, lines: [{ id: '12', name: 'Hafen via station', pts: [[-123.4, END], [-123.4, 60, 6], [-114.2, 50, 6], [-114.2, 24, 4], [-110.9, 17, 4], [-110.9, 7, 4], [-114.2, 0, 4], [-114.2, -50, 6], [-123.4, -60, 6], [-123.4, -END]], stop: { x: -110.9, z: 12, h: N, len: 13, waitX: -107.6, y: 1 } }] };
export const taxi = { rank: [-41, -35.6, -30.2, -24.8, -19.4, -14].map(z => ({ x: -110.9, z, h: N })), // first in the row leaves first
  in: [[-123.4, END], [-123.4, 60, 6], [-114.2, 50, 6], [-114.2, -6, 4], [-110.9, -12, 4]], out: [[-110.9, -41], [-114.2, -47, 4], [-114.2, -50, 6], [-123.4, -60, 6], [-123.4, -END]], drop: { x: -110.9, z: -8.6, h: N }, waitX: -107.8 };
// Background traffic on the side streets keeps right: +x traffic at z+2.6, -x traffic at z-2.6; x from -720 to -141 (before the tram) unless `cross`ing.
export const sideStreets = { z: [-420, -336, -252, -168, -84, 84, 168, 252, 336, 420], x0: -720, x1: -126, off: 2.6 }, longStreets = { x: [-222, -318, -414, -510, -606], off: 2.6 };
export const walkStreet = { x0: -310, x1: -140, halfW: 7.5 }; // the boulevard: no cars at all; only the street x=-222 crosses it

// Bicycles: two-way path on the station side of the street, racks under roofs in the two outer corners of the forecourt.
const rack = [];
for (const s of [-1, 1]) for (const [zz, dir] of [[52.6, 1], [56.2, -1]]) for (let i = 0; i < 24; i++) rack.push({ x: -79.6 + i * .64, z: s * zz, h: s * dir * S, aisle: [-79.6 + i * .64, s * 54.4] }); // front wheel away from the aisle
export const bikes = { racks: rack, roofs: [[-80.4, 51.3, -64, 57.5], [-80.4, -57.5, -64, -51.3]],
  paths: [ // ride to the end, then along the aisle z = +-54.4 to the slot
    { id: 'north', pts: [[-118.9, -END], [-118.9, -61, 3], [-83, -61, 3], [-81.4, -54.4, 2], [-80, -54.4]] },
    { id: 'south', pts: [[-118.9, END], [-118.9, 61, 3], [-83, 61, 3], [-81.4, 54.4, 2], [-80, 54.4]] } ],
  crossings: [69, 114, -69, -114] }; // z where the path crosses the car park lanes: bicycles have right of way

// ---------------------------------------------------------------- buildings
// row houses: x0..x1 along the street, front at z, dir = way the front faces (0 = +z, PI = -z, PI/2 = +x)
export const SHOP_FRONT = 10.5; // |z| of the building line on the boulevard
export const houses = []; const house = o => (houses.push(o), o);
export const shops = [];
const shop = (id, type, name, x, z, ry, o = {}) => { const s = { id, type, name, x, z, ry, w: 9.4, d: 6, door: { x: x + Math.sin(ry) * .5, z: z + Math.cos(ry) * .5 }, inside: { x: x - Math.sin(ry) * 1.4, z: z - Math.cos(ry) * 1.4 }, serve: { x: x - Math.sin(ry) * 2.6, z: z - Math.cos(ry) * 2.6 }, signs: [], hours: [480, 1200], ...o }; shops.push(s); return s; };
// south side of the boulevard, first block
house({ id: 'hotel', x: -151.75, z: 20.3, w: 19.6, d: 11.5, h: 17.5, ry: Math.PI / 2, kind: 'hotel', name: 'Hotel Terminus' });
[['#e3c18f', 15.2], ['#dfa987', 13.4], ['#ead9b8', 16.6], ['#c6cdb4', 14], ['#d18f72', 15.8]].forEach(([c, h], i) => house({ id: `s${i}`, x: -163 - i * 11, z: 16.5, w: 11, d: 12, h, ry: Math.PI, c, kind: 'shop' }));
shop('t_books', 'news', 'Zeilensprung', -163, 10.5, Math.PI, { signs: ['Books we have actually read', 'Poetry: ask quietly'], hours: [540, 1140] });
shop('t_bread', 'bakery', 'Backstube Morgenrot', -174, 10.5, Math.PI, { signs: ['Open since you were asleep', 'Yesterday’s rolls, half price, full of character'], hours: [330, 1080] });
shop('t_cheese', 'grocery', 'Käse & Konsorten', -185, 10.5, Math.PI, { signs: ['It is supposed to smell', 'Four kinds of quark'], hours: [510, 1140] });
shop('t_coffee', 'coffee', 'Café Umsteigen', -196, 10.5, Math.PI, { signs: ['Missed your train? Stay.', 'Cake counts as lunch'], hours: [420, 1260] });
shop('t_clock', 'watchmaker', 'Uhren Pünktchen', -207, 10.5, Math.PI, { signs: ['Back in 5 minutes (exactly)', 'We also repair Mondays'], hours: [540, 1080] });
// Kornmarkt, west side, facing the station
[['#efe5d0', 12.6], ['#b9c6cb', 14.4], ['#e8cf9f', 11.8], ['#d9b7a0', 13.6]].forEach(([c, h], i) => house({ id: `w${i}`, x: -205, z: 40 + i * 9.6, w: 9.6, d: 12, h, ry: Math.PI / 2, c, kind: 'shop' }));
shop('t_flowers', 'florist', 'Stiel & Blüte', -199, 40, Math.PI / 2, { signs: ['Flowers for all kinds of sorry'], hours: [480, 1140], w: 8.2 });
shop('t_toys', 'toys', 'Spielwaren Kuddelmuddel', -199, 49.6, Math.PI / 2, { signs: ['Adults only if accompanied by a child', 'Model trains: fewer delays'], hours: [570, 1110], w: 8.2 });
shop('t_soup', 'restaurant', 'Zur letzten Weiche', -199, 59.2, Math.PI / 2, { signs: ['Today: soup. Tomorrow: soup.'], hours: [660, 1380], w: 8.2 });
shop('t_pharmacy', 'pharmacy', 'Hirsch-Apotheke', -199, 68.8, Math.PI / 2, { signs: ['Nothing for a broken heart. Tea, maybe.'], hours: [510, 1110], w: 8.2 });
// boulevard, second block (both sides): the shops that open their doors
shop('t_ice', 'icecream', 'Eis Pinguin', -237, -10.5, 0, { signs: ['One scoop is a sample'], hours: [600, 1320] });
shop('t_bike', 'bicycles', 'Radhaus', -248, 10.5, Math.PI, { signs: ['Town hall is elsewhere. Bells are here.'], hours: [540, 1110] });
shop('t_hats', 'hats', 'Hut ab!', -259, -10.5, 0, { signs: ['Heads measured free of charge'], hours: [600, 1110] });
for (const s of [-1, 1]) for (let i = 0; i < 7; i++) house({ id: `b${s < 0 ? 'n' : 's'}${i}`, x: -237 - i * 11, z: s * 16.5, w: 11, d: 12, h: 13 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 1.1, ry: s < 0 ? 0 : Math.PI, kind: 'shop' });
// park pavilion and the covered market in the old goods shed south of the hall
export const pavilion = { x: -178, z: -14.6, w: 13, d: 6.4 };
shop('t_pavilion', 'coffee', 'Pavillon am Teich', -178, -11.4, 0, { signs: ['Ducks do not pay. Do not serve ducks.'], hours: [540, 1290], w: 12 });
export const marketHall = { x0: -61, z0: 70.5, x1: -14, z1: 90, doorX: -38 };
shop('t_hall', 'markethall', 'Alte Güterhalle', -38, 70.5, Math.PI, { signs: ['Everything that no longer comes by rail'], hours: [420, 1200], w: 6, serve: { x: -38, z: 76 }, inside: { x: -38, z: 73 } });

// Kornmarkt: an open square; stalls Wednesday and Saturday 07:00 to 14:00
export const square = { x0: -197, z0: 34, x1: -147, z1: 76, stalls: [], pump: { x: -156, z: 55, r: 2.4 }, carousel: { x: -152.4, z: 66.4, r: 4, hours: [600, 1200] } };
['Potatoes, honest ones', 'Honey', 'Eggs', 'Mushrooms, all known', 'Wool', 'Olives', 'Apples', 'Brushes'].forEach((name, i) => { const k = i % 4, s = i < 4 ? -1 : 1; square.stalls.push({ id: `stall${i}`, name, x: -190 + k * 8, z: 55 + s * 8, ry: s < 0 ? 0 : Math.PI, w: 3.6, d: 2.2, serve: { x: -190 + k * 8, z: 55 + s * 5.9 } }); });

// ---------------------------------------------------------------- sitting down. Sitters face +local z, like layout.js
export const benches = []; const bench = (x, z, ry, n = 3) => { const dx = Math.cos(ry), dz = -Math.sin(ry); benches.push({ id: `tb${benches.length}`, x, z, ry, len: n * .7, seats: Array.from({ length: n }, (_, i) => { const t = (i - (n - 1) / 2) * .7; return { x: x + dx * t, z: z + dz * t, ry }; }) }); };
export const tables = []; const table = (shopId, x, z, turn = 0) => tables.push({ id: `tt${tables.length}`, shop: shopId, x, z, turn, seats: [0, 1].map(k => { const a = turn + k * Math.PI; return { x: x + Math.sin(a) * .85, z: z + Math.cos(a) * .85, ry: a + Math.PI }; }) });
for (const x of [-199.8, -192.2]) { table('t_coffee', x, 6.6, N); } for (const x of [-177.8, -170.2]) table('t_bread', x, 6.6, N);
for (const x of [-184, -180, -176, -172]) for (const z of [-21.6, -24.8]) table('t_pavilion', x, z, N);
for (const z of [58.4, 62.8]) for (const x of [-195.4]) table('t_soup', x, z, 0);
for (const x of [-239, -235]) table('t_ice', x, -6.6, N);
for (const x of [-154, -160, -187.4, -204, -242, -245.6, -265, -286.5, -298]) for (const s of [-1, 1]) if (s < 0 ? x != -245.6 && x != -160 : x != -187.4 && x != -242) bench(x, s * 4.3, s < 0 ? 0 : Math.PI);

// ---------------------------------------------------------------- the park (north block)
export const park = { x0: -214.5, z0: -76.5, x1: -141.8, z1: -8.4,
  pond: [{ x: -188, z: -49, rx: 17, rz: 12 }, { x: -162, z: -56, rx: 11, rz: 8 }], channel: { x0: -176, x1: -168, z: -54, half: 2.6 }, waterY: .88,
  bridge: { x: -172.4, z0: -61, z1: -43, w: 2.2, top: 1.9 }, // people climb over it: y = 1 + .9 * sin(PI * (z - z0) / (z1 - z0))
  boats: [{ x: -189, z: -46, r: 9, squash: .55 }, { x: -186, z: -51, r: 11, squash: .5 }], ducks: [{ x: -160, z: -56, r: 6 }, { x: -194, z: -52, r: 6 }],
  jetty: { x: -188, z0: -37.4, z1: -41.5, w: 2.4, hut: [-184.6, -36.4, -181.6, -33.6] },
  shore: [{ x: -196, z: -36.6, ry: Math.PI }, { x: -193, z: -35.9, ry: Math.PI }, { x: -178.5, z: -37.6, ry: Math.PI }, { x: -163.4, z: -46.6, ry: Math.PI }, { x: -159, z: -47, ry: Math.PI }, { x: -165.5, z: -65.2, ry: 0 }, { x: -186, z: -62.4, ry: 0 }, { x: -190, z: -62.4, ry: 0 }],
  bandstand: { x: -156, z: -31, r: 4.2, y: 1.7 }, pitch: { x: -156, z: -31, y: 1.7 }, listen: [{ x: -156, z: -24.6 }, { x: -158.4, z: -25 }, { x: -153.6, z: -25 }, { x: -161.6, z: -28.6 }, { x: -161.8, z: -31.4 }].map(p => ({ ...p, ry: Math.atan2(-156 - p.x, -31 - p.z) })),
  playground: { x0: -211, z0: -32, x1: -194.6, z1: -17, swings: [{ x: -208, z: -28.6, ry: 0 }, { x: -205.6, z: -28.6, ry: 0 }], slide: { top: { x: -199.6, z: -29, y: 2.6 }, end: { x: -199.6, z: -24.6, y: 1.15 }, ladder: { x: -199.6, z: -30.6 } }, sandpit: { x: -207, z: -21, r: 2.4 }, watch: [{ x: -203, z: -18.4, ry: Math.PI }, { x: -196.4, z: -22, ry: -N }] },
  willow: { x: -204, z: -62 } };
bench(-203, -16.2, Math.PI); bench(-198, -16.2, Math.PI); bench(-200, -37.2, Math.PI); bench(-175, -36.4, Math.PI); bench(-155.4, -47.9, Math.PI); bench(-151, -25, -N); bench(-187.6, -63.8, 0); bench(-162, -67.4, 0);

// ---------------------------------------------------------------- pavements for people who live in the town: straight edges, sideways room = width
// node: [x, z, y?]; edge: [a, b, width, kind?] with kind 'cross' (zebra over car lanes or tram track), 'bridge', 'path' (gravel)
export const nodeId = {}, paths = { nodes: [], edges: [] };
const n = (id, x, z, y = 1) => { nodeId[id] = paths.nodes.length; paths.nodes.push([x, z, y]); }, e = (a, b, w, k) => { if (nodeId[a] == null || nodeId[b] == null) throw new Error('town path ' + a + ' ' + b); paths.edges.push([nodeId[a], nodeId[b], w, k]); };
const chain = (ids, w, k) => ids.forEach((q, i) => i && e(ids[i - 1], q, w, k));
// forecourt side
n('portal', -107.6, 0); n('bus', -107.6, 14); n('tramGate', -107.6, 22); n('taxi', -107.6, -26); n('north', -107.6, -47); n('walk0', -100, -56); n('walk1', -100, 56); n('kerbS', -107.6, 48);
chain(['walk0', 'north', 'taxi', 'portal', 'bus', 'tramGate', 'kerbS', 'walk1'], 1.8);
// main crossing on the axis, the crossing at the tram stop, the park crossing
n('mid0', -119, 0); n('islA', -132, 0); n('axis', -143, 0); chain(['portal', 'mid0'], 6, 'cross'); chain(['mid0', 'islA'], 6, 'cross'); chain(['islA', 'axis'], 6, 'cross');
n('mid1', -119, 22); n('stopN', -132.1, 22); chain(['tramGate', 'mid1', 'stopN'], 2.4, 'cross'); n('stopN2', -132.1, 8); chain(['islA', 'stopN2', 'stopN'], 1.4); n('stopNend', -132.1, 33); e('stopN', 'stopNend', 1.4);
n('mid2', -119, -47); n('islP', -132, -47); n('parkE', -141, -47); chain(['north', 'mid2', 'islP', 'parkE'], 2.4, 'cross');
// pavement in front of the hotel and along the park
n('stopS', -143.6, 20.5); n('hotelS', -143.6, 33); n('sqNE', -143.6, 44); n('sqSE', -143.6, 75.2); chain(['axis', 'stopS', 'hotelS', 'sqNE', 'sqSE'], 2); n('parkNE', -141, -75.2); n('parkSE', -141, -7); chain(['axis', 'parkSE', 'parkE', 'parkNE'], 1.4);
// boulevard: the middle, and the pavement along the shop windows
const X1 = [-150, -163, -174, -178, -185, -196, -207, -213]; X1.forEach(x => n('m' + x, x, 0)); chain(['axis', ...X1.map(x => 'm' + x)], 5);
n('f-146', -146, 9); const F1 = [-157.4, -163, -174, -185, -196, -207, -213]; F1.forEach(x => n('f' + x, x, 9)); chain(['f-146', ...F1.map(x => 'f' + x)], 1.4); e('axis', 'f-146', 2); for (const x of [-163, -174, -185, -196, -207, -213]) e('m' + x, 'f' + x, 1.6);
n('m-231', -231, 0); e('m-213', 'm-231', 5, 'cross'); const X2 = [-237, -248, -259, -270, -281, -292, -303, -311]; X2.forEach(x => { n('m' + x, x, 0); n('f' + x, x, 9); n('g' + x, x, -9); e('m' + x, 'f' + x, 1.6); e('m' + x, 'g' + x, 1.6); }); chain(['m-231', ...X2.map(x => 'm' + x)], 5); chain(X2.map(x => 'f' + x), 1.4); chain(X2.map(x => 'g' + x), 1.4);
// Kornmarkt
n('alleyN', -213.2, 9); n('alleyS', -213.2, 75.2); e('f-213', 'alleyN', 1); e('alleyN', 'alleyS', 1.2); n('sqW0', -196.9, 36); n('sqW1', -196.9, 75.2); n('sqE0', -160.5, 36); n('sqE1', -160.5, 75.2); n('sqMid', -193.5, 55); n('sqMidE', -162, 55);
e('hotelS', 'sqNE', 2); e('sqNE', 'sqE0', 2.4); e('sqE0', 'sqW0', 2); e('sqW1', 'sqE1', 2); e('sqE1', 'sqSE', 2); e('sqW1', 'alleyS', 1.6); for (const [a, z] of [['q0', 40], ['q1', 49.6], ['q4', 68.8]]) n(a, -197.6, z); n('q2w', -197.6, 55); n('q3w', -197.6, 66);
chain(['sqW0', 'q0', 'q1', 'q2w', 'q3w', 'q4', 'sqW1'], .8); chain(['q2w', 'sqMid', 'sqMidE', 'sqE0'], 2.4); e('sqMidE', 'sqE1', 2);
// park
n('gateS', -168, -8.4); n('gateS0', -168, 0); n('pS', -168, -20); n('pBand', -164, -28); n('pMid', -170, -36); n('pBr1', -172.4, -42); n('pBr0', -172.4, -61.6); n('pShoreE', -163, -44.4); n('pE', -147, -47); n('pNE', -147, -66); n('pN', -166, -70); n('pNW', -190, -70); n('pW', -211, -60); n('pW1', -210, -36); n('pSh', -194, -34); n('pPlay', -191.4, -26); n('pSW', -191, -13); n('gateW', -191, 0); n('pHut', -183, -31.4); n('pBandE', -148, -34);
e('m-163', 'gateS0', 5); e('gateS0', 'gateS', 3); chain(['gateS', 'pS', 'pBand', 'pMid', 'pBr1'], 2, 'path'); e('pBr1', 'pBr0', 1.2, 'bridge'); chain(['pBr0', 'pN', 'pNW', 'pW', 'pW1', 'pSh', 'pHut', 'pMid'], 1.8, 'path'); chain(['pBr1', 'pShoreE', 'pE', 'pNE', 'pN'], 1.8, 'path'); e('parkE', 'pE', 2, 'path'); chain(['pE', 'pBandE'], 1.8, 'path'); n('pBandS', -150, -22); chain(['pBandE', 'pBandS', 'pS'], 1.8, 'path'); chain(['pSh', 'pPlay', 'pSW', 'gateW'], 1.8, 'path');
export const dogLoop = ['pS', 'pBand', 'pMid', 'pHut', 'pSh', 'pW1', 'pW', 'pNW', 'pN', 'pNE', 'pE', 'pBandE', 'pBandS'].map(k => nodeId[k]);
// streets around: over the side streets z = +-84 to the houses opposite
for (const s of [-1, 1]) { const q = s < 0 ? 'N' : 'S'; n('o' + q + 'E', -143.6, s * 93); n('o' + q + 'W', -213.2, s * 93); e('o' + q + 'E', 'o' + q + 'W', 1.6); n('end' + q + 'E', -143.6, s * 158); n('end' + q + 'W', -213.2, s * 158); e('o' + q + 'E', 'end' + q + 'E', 1.4); e('o' + q + 'W', 'end' + q + 'W', 1.2); }
n('parkNE2', -143.6, -75.2); e('parkNE', 'parkNE2', 1.4); n('parkNW', -213.2, -75.2); e('parkNE2', 'parkNW', 1.2); n('parkSW', -213.2, -9); e('parkNW', 'parkSW', 1.2); e('parkSW', 'm-213', 1.6); e('parkNE2', 'oNE', 2.4, 'cross'); e('parkNW', 'oNW', 2, 'cross'); e('sqSE', 'oSE', 2.4, 'cross'); e('alleyS', 'oSW', 2, 'cross');
// second block: side pavements lead out of sight
for (const s of [-1, 1]) { const q = s < 0 ? 'N' : 'S'; n('w' + q, -231, s * 9); e('w' + q, (s < 0 ? 'g' : 'f') + '-237', 1.4); e('w' + q, 'm-231', 1.4); n('end' + q + 'M', -231, s * 74); e('w' + q, 'end' + q + 'M', 1); n('end' + q + 'B', -311, s * 74); e((s < 0 ? 'g' : 'f') + '-311', 'end' + q + 'B', 1); }
// along the car parks (station side of the street) and to the market hall
for (const s of [-1, 1]) { const q = s < 0 ? 'N' : 'S'; n('c' + q + '0', -107.8, s * 64.6); n('c' + q + '1', -107.8, s * 73.4); n('c' + q + '2', -107.8, s * 109.6); n('c' + q + '3', -107.8, s * 118.4); n('end' + q + 'C', -107.8, s * 170); e(s < 0 ? 'walk0' : 'walk1', 'c' + q + '0', 1.6); e('c' + q + '0', 'c' + q + '1', 1.4, 'cross'); e('c' + q + '1', 'c' + q + '2', 1.4); e('c' + q + '2', 'c' + q + '3', 1.4, 'cross'); e('c' + q + '3', 'end' + q + 'C', 1.6); }
n('hallA', -96, 59.2); n('hallB', -65, 59.4); n('hallC', -64.6, 66.4); n('hallD', -38, 66.4); n('hallIn', -38, 73); chain(['walk1', 'hallA', 'hallB', 'hallC', 'hallD'], 1.6); e('hallD', 'hallIn', 2.4);

// which node belongs to each shop, stall, home. Someone at a door walks straight from node to door.
const near = (x, z, only) => { let b = 0, bd = 1e9; paths.nodes.forEach((q, i) => { if (only && !only(i)) return; const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
for (const s of shops) s.node = near(s.door.x + Math.sin(s.ry) * 1.2, s.door.z + Math.cos(s.ry) * 1.2); shops.find(s => s.id == 't_pavilion').node = nodeId['m-178']; shops.find(s => s.id == 't_hall').node = nodeId.hallD;
export const homes = [], ends = Object.keys(nodeId).filter(k => k.startsWith('end')).map(k => nodeId[k]);
const home = (x, z, ry) => homes.push({ id: `home${homes.length}`, x, z, ry, node: near(x + Math.sin(ry) * 1.2, z + Math.cos(ry) * 1.2) });
for (const x of [-168.3, -179.3, -190.3, -201.3]) home(x, 10.4, Math.PI); for (const x of [-242.3, -253.3, -264.3, -275.3, -286.3, -297.3]) { home(x, 10.4, Math.PI); home(x, -10.4, 0); }
for (const s of [-1, 1]) for (const x of [-150, -166, -182, -198, -209]) home(x, s * 94.4, s < 0 ? 0 : Math.PI); // on z = +-93: walk along the edge to the door's x
for (const [x, z, ry] of [[-198.9, 44.8, N], [-198.9, 54.4, N], [-198.9, 64, N]]) home(x, z, ry);
// spots on the forecourt and the boulevard from which the clock is watched at noon
export const clock = { x: -56, z: -68, y: 38.8, ritual: { y: 29.2, r: 5.9 }, watch: [[-100, -44], [-94, -40], [-88, -44], [-84, -40], [-79, -43], [-91, -47], [-97, -36], [-73, -40], [-87, -52], [-101, -50]].map(([x, z]) => ({ x, z, ry: Math.atan2(-56 - x, -68 - z) })) };
// what station people must also walk around on the forecourt (rects x0 z0 x1 z1). Racks: only the bicycles, the aisle stays free
export const solids = [[-61, 101, -9, 124], [-91.7, -5.7, -80.3, 5.7], ...[-48, -27, -11.5, 11.5, 27, 48].flatMap(z => [-78, -95].filter(x => x == -78 || Math.abs(z) != 27).map(x => [x - 1.15, z - 1.15, x + 1.15, z + 1.15])), [-80.2, 51.6, -64.4, 53.6], [-80.2, 55.2, -64.4, 57.2], [-80.2, -53.6, -64.4, -51.6], [-80.2, -57.2, -64.4, -55.2]];
// the canal: south from a tunnel in the hills, under ten station tracks, through a lock, under the S line into the lake. y = water level
// the harbour: a basin west of the canal, beside the throat. Water inside x0..x1, z0..z1 at canal.y; steps to sit on in the south, going down towards -z from y 1 in five steps of .74, 2 m deep
export const harbour = { x0: 156, x1: 207.5, z0: -116, z1: -90, steps: { x0: 164, x1: 196, z: -80 }, crane: { x: 178, z: -120.4 } };
export const canal = { half: 4.5, y: -3.6, pts: [[212, -452], [212, 404], [216, 440], [238, 505], [285, 575], [360, 625]], lock: { z0: 372, z1: 396 }, yAfter: -2, boat: { len: 14, w: 2.1 } };
// ---------------------------------------------------------------- places further out where people sit (src/sim/townplaces.js): harbour, beer garden, boules, depot canteen
// added after the homes, so that no door changes its node
{ const hx = harbour.steps, WY = canal.y;
  n('hN0', -96, -59.2); n('hN1', -65, -59.6); n('hN2', -6, -60.2); n('hN3', 0, -64.2, .85); n('hN4', 147, -64.2, .85); n('hN5', 147.6, -77.2); n('endHN', 147.6, -158); // along the north side of the station
  chain(['walk0', 'hN0', 'hN1', 'hN2', 'hN3', 'hN4'], 1.4); e('hN4', 'hN5', 1.6); e('hN5', 'endHN', 1.4);
  n('hP0', 158, -79.2); n('hP1', 170, -76.9); n('hP2', 182, -79.5); n('hP3', 199, -79.8); chain(['hN5', 'hP0', 'hP2', 'hP3'], 1); chain(['hN5', 'hP1', 'hP2'], .8); // promenade above the steps
  for (let i = 0; i < 4; i++) n('hS' + i, 182, -81 - i * 2 - .4, 1 - (i + 1) * .74); n('hL', 182, -91.6, WY + .42); chain(['hP2', 'hS0', 'hS1', 'hS2', 'hS3', 'hL'], .8); // the stairs in the middle
  n('hB0', 204.1, -89, 1.02); n('hB1', 204.1, -117, 1.02); n('hQ1', 192, -117.9); n('hQ2', 155, -118.4); n('hW', 155, -89); chain(['hP3', 'hB0', 'hB1', 'hQ1', 'hQ2', 'hW', 'hP0'], 1); // over the lifting bridge and round the basin
  n('gW', -64.2, 93); n('gM', -42.4, 93); n('gG', -42.4, 101); chain(['hallC', 'gW', 'gM', 'gG'], 1.2); [102.8, 108.5, 115.5, 121.6].forEach((z, r) => { ['a', 'b', 'c', 'd'].forEach((c, k) => n('g' + c + r, [-55.6, -48.4, -41.2, -34][k], z)); chain(['ga' + r, 'gb' + r, 'gc' + r, 'gd' + r], .4); }); chain(['gG', 'gc0', 'gc1', 'gc2', 'gc3'], .8); // beer garden: aisles between the tables
  n('gE', -24.6, 100); n('gB', -25.4, 109); n('gB1', -25.4, 115.2); e('gM', 'gE', 1.2); chain(['gE', 'gB', 'gB1'], .8);
  n('cDoor', 252, 149, -.3); n('cYard', 246.5, 122, -.3); e('cDoor', 'cYard', 1); }
export const places = (() => { const H = harbour, node = k => nodeId[k], steps = [], quay = [], garden = [], canteen = [], up = Math.PI;
  for (let i = 0; i < 4; i++) for (let x = H.steps.x0 + 1.4; x < H.steps.x1 - 1; x += .95) if (Math.abs(x - 182) > 1.7) steps.push({ x, z: -81.85 - i * 2, y: 1 - (i + 1) * .74, sink: .45, ry: up, node: node('hS' + i), row: i });
  for (const x of [165.5, 172.5, 187.5, 194.5]) for (const q of [-.5, .5]) quay.push({ x: x + q, z: -78.4, y: 1, ry: up, node: node(x < 180 ? 'hP1' : 'hP2') });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (i == 3 && j == 2) continue; const x = -52 + i * 7.2, z = 105 + j * 7; for (const s of [-1, 1]) for (const q of [-.65, .65]) garden.push({ x: x + q, z: z + s * .72, y: 1, ry: s < 0 ? 0 : up, node: node('g' + 'abcd'[i] + (j + (s > 0 ? 1 : 0))), table: i * 3 + j }); }
  for (let i = 0; i < 4; i++) { const x = 245 + i * 2.7 + (i > 1 ? 5 : 0); for (const s of [-1, 1]) canteen.push({ x: x + s * .35, z: 148 + s * .75, y: -.3, ry: s < 0 ? 0 : up, node: node('cDoor') }); }
  return { steps, quay, garden, canteen, swans: [171, 175.6, 187, 191].map(x => ({ x, z: -93, y: canal.y + .42, ry: up, node: node('hL') })), kiosk: [190.8, 192, 193.2].map(x => ({ x, z: -118.9, y: 1, ry: up, node: node('hQ1') })),
    boat: [[193, -114.35], [195.1, -114.3], [193, -110.85], [195.3, -110.9]].map(([x, z]) => ({ x, z, y: canal.y + 1.1, ry: z < -112 ? 0 : up })), houseboat: { x: 158.9, z: -109, y: canal.y + .98, ry: up }, bench: [[-21.5, 116.2], [-20.5, 116.2], [-13.5, 116.2], [-12.5, 116.2]].map(([x, z]) => ({ x, z, y: 1, ry: up, node: node('gB1') })),
    boules: { ends: [{ x: -22.6, z: 111.4, ry: Math.PI / 2 }, { x: -22.4, z: 112.9, ry: Math.PI / 2 }], jack: { x: -13, z: 112 } }, bar: { x: -33.4, z: 116.4, node: node('gd2') }, round: ['hP2', 'hP3', 'hB0', 'hB1', 'hQ1', 'hQ2', 'hW', 'hP0'].map(node),
    bus: { pts: [[330, -72.2], [186, -72.2, 8], [178, -74, 6], [163, -74, 6], [155, -72.2, 8], [143.7, -72.2, 7], [143.7, -300]], x: 170, wait: { x: 170, z: -76.8, node: node('hP1') } } }; })();
