// INTERIOR PLANS. Car-local metres: +x toward the car's front, z across (interior half-width 1.38), floor at y=CAR_FLOOR above rail.
// The simulation walks people to `spots`; the modeller builds furniture at the same coordinates.
export const CAR_FLOOR = 1.05, CAR_W = 3.05, IN_W = 2.76, PITCH = 19.6, CAR_LEN = 19;
const F = -Math.PI / 2, seat = (x, z, dir, cls, extra) => ({ type: 'seat', x, z, ry: dir > 0 ? Math.PI / 2 : -Math.PI / 2, cls, ...extra }); // ry: 0 faces +z, PI/2 faces +x, -PI/2 faces -x
const rows = (x0, x1, pitch, zs, cls, facing = 'uni') => { const o = []; let i = 0; for (let x = x0; x <= x1 + 1e-6; x += pitch, i++) { const dir = facing == 'uni' ? 1 : (i % 2 ? -1 : 1); for (const z of zs) o.push(seat(x, z, dir, cls)); } return o; };
// facing pairs: BAY metres between two people who face each other (room for four knees), .74 between two seats back to back. n rows from x0
const BAY = 1.42, bays = (x0, n, zs, cls) => Array.from({ length: n }, (_, i) => x0 + (i >> 1) * (BAY + .74) + (i % 2) * BAY).flatMap((x, i) => zs.map(z => seat(+x.toFixed(2), z, i % 2 ? -1 : 1, cls)));
const Z22 = [-1.1, -.6, .6, 1.1], Z21 = [-1.0, .52, 1.08];
// furn: {type,x,z,w(along x),d(across z),h?} . Walls: partition {x, door z} . rooms for compartments
const P = {}; const def = (kind, o) => P[kind] = { kind, len: CAR_LEN, aisleZ: 0, doors: [-7.2, 7.2], spots: [], furn: [], walls: [], rooms: [], cab: 0, ...o };
const wc = (x) => ({ spot: { type: 'wc', x, z: -.85, ry: 0 }, furn: { type: 'wc', x, z: -.8, w: 1.5, d: 1.15 } });
const withWc = (o, x) => { const t = wc(x); o.furn ||= []; o.spots.push(t.spot); o.furn.push(t.furn); return o; };
const stand = xs => xs.flatMap(x => [{ type: 'stand', x: x - .5, z: .75, ry: 0 }, { type: 'stand', x: x + .5, z: -.75, ry: Math.PI }, { type: 'stand', x: x + .5, z: .8, ry: 0 }]);
// ---- BULLET "Aurora" : nose cab at +x
def('b_nose', withWc({ cab: 1, len: 22, doors: [-8.4], cls: 'business', label: 'Business, driving car', spots: [...rows(-5, 3.2, 1.36, Z21, 'business'), { type: 'driver', x: 7.0, z: 0, ry: Math.PI / 2 }], walls: [{ x: 4.6 }, { x: -7.4 }], furn: [{ type: 'console', x: 7.9, z: 0, w: .7, d: 1.8 }] }, -6.6));
def('b_biz', withWc({ doors: [-8.4, 8.4], cls: 'business', label: 'Business class', spots: rows(-5.2, 6.4, 1.45, Z21, 'business'), walls: [{ x: -7.4 }, { x: 7.4 }], furn: [{ type: 'luggage', x: 7.9, z: 1.0, w: .7, d: .7 }] }, -6.6));
def('b_coach', withWc({ doors: [-8.4, 8.4], cls: 'coach', label: 'Coach', spots: rows(-5.3, 6.7, 1.0, Z22, 'coach'), walls: [{ x: -7.4 }, { x: 7.4 }], furn: [{ type: 'luggage', x: 7.9, z: 1.0, w: .7, d: .7 }] }, -6.6));
def('b_cafe', { doors: [-8.4], cls: 'cafe', label: 'Café car', aisleZ: .55, walls: [{ x: -7.4 }], furn: [{ type: 'bar', x: -3.6, z: -.62, w: 5.4, d: .5 }, { type: 'barback', x: -3.6, z: -1.25, w: 5.4, d: .25 }, ...[1.4, 3.6, 5.8, 8.0].map(x => ({ type: 'table', x, z: -.95, w: .6, d: .75 })), { type: 'winbar', x: -3.6, z: 1.28, w: 5.4, d: .22 }],
  spots: [...[-5.4, -4.2, -3, -1.8].map(x => ({ type: 'counter', x, z: -.05, ry: Math.PI })), ...[-5, -2.4].map(x => ({ type: 'barista', x, z: -.98, ry: 0 })), ...[-5.6, -4.6, -2.6, -1.6].map(x => ({ type: 'stool', x, z: .92, ry: 0 })), ...[1.4, 3.6, 5.8, 8.0].flatMap(x => [{ type: 'diner', x: x - .65, z: -.95, ry: Math.PI / 2 }, { type: 'diner', x: x + .65, z: -.95, ry: -Math.PI / 2 }])] });
