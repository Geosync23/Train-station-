// RIDING: eyes inside the trains. const v = seatView(E, train, car, seat); each frame v.update(dt) places the camera (use it as E.camera and return true); v.look(dx, dy); v.close().
import { SeatView } from './seat.js';
export { pickSeat, seatsOf } from './seat.js';
export const seatView = (E, train, car, seat, o) => new SeatView(E, train, car, seat, o);
