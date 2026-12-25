# Review: playing the games as a stranger
By `critic`, who built none of them. Played with real touches at 412x915 and 915x412 in a software-rendered browser, so frame rate, vibration and sound were not judged. "Lazy" means a strategy without thought: do nothing, always the same answer, mash. Scores are 1 to 10. Commits differ from section to section because builders are still working.

## Menu
Clear, funny and handsome: the station moves beside the list.
1. **(fixed in 3ea6621, according to the lead; not yet re-tested here)** The start button was below the edge of the screen in both shapes on Driver, Conductor, Earworm and Story (y = 1031 and 1197 of 915).

## Driver: Nobody noticed
*The glass of water is a real idea and carries the game; the first seconds, the upright picture and the words at the end let it down.* Fun 7, clarity 6, beauty 7 (sideways 8, upright 6).
Played: a careful but jerky thumb (62%, two stars, 65% of the glass left), lever at the top all the way (0 stars, 0%, five forced brakes). Lazy play loses, as it should.
1. **The end card contradicts the ride.** 65% in the glass and "The desk is wet, and so is a passenger" at a stop, then title "Nobody noticed" and "Nobody looked up from the newspaper. That is applause." Lever at the top and two stations missed: "Timetable: On time". Suggest: the title follows the water, not the total (under 90% somebody noticed), and a missed station shows "Timetable: not our problem any more" or a dash.
2. **The first fourteen seconds are waiting.** Upright, first shift: from 0:05 to 0:19 "Wait for the doors". The lever moves and nothing happens, with no word why. Suggest: start with the doors closing (three seconds), or use the time: let the player nudge the glass, sound the horn, and say "Doors open: the lever is asleep".
3. **Upright, the window is a third of the picture.** The red panel and the knees take 45% of the height, the bare ceiling 13%, and the ribbon covers the left quarter of what is left. Suggest: tilt the view up about 10 degrees so that the desk ends at two thirds, put lever and speed over the desk, and make the ribbon narrower or lay it over the ceiling.
4. **Sideways, the hands are cut off.** The right arm ends in the air at the left end of its sleeve; the left hand has no arm. Everybody looks there, because the glass and the dials are there. Suggest: lengthen the sleeves to the edge of the picture.
5. **Sideways, the glass is 60 pixels wide and in the corner**, next to the ribbon. It is the only judge in the game. Suggest: one and a half times as large and nearer the dials. Upright it covers the brake dial and part of the speedometer; a hand's width to the left is free.
6. **The mark cannot be seen.** The goal is to stop at a mark; there is only the word "Stop" on the ribbon, which crowds into its last few pixels exactly when it matters (3.4 m off, twice, with the picture showing nothing to aim at). Suggest: a board on the platform with the length of the train, and a ribbon that zooms in over the last 60 metres.
7. **After a missed station the signs give up.** For a minute the goal is "Next stop. Best say nothing", and the clock still counts down to the station that is behind you. Suggest: name of the next stop on both.
8. **At Alte Mühle the train stops with a green girder filling half of the window**, for the whole stop. Suggest: move the mark by eight metres, or the girder.

## Dispatcher: Right away
*Two hands and a look along the train: the best controls in the platform group, pointed at a wall.* Fun 6, clarity 5, beauty 6.
Played: shift 1 upright by the clock without looking round (0 stars: two trains left with somebody caught, 789 minutes lost), and with no hands at all. Lazy play loses, and the end card says exactly why. Whistle, hands and strap are lovely.
1. **Red signals make the player stand still.** In shift 1 the first train had a red signal until 0:19 after its time, the second until 0:37. The baton was refused again and again with the same sentence ("The driver looks at you, then at the signal, then at you"). That is up to 35 seconds with nothing to do, in the lesson. Suggest: in shift 1 the way is always set; later at most eight seconds, and with a reason to be seen (the other train crossing in front).
2. **The first look is at a blank carriage side.** For 25 seconds the goal says "Crowded doors. Tap the crowd", and there is no crowd in the picture: one door edge, two windows, a roof. Everything the game is about is outside the frame until the player thinks of dragging. Suggest: start by looking along the platform with the doors and people in view, turn the head once by itself, and let the goal point at the crowded door with a pin.
3. **"To go" means two things.** The clock says "0:14 to go" (time left), the scale says "60 min to go" (cost of leaving). Next to each other, both in minutes. Suggest for the scale: "If you wait: 0 min" and "If you leave: 60 min", and once, in the lesson, one sentence about whose minutes these are.
4. **"A lamp is still lit. Tap that door"** also appears when the lamp is out of the picture (second train), with no arrow. The red arrows that do appear belong to late runners, which nobody says. Suggest: a lamp-shaped arrow at the edge of the screen in shift 1, a small running figure for runners.
5. **The same goal text stays when the train has gone** ("Something is caught. Tap that door" over the empty track at 18:08).
6. **The people in the train are dark blobs without faces**, three hand-widths from the eye. Suggest: light in the carriage, or curtains of reflection.

## Help desk: Ask me
*The best first minute in the station: a wooden toy, a face, a sentence that means something else.* Fun 8, clarity 7, beauty 9.
Played: the first morning upright, reading the question and carrying the figure (3 stars, 61 seconds of play, one wrong answer). Not yet played: landscape by touch, days 2 to 4. Always giving the same answer sends people back and was not yet measured to the end.
1. **The lesson card is covered by the desk's own parts.** "The timetable knows" appears behind the question and the Timetable button, which hide half of the text and the top of "Got it". The pause menu will have the same fault. Cause: `ui.root.append(e)` in `desk.js` puts the bubble after `#pover`. Fix: `insertBefore(e, ui.$over)`, as the conductor does; the dispatcher's scale and labels are appended in the same way.
2. **A right answer is laughed at.** "My sister lives in Seebad." The timetable shows a train to Seebad from track 7; I sent her there; "The man at track 7 laughed." By the code a train counts only if it leaves in more than 34 seconds, while the paper lists it from 14. Suggest: strike out trains that can no longer be reached, or let her come back and say "It left while I was reading the sign."
3. **"Nobody came back" on the end card, and somebody did** (the row below says "at the second try").
4. **The same words twice in a row.** Kofi and Moritz, one after the other: "It is urgent. I would rather not say it louder." Suggest: no line twice in a shift.
5. **It is over in a minute** (the menu promises four). The first day may be short, but it ends just as it begins to be a crowd. Suggest: ten people, the last three at once.
6. Track pieces 3 and 4, 7 and 8 and so on look alike and the finger covers them; the name tag above the finger saves it. Keep that tag.
