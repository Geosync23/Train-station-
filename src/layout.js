// THE STATION PLAN. Single source of truth for where everything is. Metres.
// +X = out along the tracks (east), -X = the city. Z = across the tracks. Buffers near x=3.
// Rail top y=0. Every walkable floor in the station and plaza is y=FLOOR.
export const FLOOR = 1.0;
export const HALL = { x0: -62, x1: -5, z0: -50, z1: 50 };       // the great concourse
export const SHED = { x0: -5, x1: 166, z0: -50, z1: 50 };        // glass over the platforms
export const PLAZA = { x0: -108, x1: -62, z0: -58, z1: 58 };     // forecourt
export const PLATFORM = { x0: -5, x1: 178, halfW: 4.5 };

// 5 island platforms, 10 tracks. track n (1..10)
export const platforms = [-36, -18, 0, 18, 36].map((z, i) => ({ id: i, z, name: `${i * 2 + 1}–${i * 2 + 2}`, tracks: [i * 2 + 1, i * 2 + 2] }));
export const trackZ = n => platforms[(n - 1) >> 1].z + (n % 2 ? -6.3 : 6.3);
export const trackPlatform = n => (n - 1) >> 1;
export const BUFFER_X = 5;            // front of a stopped train
// fare gates: 6 lanes per platform at x=-5. lane 0-2 outbound (to trains), 3-5 inbound (to city)
export const gates = platforms.flatMap(p => [0, 1, 2, 3, 4, 5].map(k => ({ id: `gate${p.id}_${k}`, platform: p.id, x: -5, z: p.z - 2.5 + k, dir: k < 3 ? 'out' : 'in' })));

export const entrances = [
  ...[-40, -20, 0, 20, 40].map((z, i) => ({ id: `door${i}`, kind: 'street', name: ['North door', 'Linden door', 'Grand portal', 'Market door', 'South door'][i], x: -62, z, w: i == 2 ? 10 : 6 })),
  { id: 'metro0', kind: 'metro', name: 'U-Bahn stairs north', x: -88, z: -34, w: 4 }, { id: 'metro1', kind: 'metro', name: 'U-Bahn stairs south', x: -88, z: 34, w: 4 },
  { id: 'taxi', kind: 'taxi', name: 'Taxi rank', x: -104, z: -16, w: 6 }, { id: 'bus', kind: 'bus', name: 'Tram stop', x: -106, z: 18, w: 14 },
  { id: 'walk0', kind: 'walk', name: 'Lindenallee', x: -100, z: -56, w: 6 }, { id: 'walk1', kind: 'walk', name: 'Market street', x: -100, z: 56, w: 6 },
];

// FACILITIES. face = outward unit vector toward customers. serve = [{x,z}] positions where a customer stands.
// staffAt = positions of workers. queue grows from serve along qdir. foot = solid footprint [x0,z0,x1,z1].
const F = [];
const add = o => (F.push({ staffAt: [], seats: [], ...o }), o);
// Shops in the two end walls (north z=-50, south z=+50), 10m bays, 8m deep, open fronts
const bays = [[-54, 'coffee', 'Kaffeewerk', 'bakery', 'Krume Bakery'], [-43, 'book', 'Papier & Post', 'market', 'Quick Markt']];
const shop = (id, type, name, x, north, serveN, extra = {}) => {
  const s = north ? 1 : -1, zf = north ? -42 : 42;
  add({ id, type, name, x, z: north ? -46 : 46, ry: north ? 0 : Math.PI, face: [0, s], qdir: [0, s], w: 10, d: 8,
    foot: [x - 5, north ? -50 : 42, x + 5, north ? -42 : 50],
    serve: Array.from({ length: serveN }, (_, i) => ({ x: x + (i - (serveN - 1) / 2) * 2.6, z: zf + s * .7 })),
    staffAt: Array.from({ length: serveN }, (_, i) => ({ x: x + (i - (serveN - 1) / 2) * 2.6, z: zf - s * 1.6 })), ...extra });
};
shop('coffee', 'coffee', 'Kaffeewerk', -54, true, 3); shop('book', 'news', 'Papier & Post', -43, true, 2);
shop('pharmacy', 'pharmacy', 'Apotheke am Gleis', -32, true, 2); shop('wcN', 'toilet', 'Toilets', -21, true, 4, { cubicles: 14 });
shop('bakery', 'bakery', 'Krume', -54, false, 3); shop('market', 'grocery', 'Quick Markt', -43, false, 3);
shop('noodle', 'restaurant', 'Nudelhaus', -32, false, 3); shop('lounge', 'lounge', 'First Lounge', -21, false, 1, { capacity: 30 });
// Ticket office island: six staffed windows facing the city
add({ id: 'tickets', type: 'ticketOffice', name: 'Ticket office', x: -38, z: -26, ry: 0, w: 6, d: 19, face: [-1, 0], qdir: [-1, 0], foot: [-41, -35.5, -35, -16.5],
  serve: [0, 1, 2, 3, 4, 5].map(i => ({ x: -41.8, z: -33.5 + i * 3 })), staffAt: [0, 1, 2, 3, 4, 5].map(i => ({ x: -39.4, z: -33.5 + i * 3 })) });