// ---- COMMUTER "Metropol": wide doors, bays + standing vestibules
def('c_cab', { cab: 1, len: 19.6, doors: [-5.4, 1.6], cls: 'coach', label: 'Commuter, driving car', spots: [...bays(-8.7, 2, Z22, 'coach'), ...bays(-3.75, 4, Z22, 'coach'), ...bays(3.5, 2, Z22, 'coach'), ...stand([-5.4, 1.6]), { type: 'driver', x: 7.6, z: .3, ry: Math.PI / 2 }], walls: [{ x: 6.0 }], furn: [{ type: 'console', x: 8.4, z: .2, w: .6, d: 1.9 }, { type: 'pole', x: -5.4, z: 0, w: .06, d: .06 }, { type: 'pole', x: 1.6, z: 0, w: .06, d: .06 }] });
def('c_mid', { doors: [-5, 5], cls: 'coach', label: 'Commuter', spots: [...rows(-8.6, -7, 1.6, Z22, 'coach', 'bay'), ...bays(-2.87, 6, Z22, 'coach'), ...rows(7, 8.6, 1.6, Z22, 'coach', 'bay'), ...stand([-5, 5])], furn: [{ type: 'pole', x: -5, z: 0, w: .06, d: .06 }, { type: 'pole', x: 5, z: 0, w: .06, d: .06 }] });
def('c_bike', withWc({ doors: [-5, 5], cls: 'coach', label: 'Commuter, bikes & prams', spots: [...bays(-2.87, 6, Z22, 'coach'), ...rows(7, 8.6, 1.6, Z22, 'coach', 'bay'), ...stand([-5, 5])], furn: [{ type: 'bikes', x: -7.0, z: 1.0, w: 2, d: .7 }, { type: 'pole', x: 5, z: 0, w: .06, d: .06 }] }, -8.0));
// ---- LOCAL "Dachs": stubby little railcars
def('l_cab', { cab: 1, len: 17.4, doors: [-1.5], cls: 'coach', label: 'Local railcar', spots: [...bays(-8.15, 5, Z22, 'coach'), ...bays(.45, 4, Z22, 'coach'), ...stand([-1.5]), { type: 'driver', x: 6.8, z: .3, ry: Math.PI / 2 }], walls: [{ x: 5.2 }], furn: [{ type: 'console', x: 7.6, z: .2, w: .5, d: 1.9 }, { type: 'pole', x: -1.5, z: 0, w: .06, d: .06 }] });
def('l_mid', withWc({ len: 17.4, doors: [-1.5], cls: 'coach', label: 'Local saloon', spots: [...bays(-6.3, 3, Z22, 'coach'), ...bays(.1, 8, Z22, 'coach'), ...stand([-1.5])], furn: [{ type: 'bikes', x: -7.8, z: 1.0, w: 1.3, d: .7 }] }, -7.7));
// ---- NIGHT TRAIN "Nachtigall": side corridor sleepers
def('n_loco', { cab: 1, len: 17, doors: [], crewOnly: true, cls: 'loco', label: 'Electric locomotive', spots: [{ type: 'driver', x: 6.0, z: .3, ry: Math.PI / 2 }], walls: [{ x: 4.6 }, { x: -4.6 }], furn: [{ type: 'console', x: 6.8, z: .2, w: .5, d: 1.9 }, { type: 'machine', x: 0, z: -.3, w: 8, d: 1.6 }] });
{ const xs = [-6, -3.6, -1.2, 1.2, 3.6, 6], cz = .98; // corridor on +z side
  def('n_sleeper', { doors: [-8.4, 8.4], aisleZ: cz, cls: 'sleeper', label: 'Sleeper, private rooms', walls: [{ x: -7.3 }, { x: 7.3 }], rooms: xs.map((x, i) => ({ id: i, x, w: 2.4, z0: -1.38, z1: .55, doorX: x + .55, berths: 2 })),
    spots: xs.flatMap((x, i) => [{ type: 'bed', x: x - .1, z: -.95, y: .5, ry: Math.PI / 2, cls: 'sleeper', room: i }, { type: 'bed', x: x - .1, z: -.95, y: 1.5, ry: Math.PI / 2, cls: 'sleeper', room: i }, { type: 'roomseat', x: x - .5, z: .1, ry: Math.PI, room: i }]).concat([{ type: 'wc', x: 7.95 - .1, z: -.85, ry: 0 }]), furn: [{ type: 'wc', x: 7.9, z: -.8, w: 1.1, d: 1.15 }] });
  const ys = [-5.6, -2.8, 0, 2.8, 5.6];
  def('n_couchette', { doors: [-8.4, 8.4], aisleZ: cz, cls: 'couchette', label: 'Couchette, six to a room', walls: [{ x: -7.3 }, { x: 7.3 }], rooms: ys.map((x, i) => ({ id: i, x, w: 2.8, z0: -1.38, z1: .55, doorX: x, berths: 4 })),
    spots: ys.flatMap((x, i) => [-1, 1].flatMap(s => [.45, 1.45].map(y => ({ type: 'bed', x: x + s * .95, z: -.42, y, ry: 0, cls: 'couchette', room: i, lie: 'z' })))).concat([{ type: 'wc', x: 7.9, z: -.85, ry: 0 }]), furn: [{ type: 'wc', x: 7.9, z: -.8, w: 1.1, d: 1.15 }] }); }
