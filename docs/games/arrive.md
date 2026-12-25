# Arrivals and bad days
Scenes for Story of a Train, group `platform`. Files: `src/play/arrive/`. Each has one thing the hand does that no other scene has.

| Scene | Part, order | The hand | The head | It costs |
|---|---|---|---|---|
| **Everybody at once** `arr_gates` | A 40 | draws a queue over to another gate, taps a gate to turn it round | which gate starves, which way is needed next, is this ticket a mistake or a trick | every gate turned for those coming out is a gate less for those going in |
| **Left behind** `arr_left` | A 44 | slides along the opened train, then throws | whose is it? the thing itself says so | calling is safe and slow, throwing is quick and not for jam |
| **Three hundred questions** `arr_crowd` | D 54, `bad: true` | draws a string through people and leads them off | who needs what, how many seats are left, who is about to explode | while you listen to one, nobody helps the others |

## Everybody at once
What the simulation does by itself: people choose the nearest gate, so nineteen stand at one and nobody at the next. That is the whole idea. After nine seconds the busiest gate eats a ticket and stays shut; whoever stands there would stand there for ever. `lanesOf()` turns real lanes round and puts them back on leaving. Refused are only real tickets that a gate can tell are wrong (day, expired, too short, none, forged, a picture of one). If nobody has one, a good ticket got wet.
*Bored player:* waves at random: queues get longer, not shorter. Always "Let through": the tricksters tell each other. Always "Ticket desk": honest people write letters.

## Left behind
Three people who have just got off own three things. The scarf is the wool of a real jacket on the platform, the cloth on the jam is a real backpack. They walk slowly, stop, and go through their pockets: whoever watches people instead of colours finds them too. Two ways: tap somebody to call them, or draw the thing to where it should land. It flies for a second, so aim at where they will be. A stranger who catches it passes it on. Jam and glasses break. Not sure? Lost property.
*Bored player:* throws everything anywhere: a third of a point and a broken jar.

## Three hundred questions
The train has a real fault. Those who wanted to go with it come and stand round you, with a sign over the head: another train (real, with a limited number of seats), the tram or a chair, water. One stroke collects up to eight and ends on where they should go, and they go: they board the other train, take the tram, sit down in the hall. Patience runs out, and anger is catching. Somebody furious cuts the string. The only thing that helps is a finger that stays, and listens.
*Bored player:* one stroke through everybody: most did not want to go there, and say so.

## Thrown away
The ramp: pushing a wheelchair through a crowd was a walking task with a button at the end. A dialogue with angry passengers: a menu.

## What it leaves behind
Results carry `through`, `back`, `gone` and `angry`; `LINKS` in `src/play/story.js` turns them into a sentence and a change of mood.