// Ticket machines: spine of 6+6
for (let i = 0; i < 12; i++) { const w = i < 6 ? -1 : 1, k = i % 6;
  add({ id: `tvm${i}`, type: 'tvm', name: `Ticket machine ${i + 1}`, x: -38 + w * .6, z: 18.5 + k * 3, ry: 0, w: 1, d: 1.2, face: [w, 0], qdir: [w, 0], foot: null, serve: [{ x: -38 + w * 1.9, z: 18.5 + k * 3 }] }); }
// Information ring under the great clock
add({ id: 'info', type: 'info', name: 'Information', x: -33, z: 0, w: 6, d: 6, face: [-1, 0], qdir: [-1, 0], foot: [-36, -3, -30, 3], serve: [{ x: -36.8, z: -1.2 }, { x: -36.8, z: 1.2 }, { x: -29.2, z: 0 }], staffAt: [{ x: -34.6, z: -1.2 }, { x: -34.6, z: 1.2 }] });
// Kiosks on the gate promenade
const kiosk = (id, type, name, z) => add({ id, type, name, x: -21, z, ry: 0, w: 4, d: 4, face: [1, 0], qdir: [1, 0], foot: [-23, z - 2, -19, z + 2], serve: [{ x: -18.2, z: z - .9 }, { x: -18.2, z: z + .9 }], staffAt: [{ x: -21, z }] });
kiosk('news', 'news', 'Tagblatt newsstand', -27); kiosk('flowers', 'florist', 'Blumen Iris', -14); kiosk('pretzel', 'bakery', 'Brezel Wagen', 14); kiosk('espresso', 'coffee', 'Espresso Uno', 27);
// Wall & column machines in the hall
[[-13, -46.5], [-13, -43.8], [-13, 43.8], [-13, 46.5]].forEach(([x, z], i) => add({ id: `vendH${i}`, type: 'vending', name: `Vending machine H${i + 1}`, x, z, ry: 0, w: 1, d: 1.3, face: [1, 0], qdir: [1, 0], foot: [x - .5, z - .7, x + .5, z + .7], serve: [{ x: x + 1.3, z }] }));
[[-60.6, -31], [-60.6, -28.5], [-60.6, 28.5], [-60.6, 31]].forEach(([x, z], i) => add({ id: `atm${i}`, type: 'atm', name: `Cash machine ${i + 1}`, x, z, ry: 0, w: .8, d: 1, face: [1, 0], qdir: [1, 0], foot: [x - .5, z - .5, x + .5, z + .5], serve: [{ x: x + 1.2, z }] }));
add({ id: 'lockers', type: 'lockers', name: 'Luggage lockers', x: -60.4, z: 10.5, ry: 0, w: 1, d: 7, face: [1, 0], qdir: [1, 0], foot: [-61, 7, -59.8, 14], serve: [0, 1, 2, 3].map(i => ({ x: -59, z: 7.8 + i * 1.8 })) });
add({ id: 'photo', type: 'photobooth', name: 'Photo booth', x: -60.2, z: -10, ry: 0, w: 1.6, d: 2.2, face: [1, 0], qdir: [1, 0], foot: [-61, -11.1, -59.4, -8.9], serve: [{ x: -58.7, z: -10 }] });
add({ id: 'piano', type: 'piano', name: 'The station piano', x: -49, z: 5.5, ry: 0, w: 1.6, d: 1.6, face: [-1, 0], qdir: [-1, 0], foot: [-49.8, 4.7, -48.2, 6.3], serve: [{ x: -50.5, z: 5.5 }] });
// Platform furniture: vending + benches + bins on each centre line. Roof columns at COLS on the z=±18 platforms only (the vaults spring from there).
export const COLS = [8, 30, 52, 74, 96, 118, 140, 162];
export const benches = [];   // {x,z,ry,len, seats:[{x,z,ry}]}
export const bins = [], clocks = [], planters = [];
const bench = (x, z, ry, n = 4) => { const dx = Math.cos(ry), dz = -Math.sin(ry); // bench runs along local x; sitter faces local +z
  benches.push({ id: `bench${benches.length}`, x, z, ry, len: n * .7, seats: Array.from({ length: n }, (_, i) => { const t = (i - (n - 1) / 2) * .7; return { x: x + dx * t, z: z + dz * t, ry }; }) }); };
