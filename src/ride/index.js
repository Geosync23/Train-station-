// RIDING: eyes inside the trains. const v = seatView(E, train, car, seat) or cabView(E, train); each frame v.update(dt) places the camera (use it as E.camera); v.look(dx, dy); v.close(). See docs/ARCHITECTURE.md, section Ride.
import { SeatView } from './seat.js';
import { CabView } from './cab.js';
export { pickSeat, seatsOf } from './seat.js';
export { signalsAhead, limitAt, nextLimit, nextStop } from './ahead.js';
export const seatView = (E, train, car, seat, o) => new SeatView(E, train, car, seat, o);
export const cabView = (E, train, o) => new CabView(E, train, o);
export { canStand, nearest, path } from './stand.js';
