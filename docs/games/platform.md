# Platform and station team
Code: `src/play/platform/`. Three games and their scenes. Each game has one thing you do that no other game has.

| | You do | You notice | You work out | It costs |
|---|---|---|---|---|
| **Dispatcher** | One hand on the whistle, one on the baton, eyes down the train | Crowded doors, a strap in a door, somebody running | Is this runner worth it? | Minutes of other people's lives, on both sides of the scale |
| **Help desk** | Set somebody's wooden figure down on a wooden model of the station | What people leave out, gestures, drawings | The real answer from the real board | They walk there. If it was wrong, they come back |
| **Announcer** | Hold the talk key and pace your words between the trains | Noise, echo, who has not heard | What to say, where, in which order | Words drown; two hundred people stand on the wrong platform |

## Dispatcher: "Right away"
You stand on your box by the edge of the platform, a head above the crowd. Drag to look; looking along the train narrows the eye, as it does in life. Left hand: whistle. Right hand: baton.
- **Before time.** Doors do not fill evenly. Tap a crowded door: half of them walk to the next one. Tap a late runner: "Any door!", and they stop looking for car 7.
- **Whistle.** A short one makes everybody late walk faster. A long one shuts the doors. There is one whistle; everybody hears it.
- **Look.** Lamps over the doors go out when they are shut. A lamp that stays lit is a person. A strap has no lamp: you have to see it. Tap the door to free it.
- **Baton.** Lift it and *keep it up* until the train moves, still looking. Drop it and the train stays. That is the whole job: one hand says yes while the eyes look for a no.
- **The scale.** Waiting costs minutes of everybody on board, and of everybody in the trains held up behind you. Leaving costs each person left behind the time to the next train. A commuter train comes every twenty minutes. The night train comes tomorrow. The driver can make up a little: that much is free.
- **Grows.** 1 a local, quiet · 2 the commuter rush: crowds, no slack · 3 the high-speed train: two hundred metres, and the far end is somebody else's word · 4 the night train: nobody may be left · 5 both sides of the platform at once, one whistle.
- *Bored player:* waits for the clock and signals. Then: the crowd is not finished, the doors jam, late. Always holds: the scale tips. Always goes: the same. Spams the whistle: people stop listening (second whistle inside eight seconds does nothing).

## Help desk: "Ask me"
You sit inside the ring under the clock. The person at the counter is real, so is the queue. On your desk: a wooden model of the station and a paper timetable.
- They ask. Nobody asks what they mean. "Somewhere to leave Gerald" is a suitcase called Gerald.
- You answer with an object: their own little figure, picked up and set down on the model: a place, or a track number read from the paper timetable.
- Their little wooden figure then walks across the model, live, because the person is walking across the hall. Right: it stays. Wrong: it turns round, and they come back with less patience.
- Kinds of question: a place described badly · a train with a condition (calls there, before a time) · a changed platform · a missed train · no common language: they act it, then draw it · a child who has lost a grown-up: look into the hall and tap the right coat.
- **Grows.** Morning: places and trains. Afternoon: conditions, drawings. Evening: a platform change that makes yesterday's answer wrong, lost child.
- *Bored player:* guesses. A wrong answer brings the same person back while the queue grows; three of those and the shift is gone. No options to click through: about forty possible answers.

## Announcer: "Your attention please"
High over the station, the desk below. The words are tape cartridges; the platforms are faders.
- Slot what to say. Open the zones that need it, and only those: everybody else gets annoyed.
- **Hold the talk key** and slide it for speed. Words travel out over the station. The hall echoes: speak slowly. Trains roar in: words spoken into that are lost, and whoever stands there heard "…from platform… instead of…". Let go, wait for the train, go on.
- Dots over heads show who believes what. The crowd really crosses the hall, or does not.
- The great moment: two trains swap platforms in the rush. Four hundred people, one narrow gate line. Send one lot first, then the other, or both, into each other.
- *Bored player:* opens everything, talks fast. Half the words drown, the rest annoy the ones who did not need it.

## Attacked and cut
- **Duty manager**: a list of small things with priorities. That is a menu. Cut. Its best part, one platform change that hurts three jobs, lives in the announcer and the help desk.
- **Assistance**: pushing a wheelchair through a crowd is a walking task until the crowd reacts to you; the ramp alone is a scene. Left as a scene if there is time.
- **Lost property**: deduction with beautiful odd objects. Good, but fourth: it does not need the simulation as much as the three above.

## Scenes for Story of a Train
| Scene | Part, order | What |
|---|---|---|
| `plat_meet` | A 30 | The face in the crowd: a description, and a whole train walking towards you |
| `desk_ask` | D 62 | Three people at the information desk |
| `desk_announce` | D 66 | One change of track, told in time |
| `plat_dispatch` | D 88, key | Doors, strap, runner, baton. The late runner lives here |

`plat_doors` and `plat_runner` were planned and cut: both are moments inside `plat_dispatch`.

## How it is built
- `dispatch.js` the stand and five shifts, `hands.js` whistle and baton. `keep()` takes the dispatch job early and holds the doors shut until the player is on the box.
- `desk.js` the counter, `wood.js` the model and every possible answer (`PLACES`), `ask.js` the questions, `doodle.js` the drawings.
- `announce.js` the mixing desk. Each person's belief is `P[i].told` in the simulation; a zone that has understood both key words clears it.
- `meet.js` the face in the crowd. `people.js` is the only file that reaches deep into the simulation.
- The desks draw their own hall in small: `mp(x, z)` turns station metres into model units.

## Rules learned from review and tests
- **Red signals.** A train keeps the way behind it for about 72 s (it makes its first stop inside the next block). `DAYS` in `dispatch.js` therefore picks trains with a gap of 90 s or more ahead of them where it can. The game asks for the way 28 s before departure in the first shift and in stories, 13 s later on. Waiting at red is never charged to the player.
- **First look.** The box stands four metres before a door, near the middle of the platform. Label, arrow and head all mean the same crowded door (`full()`), until its queue is short or the player drags.
- **Annoyed zones.** A zone is annoyed only if nobody in it needed the message when the key went down. "Too fast" is said only when the thumb slid up; noise has its own lesson.
- **Announcer scene.** `chances()` lists what could truly be said now: a delay of this train, a change of track, a last call. If the list is empty the scene is not offered.
- **Help desk.** A train that cannot be reached any more is struck out on the paper. No sentence is used twice in a shift while another is left. The last six people come together.
- **The announcer's desk is never empty.** When it is free, the next tape follows after about three seconds; `rumour()` fills the gaps. A rumour is real: some people in the hall believe a wrong track (`P[i].told`), and it spreads to those standing near them until it is corrected. Zones close after every message.
- **Speed.** Simply holding the key (`EASY`) is slow enough for a quiet hall. Too fast: the words fall to pieces over the zone, the tape shakes, and a label says what to do.
- **Nobody at the whistle.** 38 s late (red signals not counted) the driver asks; after 60 s the supervisor sends the train and the shift ends without stars.
- **Marks.** Somebody left behind is never three stars; minutes of waiting always cost a little.
- Scenes return facts for the story: `plat_dispatch` left, late, minutes, caught; `desk_ask` wrong, lost; `desk_announce` kind, knew, of.
