# Everrealm game engine

## Modules
- `content.js`: data-driven starter catalogs for seasons, locations, courses, jobs, spells, NPCs, and choice events.
- `engine.js`: game state factory, validation, pure-ish action transitions, calendar/time advance, daily NPC/player/business update, event resolution, and save schema migration.
- `engine.test.js`: Node test runner regression checks for state invariants and progression paths.
- `App.jsx`: responsive player UI and action dispatch. UI renders state and requests transitions; the engine owns core rules.

## State and progression
- Save schema v10. Legacy v1-v9 saves are migrated into the current player/world structure, including a default morning clock value, practice-progression fields, and preserved business ledgers.
- Calendar: 30 days/month, 3 months/season, 4 seasons/year, 360 days/year.
- Player and NPC ages advance at year rollover. NPC wealth/skills and locations update on weekly/monthly intervals.
- Courses charge tuition on enrollment and require three dedicated study sessions before credentials and course skill awards.
- Jobs pay a daily wage, track experience and performance, and provide a monthly reputation review.
- Starter business earns a modest daily prototype amount and reconciles books monthly. It is not yet a full market/staff simulation.
- Events are choice-based and recorded in the chronicle. A persisted seeded random stream makes world-event rolls reproducible after save/load. NPCs now follow distinct job-based time-of-day routines that update as the player clock advances, recording activity changes in bounded personal memories. Time cannot start advancing while an event is already waiting for a player choice.
- Meaningful actions consume scheduled in-game minutes; the player starts at 8:00 AM, can act until 10:00 PM, and sleeps to advance the world to the next day. Sleep is available after 7:00 PM or when exhausted. Action transitions validate time, energy, wallet rules, and state invariants.
- Magic and swordsmanship training accumulate practice XP rather than granting an automatic skill level per click. Daily practice returns diminish, instructors improve XP yield, and skill thresholds rise with current skill. Controlled sparring also contributes to swordsmanship practice.
- Business demand responds to price relative to a reference price. Cash flow is separated from profit, inventory purchases are tracked separately from cost of goods sold, and owner draws/debt repayments are explicit ledger transfers.
- All player-facing money is denominated in bronze, silver, and gold. Stored balances remain integer bronze units; 5 bronze = 1 silver and 500 bronze = 1 gold.

## Persistence and recovery
- Current saves use browser localStorage, with a second last-known-good backup key.
- Save files can be exported/imported as JSON. Imports are schema-validated and legacy v1-v9 saves migrate to the current schema.
- Browser storage is local to one device/browser and may be cleared. No cloud sync, account system, or encrypted remote storage is implemented.
- Reset is explicit in the UI and asks for confirmation. Import replaces current local state only after validation.

## Test / build
- `npm test`: engine regression tests.
- `npm run build`: Vite production build.
- `npm run check`: tests followed by production build.
- GitHub Actions runs install, test, and build on push and pull request.

## Known limits
Single-player pre-alpha; no server-authoritative state, multiplayer, cloud accounts, advanced NPC AI, full business operations, property maintenance, education timetable, job promotion ladder, broad event chains, or finished economy balancing. Keep these limitations visible in the implementation ledger.
