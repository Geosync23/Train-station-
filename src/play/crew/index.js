// ON BOARD: conductor, trolley, night attendant.
import { Person, FACES, photo, lookFor } from './person.js'; import { Eye } from '../../ride/eye.js'; import { Desk } from './desk.js'; import * as ART from './art.js';
import './conductor.js'; import './trolley.js'; import './night.js';
if (typeof window != 'undefined') window.CREW = { Person, FACES, photo, lookFor, Eye, Desk, ART };
