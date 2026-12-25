// WHAT THE MAIN MENU SAYS: how to approach the station, which games belong together by what one feels like doing, and three steps per game.
// steps: [pictogram, text]. Pictograms: tap hold drag draw look walk listen turn think swipe
export const MOODS = [
  { id: 'live', icon: 'walk', name: 'Live a story', line: 'Be somebody in this crowd, with a ticket and a problem', ids: ['story', 'pass_clock', 'pass_class', 'pass_cake'], shot: { at: [-33, 1, 0], d: 62, yaw: 200, pitch: 20 } },
  { id: 'people', icon: 'ticket', name: 'Work with people', line: 'Tickets, questions, coffee and one small lie', ids: ['conductor', 'helpdesk', 'trolley', 'night', 'announcer'], shot: { train: 1 } },
  { id: 'train', icon: 'lever', name: 'Handle a train', line: 'Levers, doors, whistles. Steady hands wanted', ids: ['driver', 'dispatcher', 'nightshift'], shot: { at: [120, 2, 18], d: 60, yaw: 152, pitch: 15 } },
  { id: 'think', icon: 'think', name: 'Solve a puzzle', line: 'Tracks, carriages and a noise nobody can place', ids: ['signal', 'shunter', 'technician'], shot: { at: [262, 0, 0], d: 190, yaw: 172, pitch: 30 } },
  { id: 'run', icon: 'plan', name: 'Run the station', line: 'Plan it in the evening, watch it work in the morning', ids: ['manager'], shot: { at: [-14, 3, 0], d: 250, yaw: 211, pitch: 32 } },
  { id: 'odd', icon: 'note', name: 'Be something else', line: 'Not everybody here has a ticket. Or a body', ids: ['extra_tune'], shot: { at: [-44, 1, 14], d: 34, yaw: 170, pitch: 22 } },
];
export const STEPS = {
  story: [['look', 'We pick a real train and follow it'], ['turn', 'Every minute or so you are somebody else: driver, cleaner, late passenger'], ['think', 'How you did one job is what the next one has to live with']],
  conductor: [['tap', 'Tap a passenger, take the ticket, read it'], ['hold', 'Put your thumb on whatever looks wrong and hear the answer'], ['drag', 'Punch it, sell one, write a fine, or let it go']],
  trolley: [['hold', 'Hold to push. Three rings, then a bump: let go in time'], ['listen', 'Remember who wants what'], ['drag', 'Pour and hand over while the floor moves']],
  night: [['look', 'Read the wake-up list and remember it'], ['listen', 'Knock between two snores'], ['think', 'Find out who walks the corridor']],
  pass_clock: [['listen', 'Ring somebody you have never seen: they tell you what they see'], ['walk', 'Find the place where two answers cross'], ['tap', 'Walk up to a stranger and ask']],
  pass_class: [['tap', 'Put eight children into four pairs'], ['draw', 'Lead the line with one finger, seen from above'], ['look', 'Count. Nobody will tell you if one is missing']],
  pass_cake: [['walk', 'Pull the case through a real crowd to a real train'], ['turn', 'Straight for too long and it wobbles, too sharp and it falls'], ['look', 'Choose the way, and mind the ankles']],
  extra_tune: [['look', 'You are a tune in somebody’s head. See where they are going'], ['tap', 'Hop to the next head, on the beat'], ['think', 'Choose people who go your way, and do not be forgotten']],
  driver: [['drag', 'One lever: up pulls, down brakes, the middle rolls'], ['look', 'Watch the glass of water. What it feels, everybody feels'], ['think', 'Stop at the mark, on time, with the glass still full']],
  dispatcher: [['tap', 'Tap a crowded door or a late runner to hurry them'], ['hold', 'Hold the whistle: the doors shut'], ['look', 'Nothing caught? Lift the baton and keep it up']],
  helpdesk: [['listen', 'Somebody says what they need. More or less'], ['drag', 'Set their figure down where they should go'], ['look', 'They really walk there. Wrong ones come back']],
  announcer: [['drag', 'Slot the tape and open the right loudspeakers'], ['hold', 'Hold the key to speak, not too fast'], ['look', 'Wait for the noise to pass, and watch the crowd move']],
  manager: [['drag', 'In the evening, put trains into the plan and wake up shops'], ['look', 'In the morning, watch real people use it'], ['think', 'Decide small things quickly. Each chapter has a last day']],
  signal: [['draw', 'Draw a way from a waiting train to a platform'], ['look', 'A way is locked until the last carriage is through'], ['think', 'Who goes first? Everybody who waits is counted']],
  shunter: [['drag', 'Push and pull the little engine with one handle'], ['tap', 'Tap points to throw them, a coupling to undo it'], ['think', 'Leave the carriages in the order on the slip']],
  technician: [['tap', 'Swing the hammer and listen to each wheel'], ['hold', 'Feel for heat, watch the gauge'], ['think', 'Find the one fault before departure']],
  nightshift: [['tap', 'Switch on one thing after another'], ['look', 'Watch the needle: too much at once blows the fuse'], ['drag', 'Bring the two halves together, gently']],
};
// moments worth watching. w week 0-51, d day 0 = Monday, m minute of the day; none = as it is now
export const MOMENTS = [
  { id: 'now', name: 'Right now', line: 'Just let me look', shot: { at: [-14, 3, 0], d: 250, yaw: 211, pitch: 31 } },
  { id: 'rush', name: 'Morning rush', line: 'Everybody at once, and all of them late', w: 20, d: 0, m: 462, shot: { at: [-33, 1, 0], d: 84, yaw: 200, pitch: 30 } },
  { id: 'noon', name: 'Noon at the tower', line: 'Two minutes to twelve. Look up', w: 20, d: 2, m: 717, shot: { at: [-56, 30, -68], d: 48, yaw: 196, pitch: 9 } },
  { id: 'sat', name: 'Saturday harbour', line: 'Sun, swans and people with ice cream', w: 25, d: 5, m: 905, shot: { at: [182, 1, -100], d: 84, yaw: 150, pitch: 22 } },
  { id: 'snow', name: 'Snow at six', line: 'A Friday in December. Warm windows, wet shoes', w: 49, d: 4, m: 1078, shot: { at: [-80, 2, 0], d: 120, yaw: 205, pitch: 17 } },
  { id: 'first', name: 'Before the first', line: 'Quarter to four. The trains are asleep', w: 20, d: 1, m: 225, shot: { at: [312, 1, 110], d: 120, yaw: 215, pitch: 20 } },
  { id: 'film', name: 'Show me round', line: 'Sit back. The camera knows the way', film: 1 },
];
export const HOW = [
  { t: 'Everybody is real', p: 'Every person here has a name, a ticket and somewhere to be. Tap anyone: they will tell you where they are going and what has gone wrong today.', s: [['tap', 'Tap a person, a train, a car or a shop'], ['look', 'Press Follow and stay with them']], shot: { at: [-33, 1, 0], d: 40, yaw: 200, pitch: 20 } },
  { t: 'Trains open up', p: 'Tap a train and look inside, carriage by carriage. Or take a seat by the window, or stand in the driver’s cab, and leave town with it.', s: [['tap', 'Tap a train, then choose cab, seat or side view']], shot: { train: 1 } },
  { t: 'You can take over', p: 'A game is never a separate place. You take a real job on a real train, with the people who are on it. When you stop, the staff carry on.', s: [['think', 'Mistakes are allowed. They travel, that is all'], ['look', 'Every game shows its own controls first']], shot: { at: [30, 1, 18], d: 46, yaw: 150, pitch: 16 } },
  { t: 'Getting about', p: 'The clock runs faster than yours. Speed it up at the top, or open the calendar and go to any hour of the year.', s: [['turn', 'One finger turns the view'], ['drag', 'Two fingers move it, pinch to zoom'], ['look', 'The eye takes you to places and to Settings']], shot: { at: [-14, 3, 0], d: 230, yaw: 211, pitch: 32 } },
];
const P = { hand: '<path d="M17 33l-5-7.500a2.300 2.300 0 013.600-2.800L18 25.500V13.500a2.400 2.400 0 014.800 0V21l6 1.300a3.500 3.500 0 012.700 4L30 33z"/>', eye: '<path d="M7 20s5-8 13-8 13 8 13 8-5 8-13 8S7 20 7 20z"/><circle cx="20" cy="20" r="3.600"/>' };
const PICTO = {
  play: '<path d="M14 10l16 10-16 10z"/>', ask: '<path d="M14 15.500a6 6 0 1110 4.500c-2.500 2-4 3-4 6M20 31v.500"/>', set: '<path d="M8 14h13M27 14h5M8 26h5M19 26h13"/><circle cx="24" cy="14" r="3"/><circle cx="16" cy="26" r="3"/>', dice: '<rect x="9" y="9" width="22" height="22" rx="5"/><path d="M15.500 15.500v.1M24.500 15.500v.1M20 20v.1M15.500 24.500v.1M24.500 24.500v.1" stroke-width="4"/>',
  ticket: '<path d="M7 13h26v4.500a2.500 2.500 0 000 5V27H7v-4.500a2.500 2.500 0 000-5zM25 13v14" /><path d="M12 18h8M12 22h5"/>', lever: '<path d="M9 31h22M20 31L27 13"/><circle cx="28" cy="10" r="3.500"/><path d="M9 20a13 13 0 016-9M12 10.500l3.300.300-.300 3.300"/>', plan: '<path d="M8 10h24v20H8zM8 16h24M15 10v20M19 20.500h9M19 25h5"/>', note: '<path d="M16 29V12l14-3v17"/><circle cx="12.500" cy="29" r="3.500"/><circle cx="26.500" cy="26" r="3.500"/>',
  tap: P.hand + '<path d="M13 13.500a7.500 7.500 0 0114.800 0" />', hold: P.hand + '<circle cx="20.400" cy="12.500" r="6.500" stroke-dasharray="30 11"/>',
  drag: P.hand + '<path d="M27 9.500h8M31.500 6l3.500 3.500-3.500 3.500M13 9.500H6M9.500 6L6 9.500 9.500 13"/>', draw: P.hand + '<path d="M7 9c4-5 8 4 12 0s8-5 14 1" stroke-dasharray="3 3"/>', swipe: P.hand + '<path d="M26 9h9M31 5l4 4-4 4"/>',
  look: P.eye, walk: '<circle cx="21" cy="8.500" r="3"/><path d="M20.500 14l-2 9 5 4 1 7M18.500 23l-2 5-4 5M20.500 14l-5 3-1 5M20.500 14l3.500 4.500 4.500 1"/>',
  listen: '<path d="M14 17a6.500 6.500 0 0113 0c0 5-5 5.500-5 10a4 4 0 01-7.500 1.500M17.500 17a3 3 0 016 0c0 2-2 2.500-2 4.500M31 11c2 3.500 2 8 0 12"/>', turn: '<path d="M31 20a11 11 0 11-4-8.500M28 6v6h-6"/>', think: '<path d="M14 27c-3-2-4.500-4.500-4.500-8a10.500 10.500 0 0121 0c0 3.500-1.500 6-4.500 8v3H14zM16 34h8M17 20l3 3 3-3"/>',
};
export const picto = k => `<svg class="pic" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round">${PICTO[k] || PICTO.look}</g></svg>`;
