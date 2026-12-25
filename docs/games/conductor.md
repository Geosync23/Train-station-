# The Conductor
*Everybody has a ticket. Nearly.*

**In one sentence:** you stand in the aisle of a real moving train, a real person hands you a ticket, and you have the time between two stops to find out who is lying, who is unlucky and who simply cannot read a calendar.

## Signature: put your thumb on it
There is no "ask" menu. The ticket is an object in your hand, the person is a face behind it. **You touch the thing that bothers you**: the date, the hole somebody already punched, the photograph, the suitcase, the neighbour, the face itself. They answer for exactly that thing. The answer is short, and it either fits the rest or it does not. Then you decide with a tool, not with a button: the **punch** (fine), the **till** (sell or make up the difference), the **pad** (a fine), the **open hand** (let it go, or move them to where the ticket belongs; the label says which).
Touching something that is in order costs a little goodwill and four seconds. So looking is free, asking has a price.

## Hands
- Ticket: drag to hold it up and tilt it (the foil stripe runs through the colours; a copy stays grey), tap a corner to turn it over, drag it into the jaws of the punch. The train sways, the ticket sways with it, and the hole lands where it lands. A hole in the box is worth more than a hole in somebody's surname.
- Phone ticket: hold it under the red light. The little train on a real one moves; on a screenshot it stands still.
- Punch shapes: every conductor has their own. Yours is a star. Today's colleagues are on the duty card. A heart belongs to Otti, who retired in spring.

## What is noticed
1. **The look.** You open the carriage door and everybody reacts for three seconds: somebody falls asleep too quickly, somebody changes seat, somebody discovers the toilet. You will not reach everybody before the next stop, and whoever you miss gets off.
2. **The ticket.** Day, train, how far, class, card, name, foil, somebody else's hole.
3. **The person.** Eyes go to what they are worried about. Honest people are nervous too, but they look at you.

## What is worked out: mistake, trick or bad luck
The same wrong ticket has three stories. *Yesterday's date*: bought at 23:58 (mistake) · already punched yesterday (trick) · yesterday's train was cancelled, it is on the duty card (bad luck, and valid). Evidence always exists in at least two places; nobody has to guess.

## What it costs
| | money | the person | the carriage |
|---|---|---|---|
| fine a trick | + + | sulks | approves |
| fine a mistake | + | writes to the newspaper | goes cold |
| sell | + | fine by most | nothing |
| let a mistake go | 0 | remembers it, warmly | smiles |
| let a trick go | − | remembers it, and tells friends | the next one tries too |

Three stars need all three: **eyes** (found what was wrong), **heart** (judged why), **hands** (pace and clean holes). Money is what the railway remembers, names are what the passengers remember. The forty people you met last are saved with your notebook; whoever travels again greets you according to what you did.

## How it grows
1 **First shift**: day, distance, no ticket. 2 **The express**: class, seats, phones. 3 **Student days**: railcards, conditions. 4 **Faces**: borrowed cards, people who move when you come. 5 **Fourteen and two**: a school class, one ticket, children who will not stay counted. 6 **Copies**: foil, frozen screens, retired hearts. 7 **Twice as full**: packed, strange but valid tickets, somebody unwell, a connection to beg for. 8 **The inspector**: one of these people is writing down what *you* do.

## A second time, because
the train, the people and the cases are drawn fresh from the station; people you met before say so; a perfect shift is rare; and the endless **Any train** takes whatever is at the platform now.

## Between the tickets
Four people in, somebody is asleep and the next stop is theirs: a cough of the right size. From shift three somebody feels unwell. From shift four somebody will miss a connection and you phone ahead, or not. The toilet says occupied; knock three times.

## Attack: I am bored
- *"This is a passport desk on wheels."* So the desk moves: the look, the choice whom to ask, the toilet door, the stop that lets them escape. A desk has a queue, a train has a clock.
- *"Ten good tickets in a row, I am asleep."* A good ticket takes two seconds, holes ring in a rising scale, and some good ones look wrong: washed in jeans, drawn by a child for a bear. Punch the bear's.
- *"I guess, fifty-fifty."* You cannot fine a feeling: till and pad ask *for what?*, and that is the thing you put your thumb on. No thumb, no fine.
- *"I only learn at the end what was right."* You see it at once, in one line and in the face.
- *"Too much to read."* One line per answer, ten words. A duty card with at most four lines.
- *"I get stuck."* You never fail a shift. You get fewer stars and a letter.
- *"Kindness is always right."* No: a trick let go comes back with a cousin.

## Scenes for Story of a Train
`cond_check` first ticket check (O 100, key) · `cond_trolley` (O 104) · `cond_night` one quiet wake-up call, night trains only (O 106) · `cond_trouble` somebody unwell, somebody in the toilet (O 108).

## How it is built (`src/play/crew/`)
- `cases.js`: every case is papers + answers + truth. `key` are the parts that are wrong, `best` says how right each tool is, `so` is the truth in one line. New case: add it here, put it into a shift's `deck`.
- `adapter.js`: turns a real passenger into a case. The simulation's own ticket is the base; `sim.people.make` tells the simulation what is wrong, so money, mood and memory follow. When the deck is used up, people are whoever `sim.truth` says they are, as far as the rules of the shift know it.
- `shift.js`: `Aboard`, the eye in the aisle, the look, the dots, asking, judging. The trolley and the night attendant extend it. People are placed in the camera hook, after the train has moved: before that they lag a metre behind at full speed.
- `desk.js`, `art.js`: the ticket in the hand and the leather tray; one table unit is a hundred screen points.
- `person.js`: a face that can worry, for the people you talk to. The crowd figure is hidden while it is there.

## Fairness (found by a reviewer playing badly on purpose)
- The tools say the same words for everybody until the thumb has found the fault.
- An odd one counts as found only if the thumb was on it; below half found, the score is capped. People without any ticket are not counted there.
- Never more than two people in a row with nothing wrong; good ones are often odd-looking.
- Leaving somebody unwell alone costs a star, and so does the wrong remedy; the end card says which one helped. The card has at most six rows, so that the buttons fit sideways.

## The other two
- **Trolley** (three levels). Rolling is a rhythm: three rings, and the bump comes on the fourth beat. Let go on the third and it glides (a tip); push through it and one thing starts to slide, which a quick thumb can still catch; only what is not caught is lost. While serving, a bump only makes the cup wobble: hold it. Wishes are said once and stay as a drawing over the head (on the last level it fades). At the end of a carriage somebody tells you what a friend in the next one always has; that person, a real one, will only say "the usual". The last carriage ends with one cup left in the urn and two who want it: it can be shared, and nobody says so. Right orders in a row climb a scale and raise the tips. From level two you pack the trolley yourself.
- **Night attendant** (three nights): read the list, remember who wanted to be woken for what, and knock on the door itself: between two snores of the sleeper, in the middle of the neighbours' (the ring shows how long the moment lasts). Night two: knock exactly as often as the list says. Night three: points turn sleepers over and the rhythm changes. Between: two tickets for one bed, and three clues to who walks the corridor, another story each night. Nobody waits for ever: the lights go down by themselves after a cough, and the two tickets give a hint after twenty seconds. Sleepers and rooms are real, their wishes, shoes and cups are made up for the night.
