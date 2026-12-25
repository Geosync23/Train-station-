# Depot
## Shunter
A small engine, a fan of sidings, real carriages. Somebody wrote the order of tomorrow's train on a slip of paper; the carriages stand in another order.
- **Mechanic.** One handle: push, pull, let go. The engine has weight and rolls on. Tap a number and the points turn as soon as everything is clear of them. Touch a carriage and it couples, with everything behind it; when the engine stands, a glowing ring shows every coupling: tap one and all beyond it stays. Hummel pulls four carriages, never five. Touching faster than 1.3 m/s breaks cups. Far away the yard runs at six times the speed, the last metres at their own.
- **Noticed.** Which carriage is which (cafe car, sleepers, power cars), how long each siding is, who stands with the wrong end out.
- **Worked out.** The order of moves: four to a siding (five on number 3), four on the hook. A solver (`src/play/depot/yard.js`) knows a short way: 5, 10, 12 and 12 couplings.
- **Price.** Couplings are counted, cups too. Old Benno gives the next move when the slip is tapped, for one coupling.
- **Grows.** Three carriages; the night train (dining car in the middle, sleepers at the end); two uninvited guests; by lamplight without name tags (a hand lamp follows the finger; what it has shown is chalked on the roof).
- The slip is the real order of the real train: afterwards the next one of that kind in the timetable comes in and is looked at. The yard's carriages themselves stay in the yard; the simulation cannot yet send them out.
- Left alone: after 25 seconds the driver yawns, after 75 somebody else does it, without a star. In the first shift old Benno shows the first coupling.
- Sideways the camera stays close to the engine; the buttons at the left list what stands on each siding.
- Left out: fly shunting (uncoupling while moving). The simulation does not let carriages roll alone.
- *Bored player:* "I just try." You can, but there is a slip with the number of moves the old shunter needed. "Driving back and forth is dull." The yard is short: no run is longer than six seconds.

## Technician
A train will not leave: something is wrong, and the driver's description is not much help. Deduction, with the hands.
- **Mechanic.** Swipe along the train in the pit. Tap a wheel: a sound one rings, a cracked one says "clock" (rings of light show the same for a silent phone). Hold a finger on a bearing or brake block to feel it, on hose, valve or tank to listen. Hold the pump and watch the gauge; tap the red cocks to cut the train in two. Drag the spanner onto the guilty part. Close nothing behind you: a closed cock is not signed off.
- **Noticed.** A needle that sinks, a warm hand, one brake block that has not moved when all the others stand clear.
- **Worked out.** Halving: a leak in four carriages is found in two tests. A hot wheel has two causes, and air in the pipe tells them apart.
- **Taught** in three moments, one per level, one sentence at a time, each after the hands have done the one before: hammer, gauge, hand.
- **Pushed.** Through the wheels one sees the shoes on the platform. After the departure time more of them gather and tap; driver, dispatcher and passengers speak up every twelve seconds, and the real passengers' mood sinks.
- **Price.** Seconds until the departure of a real train; it leaves late if you are late. A good part replaced costs 25 of them. Signing off without a repair is allowed, and the train is then late with a fault on board.
- **Grows.** The hammer (a cracked wheel); the gauge (a leak); the hand: a smell with two suspects; a driver who is certain and wrong; three trains in a row.
- Not built: isolating or giving up a carriage; hatches.
- *Bored player:* "I open everything." The clock does not allow it. "I guess." One in six.

## Night shift
Wake a cold train and couple its two halves, on the train that really sleeps on siding 3.
- **Mechanic.** Battery first, then lights, heating, doors, air, lamps: all five must run at the same time. Each takes a gulp when it wakes and sips afterwards; over 100 the fuse goes; a second tap switches a thing off again. Then a handle, a gap of seven metres and a hundred tonnes that do not stop at once. The rules are in `src/play/depot/current.js` and run without a picture.
- **Three nights, three things to understand.** *Five degrees*: wait for the needle. *Frost*: doors and air are frozen (blue lamps) and only turn after ten seconds of heating; before that the motor stalls and keeps pulling. At the coupling the rails are ice: it slides on. *Something drinks*: one of three, another each time, never stops pulling; find it by the needle, switch it off, take it last. At the coupling there is no light, only Benno who calls the metres.
- **Price.** Fuses, stalled motors and time. Without a touch somebody else does it after 40 seconds: no star, the next night stays shut, the first passengers stand in the cold.
- Scenes for Story of a Train: `wake` (C 1) and `halves` (C 4).