def('n_diner', { doors: [-8.4], cls: 'cafe', label: 'Dining car', walls: [{ x: -7.4 }, { x: 4.6 }], furn: [...[-6, -3.9, -1.8, .3, 2.4].flatMap(x => [{ type: 'dinetable', x, z: -.98, w: .7, d: .75 }, { type: 'dinetable', x, z: .98, w: .7, d: .75 }]), { type: 'kitchen', x: 7, z: -.75, w: 4.2, d: 1.2 }], spots: [...[-6, -3.9, -1.8, .3, 2.4].flatMap(x => [-.98, .98].flatMap(z => [{ type: 'diner', x: x - .65, z, ry: Math.PI / 2 }, { type: 'diner', x: x + .65, z, ry: -Math.PI / 2 }])), { type: 'counter', x: 4.0, z: 0, ry: Math.PI / 2 }, { type: 'barista', x: 6.2, z: .3, ry: Math.PI }] });
def('n_seat', withWc({ doors: [-8.4, 8.4], cls: 'coach', label: 'Night seats', spots: rows(-5.2, 6.4, 1.16, Z21, 'coach'), walls: [{ x: -7.4 }, { x: 7.4 }] }, -6.6));
// ---- HERITAGE "Old Matilda": steam loco + teak coaches
def('h_loco', { cab: 1, len: 18, doors: [], crewOnly: true, cls: 'loco', label: 'Steam locomotive and tender', spots: [{ type: 'driver', x: -1.6, z: .65, ry: Math.PI / 2 }, { type: 'fireman', x: -2.2, z: -.6, ry: -Math.PI / 2 }] });
def('h_coach', withWc({ doors: [-8.4, 8.4], cls: 'coach', label: 'Teak saloon', spots: bays(-5.3, 11, Z22, 'coach'), walls: [{ x: -7.4 }, { x: 7.4 }] }, -6.6));
def('h_tea', { doors: [-8.4], cls: 'cafe', label: 'Tea room', walls: [{ x: -7.4 }, { x: 5.0 }], furn: [...[-6, -3.9, -1.8, .3, 2.4].flatMap(x => [{ type: 'dinetable', x, z: -.98, w: .7, d: .75 }, { type: 'dinetable', x, z: .98, w: .7, d: .75 }]), { type: 'kitchen', x: 7.1, z: -.75, w: 3.8, d: 1.2 }], spots: P.n_diner.spots.map(s => ({ ...s })) });
// ---- THE DEPOT: a small shunting engine, in no timetable train
def('y_shunter', { cab: 1, len: 9, doors: [], crewOnly: true, cls: 'loco', label: 'Shunting engine', spots: [{ type: 'driver', x: -1.6, z: .5, ry: Math.PI / 2 }] });
for (const p of Object.values(P)) p.spots.forEach((s, i) => { s.id = i; if (s.type == 'seat' || s.type == 'bed') s.reservable = true; });
export const plans = P;
// CONSISTS, front (outbound end, +x at the terminus side reversed by sim) to back. flip=true turns the car round.
export const consists = {
  bullet: { name: 'Aurora', tier: 'High speed', cars: [['b_nose'], ['b_biz'], ['b_cafe'], ['b_coach'], ['b_coach'], ['b_coach'], ['b_coach'], ['b_nose', true]], vmax: 62, acc: 1.5, liveries: ['pearl', 'crimson'] },
  commuter: { name: 'Metropol', tier: 'Commuter', cars: [['c_cab'], ['c_mid'], ['c_bike'], ['c_mid'], ['c_mid'], ['c_cab', true]], vmax: 38, acc: 1.7, liveries: ['yellow', 'teal'] },
  local: { name: 'Dachs', tier: 'Local', cars: [['l_cab'], ['l_mid'], ['l_cab', true]], vmax: 28, acc: 1.4, liveries: ['red', 'mint'] },
  night: { name: 'Nachtigall', tier: 'Long distance', cars: [['n_loco'], ['n_seat'], ['n_diner'], ['n_couchette'], ['n_sleeper'], ['n_sleeper'], ['n_loco', true]], vmax: 44, acc: 1.0, liveries: ['midnight'] },
  heritage: { name: 'Old Matilda', tier: 'Heritage', cars: [['h_loco'], ['h_coach'], ['h_tea'], ['h_coach'], ['h_loco', true]], vmax: 22, acc: .8, liveries: ['green'] },
};
export const GAP = .6;
for (const c of Object.values(consists)) { let s = 0; c.offsets = c.cars.map(([k]) => { const L = P[k].len, o = s + L / 2; s += L + GAP; return o; }); c.length = s - GAP; } // offsets: car centre distance behind the front of the train
