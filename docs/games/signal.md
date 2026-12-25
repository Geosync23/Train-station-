# Signal box
You sit in the box above the end of the glass roof. Through the window: the real throat, with the real trains. In front of you: a desk with ten tracks at the bottom, three lines at the top, and a small train on it for every train outside. Nothing passes the throat unless you drew its way.

## Mechanic
- **Draw a way.** Put a finger on an arriving train at the top of the desk, pull it down to a platform track, let go. Lamps run out along the way, the points clunk, the way is locked. For a departure pull the train at the platform upwards, or press its lever.
- **A locked way is locked.** Every way it touches is dead until the last carriage is through. Draw too early and you block others for nothing. Draw too late and a train stands at a red light.
- The one insight the whole game grows from: on every line arrivals come in on the left and departures leave on the right. **A train on a left track comes in freely and is in everybody's way when it leaves. On a right track it is the other way round.** You pay once per train; you choose when.

## What is noticed
Which trains bunch up. How full they are. A late one, whose booked track is still taken. The number of people still running for a departure (they are real, and so is the clock over their heads).

## What is worked out
Who goes first through the crossing; which platform makes the next three moves free instead of only this one; whether the late train should take its booked place at all.

## Price of every choice
One currency: **minutes people lose because of you**, on the counter on the desk.
- a train slowed or stopped by your signals: seconds lost × people on board
- a departure kept past its time: the same
- somebody left behind: the real wait until the next train to that line
A hold is therefore a sum that can be done in the head: four minutes for forty people against twenty minutes for nine. Nothing is a matter of opinion, and nobody is told the answer.
A red thread on the desk ties a waiting train to the train (or to you) it waits for. When the thread is gone the counter has moved.

## Phone
It rings; it does not stop the clock. Two answers, each with its price in people and minutes. Not answering is an answer. Callers: the platform (runners), drivers (standing at red), the fitter (give me these points for a minute now, or take the risk in the rush hour), Otti (would like to see the steam train come in on track 10, for no reason that helps the railway).

## Levels
| | What is new |
|---|---|
| 1 Quiet Sunday | One line, local trains. Drawing, locking, left and right |
| 2 Saturday shoppers | Two lines that share track 7. The phone |
| 3 Monday, twenty to eight | All three lines. First automatic box to earn |
| 4 Points out of order | Two ways are dead, the fitter needs time on the rest |
| 5 Snow | Points that nobody moves freeze. Two heaters, ten tracks |
| 6 Harbour festival | Extra trains, steam, everybody at once |
| Open shift | The station as it is right now, all three lines, stop when you like |

**The automatic box.** After level 3 each line has a brass switch. The machine does the book, nothing but the book: booked track, first come first served, no holds, no changes. It is very good at an ordinary morning and has no idea what a late train is. The switch can be thrown both ways at any time. Trust is a decision about which line needs a head today.

## Scenes for Story of a Train
- `sig_in` (A 18): this train is coming, its track may or may not be free, the rest of its line is yours for that minute.
- `sig_out` (D 86, before the dispatcher: the way stays green for them): get it out through the traffic.

## Attack by a bored player
- *"I draw every way as soon as I can."* Then you lock the throat for forty seconds at a time and the counter runs. The desk shows how long a lock was held for nothing.
- *"I always use the booked track."* Works until something is late. From level 3 something is always late.
- *"I wait for nobody."* Cheap at first; people left behind cost their real wait.
- *"I hold everything."* Ruinous on a full train, and the next one stands outside.
- *"It is a reaction test."* No: a train is on the desk forty seconds before it needs you. A way can be cancelled while no train has passed its signal.
- *"Nothing happens for ten seconds."* Levels are placed at hours where something moves all the time; the first level lays on a train within five seconds.
- *"I do nothing."* Trains stand, the counter runs, nobody is harmed, the staff take over the moment you leave.

Easy to finish: a level ends after its trains, whatever the counter says. Hard to perfect: three stars mean losing clearly fewer minutes than the automatic box does on the same traffic (measured, not guessed).

## Measured
Lost minutes on the same trains (seed 7, `src/play/signal/box.js` runs without a picture). *par* is what the automatic box loses, *gold* (three stars) what a planning autopilot reaches or nearly reaches. Runs differ by up to a fifth.

| Level | Automatic box | Autopilot | par | gold |
|---|---|---|---|---|
| Quiet Sunday | 344 | 343 | 344 | 360 |
| Saturday shoppers | 9,900 to 12,400 | 11,400 to 14,400 | 11,000 | 9,900 |
| Monday morning | 8,100 to 8,400 | 6,600 to 7,200 | 8,300 | 6,900 |
| Points out of order | 15,800 | 12,300 to 13,100 | 15,800 | 13,200 |
| Snow | 6,400 | 4,700 to 5,000 | 6,400 | 5,000 |
| Harbour festival | 8,800 | 6,700 to 7,500 | 8,700 | 7,000 |

Weak: on Saturday the autopilot never beat the automatic box, so three stars there are not proven.
