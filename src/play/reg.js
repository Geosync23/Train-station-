// THE REGISTER: every scene and every game announces itself here. See docs/GAMES.md.
export const SCENES = {}, GAMES = [];
export const scene = o => { if (SCENES[o.id]) console.warn('scene twice', o.id); return SCENES[o.id] = { weight: 1, cap: 60, order: 50, part: 'D', ...o }; };
export const game = o => { GAMES.push({ order: 50, go: 'Start', ...o }); return o; };
// shot = where the camera looks while the group is open in the menu
export const GROUPS = [
  { id: 'story', name: 'Story of a Train', line: 'One real train, and you are whoever matters most right now', color: '#f0532d', shot: { at: [60, 2, 0], d: 150, yaw: 165, pitch: 26 } },
  { id: 'pass', name: 'Passenger', line: 'A ticket, a bag and somewhere to be', color: '#d9577e', shot: { at: [-33, 1, 0], d: 70, yaw: 200, pitch: 28 } },
  { id: 'crew', name: 'On board', line: 'The work begins when the train leaves', color: '#c2352b', shot: { train: 1 } },
  { id: 'drive', name: 'Driver', line: 'Four hundred tonnes, and nobody should notice you', color: '#e0a21c', shot: { at: [205, 1, 0], d: 95, yaw: 28, pitch: 14 } },
  { id: 'signal', name: 'Signal box', line: 'Everything that moves, moves because you said so', color: '#2f8f6d', shot: { at: [270, 0, 0], d: 230, yaw: 170, pitch: 38 } },
  { id: 'platform', name: 'Platform and station', line: 'Two minutes, three hundred people, one whistle', color: '#2a86a0', shot: { at: [30, 1, 18], d: 46, yaw: 150, pitch: 20 } },
  { id: 'depot', name: 'Depot', line: 'Where trains sleep, and somebody wakes them', color: '#7a6a5c', shot: { at: [312, 1, 112], d: 130, yaw: 215, pitch: 32 } },
  { id: 'manager', name: 'Station manager', line: 'It is built. Now make it work', color: '#3b5a94', shot: { at: [-14, 3, 0], d: 262, yaw: 211, pitch: 34 } },
  { id: 'extra', name: 'Something else', line: 'Not everybody here has a ticket', color: '#7c5aa6', shot: { at: [-90, 8, -40], d: 80, yaw: 230, pitch: 22 } },
];
