# Everrealm game engine

## Modules
- `content.js`: data-driven starter catalogs for seasons, locations, courses, jobs, spells, NPCs, and choice events.
- `engine.js`: game state factory, validation, pure-ish action transitions, calendar/time advance, daily NPC/player/business update, event resolution, and save schema migration.
- `engine.test.js` and `cloud.test.js`: Node test-runner regression checks for state invariants, progression, cloud payload validation, and guest-safe configuration.
- `cloud.js`: optional Supabase Auth, guest-to-new-slot linking, row-level-secured cloud save slots, optimistic concurrency, five-version backup restore, and account deletion through a server-side Edge Function; guest play remains independent of backend availability.
- `App.jsx`: responsive player UI and action dispatch. UI renders state and requests transitions; the engine owns core rules.

## State and progression
- Save schema v17. Legacy v1-v16 saves are migrated into the current player/world structure, including a default morning clock value, practice-progression fields, preserved business ledgers, seeded world randomness, individualized NPC routines, productive worker defaults, mana/effect state, and weapon-class inventory.
- Calendar: 30 days/month, 3 months/season, 4 seasons/year, 360 days/year.
- Player and NPC ages advance at year rollover. NPC wealth/skills and locations update on weekly/monthly intervals.
- Courses charge tuition on enrollment and require three dedicated study sessions before credentials and course skill awards.
- Jobs require a four-hour shift at the assigned workplace, beginning between 8:00 and 10:00 AM on scheduled workdays. A shift consumes time and energy; wages and experience are paid only when completed. Missed scheduled shifts are recorded and affect performance. Advancing days alone never pays wages.
- Starter business models price-sensitive demand, stock, cash flow, payroll, supplier terms, loans, taxes, and owner draws. Workers add measurable daily service capacity and can fulfill demand that the owner alone cannot serve; staffing remains a prototype rather than a full labor market. Selling price is editable across the supported 1–1,000 bronze range.
- Events are choice-based and recorded in the chronicle. Relationship effects name their NPC target, unaffordable costs are rejected, resolved one-time events are recorded, and event searching is limited to once per in-game day. Time cannot start advancing while an event is already waiting for a player choice.
- Meaningful actions consume scheduled in-game minutes; the player starts at 8:00 AM, can act until 10:00 PM, and sleeps to advance the world to the next day. Sleep is available after 7:00 PM or when exhausted. Action transitions validate time, energy, wallet rules, and state invariants.
- Magic and weapon training accumulate practice XP rather than granting an automatic skill level per click. Daily practice returns diminish, instructors improve XP yield, and skill thresholds rise with current skill. Controlled sparring also contributes to weapon-specific proficiency.
- Mana capacity scales with magic skill. Mana recovers through rest, daily recovery, and sleep. Learned spells can be cast for mana, energy, and time; the eight starter spells have practical effects including light-assisted exploration, healing, nearby NPC messaging, travel wards, crafting growth, focus, and warmth.
- The weapon catalog includes sword, spear, dagger, staff, and greatsword classes. Players can purchase, equip, train with, and repair owned weapons. Proficiency is tracked separately by weapon class; equipment condition and abstract class attributes affect training and sparring.
- Business demand responds to price relative to a reference price. Cash flow is separated from profit, inventory purchases are tracked separately from cost of goods sold, and owner draws/debt repayments are explicit ledger transfers.
- World event selection and monthly NPC travel use a persisted seeded random generator. NPCs have distinct daily schedules, goal progress, and schedule snapshots in their memories. Player relationships track bond, familiarity, trust, respect, and shared moments; regional reputation and organization standing are separate from global reputation and wealth. Vaeldorn districts are connected by a data-driven route graph, and exploration reveals seeded, persistent local landmarks.
- All player-facing money is denominated in bronze, silver, and gold. Stored balances remain integer bronze units; 5 bronze = 1 silver and 500 bronze = 1 gold.

## Persistence and recovery
- Current saves use browser localStorage. Before replacing a valid current save, the previous save is rotated into the backup key.
- Save files can be exported/imported as JSON. Imports are schema-validated and legacy v1-v13 saves migrate.
- Guest saves remain local to one device/browser until the player explicitly links/copies them to an account. The Account screen supports passwordless email sign-in, optional Google/Apple OAuth, separate cloud slots, loading, updating, deleting, and stale-update conflict checks through Supabase. Backend credentials and provider setup are required to activate cloud features; see `docs/account-system.md`.
- Cloud saves are versioned game snapshots protected by Supabase row-level security. This is cloud persistence, not server-authoritative anti-cheat or multiplayer.
- Reset is explicit in the UI and asks for confirmation. Import replaces current local state only after validation.

## Test / build
- `npm test`: engine and cloud payload regression tests.
- `npm run build`: Vite production build.
- `npm run check`: tests followed by production build.
- GitHub Actions runs install, test, and build on push and pull request.

## Known limits
Single-player pre-alpha; no server-authoritative state or multiplayer. Cloud account activation requires external Supabase project/provider configuration. Advanced NPC AI, full business operations, property maintenance, education timetable, job promotion ladder, broad event chains, and finished economy balancing remain incomplete. Keep these limitations visible in the implementation ledger.


## Practical spellcasting
- Mana capacity scales with magic skill. Mana recovers through rest, daily recovery, and sleep.
- Casting requires a learned spell, sufficient magic skill and mana, four energy, and 15 minutes.
- Each starter spell has an implemented effect; light spells aid exploration, wards protect one journey, and social/restoration/utility spells change relevant player or NPC state.
- Save schema v17 migrates v16 saves with safe mana/effect defaults.