for (const p of platforms) {
  [19, 63, 107, 151].forEach((x, i) => { bench(x - 4, p.z + .45, 0); bench(x - 4, p.z - .45, Math.PI); if (i != 1) { bench(x + 4, p.z + .45, 0); bench(x + 4, p.z - .45, Math.PI); } bins.push({ id: `bin${bins.length}`, x: x + 1.1, z: p.z }); });
  [41, 85, 129].forEach((x, i) => { add({ id: `vend${p.id}_${i}`, type: 'vending', name: `Vending machine P${p.id + 1}·${i + 1}`, x, z: p.z + .55, ry: 0, w: 1.2, d: .8, face: [0, 1], qdir: [1, 0], foot: [x - .6, p.z - 1, x + .6, p.z + 1], serve: [{ x, z: p.z + 1.7 }] }); clocks.push({ x: x + 6, z: p.z }); });
  add({ id: `pinfo${p.id}`, type: 'trainboard', name: `Platform ${p.name} board`, x: 1.5, z: p.z, ry: 0, w: .6, d: 3, face: [-1, 0], qdir: [-1, 0], foot: null, serve: [] });
}
// waiting garden in the hall: benches around tree planters either side of the clock
for (const s of [-1, 1]) { for (const x of [-46, -27]) planters.push({ x, z: s * 9.5, r: 1.5 });
  for (const x of [-42.5, -39, -35.5, -32]) { bench(x, s * 9, -Math.PI / 2, 5); bench(x + .9, s * 9, Math.PI / 2, 5); }
  bins.push({ id: `bin${bins.length}`, x: -29.5, z: s * 9 }, { id: `bin${bins.length + 1}`, x: -45.5, z: s * 13 }); }
for (const z of [-24, -8, 8, 24]) bins.push({ id: `bin${bins.length}`, x: -8.5, z });
// restaurant + coffee tables (in front of the end-wall shops)
export const tables = [];
for (const [x, z] of [[-27.5, 37.5], [-31, 36.5], [-34.5, 37.5], [-51, -36], [-55, -36.5], [-55, 36.5], [-51, 36]]) tables.push({ id: `table${tables.length}`, x, z, seats: [[1, 0, -Math.PI / 2], [-1, 0, Math.PI / 2]].map(([dx, dz, ry]) => ({ x: x + dx, z: z + dz, ry })) });
export const facilities = F;
export const facilityById = Object.fromEntries(F.map(f => [f.id, f]));
// Everything an agent must walk around (rects x0,z0,x1,z1)
export const solids = [
  ...F.filter(f => f.foot).map(f => f.foot), [-39.3, 17.5, -36.7, 34.5],
  ...benches.map(b => { const a = Math.abs(Math.cos(b.ry)) > .5; return a ? [b.x - b.len / 2, b.z - .35, b.x + b.len / 2, b.z + .35] : [b.x - .35, b.z - b.len / 2, b.x + .35, b.z + b.len / 2]; }),
  ...planters.map(p => [p.x - p.r, p.z - p.r, p.x + p.r, p.z + p.r]), ...tables.map(t => [t.x - .5, t.z - .5, t.x + .5, t.z + .5]),
  ...platforms.filter(p => Math.abs(p.z) == 18).flatMap(p => COLS.map(x => [x - .5, p.z - .5, x + .5, p.z + .5])),
];
// staff posts that are not at a counter
export const posts = {
  security: [[-52, -14], [-14, -36], [-14, 20], [-90, 0]], gateline: platforms.map(p => [-7.5, p.z + 4]), dispatcher: platforms.map(p => [12, p.z + 2.8]), cleanerHome: [-15, -40],
};
// CAR PARKS. Two pay-and-display lots either side of the forecourt (s=-1 north, s=+1 south). Floor y=FLOOR. One-way loop:
// street (x=-128.6 driving toward the lot, x=-123.4 leaving) -> entry lane z=s*69 through the barrier at x=-107 -> aisle (x=aisle) -> bay; out: reverse into aisle -> end lane z=s*114 -> exit barrier x=-107 -> street.
export const parking = { streetIn: -128.6, streetOut: -123.4, streetEnd: 430, gateX: -107, lots: [], bays: [] };
for (const s of [-1, 1]) {
  const lot = { id: s < 0 ? 'P2' : 'P1', name: s < 0 ? 'Car park north' : 'Car park south', s, x0: -106, x1: -68, z0: s < 0 ? -118 : 64, z1: s < 0 ? -64 : 118, entryZ: s * 69, exitZ: s * 114, aisles: [-98, -82] }; parking.lots.push(lot);
  for (const [cx, aisle, face] of [[-103.5, -98, Math.PI], [-92.5, -98, 0], [-87.5, -82, Math.PI], [-76.5, -82, 0]]) for (let i = 0; i < 13; i++) parking.bays.push({ id: `bay${parking.bays.length}`, lot: lot.id, x: cx, z: s * (76 + i * 2.75), h: face, aisle, ev: cx == -76.5 && i < 5, disabled: cx == -87.5 && i < 2 }); // h = heading of a car parked nose-in (rotation.y, front local +x)
  for (const x of [-92, -84]) add({ id: `meter${s < 0 ? 'N' : 'S'}${x == -92 ? 1 : 2}`, type: 'parkmeter', name: `Parking meter ${lot.id}`, x, z: s * 62.4, ry: s > 0 ? 0 : Math.PI, w: .8, d: .8, face: [0, s], qdir: [0, s], foot: [x - .4, s * 62.4 - .4, x + .4, s * 62.4 + .4], serve: [{ x, z: s * 63.6 }] });
}
parking.dropoff = [-14, -8, -2, 4].map((o, i) => ({ id: `drop${i}`, x: -110.8, z: o + 40, h: -Math.PI / 2 })); // kiss-and-ride along the forecourt kerb, z 26..44
