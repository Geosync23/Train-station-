// The five game directions, the activity deck and the art directions. shot = camera pose shown behind the card.
export const pitches = [
  { name: 'The Dispatcher', line: 'Start with your hands on every signal. End with a railway that plays itself.', like: 'Rail Route, with a living station attached', color: '#1f9d6b',
    loop: ['A train calls from the edge of the map and you set its route by hand', 'Each clean arrival earns track points', 'Spend them on sensors, automatic signals and timetable rules until that line runs alone', 'Take on a harder line and do it again'],
    why: 'Mistakes are visible. A train held 40 seconds at the throat becomes 200 people running along platform 6.', risk: 'The schematic must stay fun for hours, so automation needs real puzzle depth.', shot: { at: [215, 0, 0], d: 330, yaw: 160, pitch: 40 }, dispatch: true },
  { name: 'Stationmaster', line: 'Design the building, hire the people and make the crowd flow.', like: 'Two Point Hospital meets Mini Metro', color: '#e8a800',
    loop: ['Watch where people queue, wander and give up', 'Move gates, open a bakery, add a stair, hire a cleaner', 'Watch the same rush hour again and compare', 'Use the profit to roof another platform'],
    why: 'Every person is already simulated with a wallet, a bladder and a train to catch, so your changes have honest results.', risk: 'Needs a building editor. It is the largest piece of new work.', shot: { at: [-33, 1, 0], d: 95, yaw: 208, pitch: 44 }, lens: 'steps' },
  { name: 'All Aboard', line: 'You are the train manager. One train, one journey, 280 people with problems.', like: 'Overcooked at the pace of a good night train', color: '#d3123f',
    loop: ['Walk the cutaway from car to car', 'Check tickets, find the lost bear, restock the café, wake the right sleeper at the right stop', 'Choose who to help before the next station', 'Arrive with a mood score and stories to tell'],
    why: 'This is where the cutaway view becomes the game. Every seat is a small stage.', risk: 'Needs many small tasks and good writing to stay fresh.', shot: { train: ['night', 'heritage', 'bullet'], mode: 'side', car: 2 } },
  { name: 'One Perfect Day', line: 'The same clockwork Tuesday, over and over. Somewhere in it, a violin is stolen.', like: 'Outer Wilds in a railway station', color: '#7a4fb0',
    loop: ['Follow anyone, anywhere, for as long as you like', 'Rewind to 05:00 and follow somebody else', 'Learn who meets whom, and when', 'Make one tiny change, such as a held train, and see the whole day bend'],
    why: 'No other idea uses the simulation this fully. The clockwork itself is the puzzle.', risk: 'Needs a day that repeats exactly and a carefully written mystery.', shot: { at: [-46, 1, 6], d: 34, yaw: 190, pitch: 26 }, lens: 'purpose' },
  { name: 'Fifty-two Weeks', line: 'A year of rushes. Each week you draft one change, then survive it.', like: 'Balatro structure, railway stakes', color: '#2d8a93',
    loop: ['See the week ahead: football, snow, the Easter getaway', 'Choose one of three upgrade cards', 'Run the week in five minutes', 'Christmas is the final boss'],
    why: 'Short sessions, a clear end and a reason to look at the calendar. It suits a phone best.', risk: 'Balance matters more than beauty here.', shot: { at: [-60, 4, 0], d: 210, yaw: 205, pitch: 25 } },
];
export const recommend = 'My pick is The Dispatcher and Stationmaster as one game. You dispatch on the schematic, the result pours into the hall and the profit builds the station. Tapping a train opens a two-minute All Aboard episode, and the 52 weeks give it a shape. One Perfect Day would make a brilliant second game on the same engine.';
export const activities = [
  ['Hold the door', 'A runner is 20 metres away. Hold the train and take the delay, or let it go.'], ['Lost property', 'A bear is left on seat 42. Match it to its owner before their train departs.'], ['Fare dodger', 'Someone slipped the gate. Spot them in the crowd by behaviour, not by a marker.'], ['Espresso rush', 'Run the counter yourself for the four worst minutes of the morning.'], ['Shunting puzzle', 'Swap a broken café car using the depot turntable and three spare tracks.'], ['Snow plan', 'The points freeze in 40 minutes. Choose which services survive.'], ['Platform change', 'Move 300 people across the hall in three minutes without a crush.'], ['The pianist', 'Leave the piano unlocked and watch how music changes the mood around it.'], ['Night round', 'Walk the station at 03:00 with a torch and lock up properly.'], ['Steam Sunday', 'Fire Old Matilda by hand: water, coal, pressure, whistle.'], ['Royal visit', 'One VIP, one red carpet, zero delays and 900 commuters who do not care.'], ['Postcard', 'Free camera with lenses and film. Your photos hang in the hall.'],
];
export const styles = [
  { name: 'Museum miniature', text: 'Real materials, warm sun and shallow focus, as if a master modeller built it. This is my recommendation.', sw: ['#e3c18f', '#5fa595', '#f0532d', '#12304a'] },
  { name: 'Architect’s model', text: 'Pale clay and card. Only the things that matter keep their colour, so crowds read at a glance.', sw: ['#efe8dc', '#d8cfc0', '#b9ae9c', '#f0532d'] },
  { name: 'Travel poster', text: 'Flat inks, bold shadow and drawn edges, after the railway posters of the 1930s.', sw: ['#f6d28b', '#d8432f', '#1f5f73', '#1a2140'] },
  { name: 'Night blueprint', text: 'Glowing drawing-office lines. It would suit the dispatcher game or a planning mode.', sw: ['#0a1c3d', '#1c4a86', '#8fc6ff', '#ffb347'] },
];
