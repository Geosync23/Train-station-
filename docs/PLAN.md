# Plan
Status: [ ] open · [~] in work · [x] done and looked at

## What the station already does (looked at before planning)
- Timetable for 52 weeks, three day types; about 100 trains in and out a day on 10 tracks and 3 lines; interlocking, block signals, delays with causes; five train types with full interiors.
- 2,000 to 2,900 people at rush hour, each with home, purpose, ticket, seat, needs, mood, wallet and log; queues, shops, toilets, lounge, lost toys, fare dodgers; staff with rosters; ledger; two car parks where drivers really park, pay and come back.
- Cutaway trains (3D and flat), overhead dispatch map, statistics, four art styles, sound.

## What was missing for the games
1. The town in front is a stage set: taxis never move, no buses, bicycles do not ride, the parks are empty, trackside houses stand on grass.
2. Trains vanish at the end of the modelled line, so on-board play has nowhere to go.
3. Only two jobs could be taken over (routes and departure).
4. No view from the driver's cab or a passenger seat.
5. No shared kit for games in the station's own page.

## Order and owners
### Round 1: foundations
- [x] Town look: `src/town/*`, world edges, depot yard, shop dressing (helper `town`, paused with everything committed; resume for polish)
- [x] Town life: trams, buses, bicycles, taxis, walkers, shops; people really come from there (`src/sim/town*.js`, helper `flow`). Open: frame rate on a phone not measured; a full day misses about a third more trains than before the town
- [x] Rail simulation for games: onward journeys, taking over jobs, true tickets, depot and shunting (`src/sim/jobs.js`, `onward.js`, `tickets.js`, `life.js`, `depot.js`). Left out: trains returning to the depot at night
- [x] Watching: cab view, seat view, 3D cutaway in place, countryside beyond the map (`src/ride/*`, helper `views`)
- [~] (playable, reworked after review, not re-tested) Station manager (`src/play/manager/*`, helper `boss`)
- [x] Shared kit, menu, settings, Story of a Train director; engine shared by the station page (lead)
### Round 2: games
- [~] (playable, two review points open) Conductor, first and excellent; trolley; night attendant (helper `conductor`)
- [x] Driver: Nobody noticed (`src/play/drive`)
- [~] (playable, technician is the weakest) Signal box · Shunter · Technician (helper `signal`)

- [~] (playable, announcer weak) Dispatcher, help desk, announcer, lost property, assistance, duty manager (helper `platform`)
- [x] Passenger stories: Under the clock, Two by two, The cake (helper `stories`, waiting for reviews)
- [x] Something nobody asked for: Earworm (helper `stories`)
### Round 3: hard looks
- [~] Two independent reviewers who try to break it and say which parts are chores (each in a cloud session on its own machine: `critic` plays as a stranger, branch `review`, docs/REVIEW.md; `breaker` breaks and measures, branch `breaker`, docs/BREAK.md)
- [ ] Weakest games sent back and improved
- [ ] Final test from a clean copy; station page updated

## Finished means
- [ ] Story of a Train plays through in every kind, on real trains
- [ ] every game reaches its end without errors and can be left half way
- [ ] the conductor stands alone
- [ ] the manager works as it is and as a campaign
- [ ] every game looked at upright and sideways
- [ ] documents up to date
