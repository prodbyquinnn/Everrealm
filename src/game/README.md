# Game systems
- `content.js`: editable content catalogs for courses, jobs, spells, locations, NPCs, events.
- `engine.js`: pure-ish state transition functions, validation, actions, time advancement, local save/load.
- UI calls engine actions and displays the resulting state. Add future systems as isolated modules with tests.
- Save schema version 1; browser localStorage is local-device persistence, not cloud account sync.
- Currency is currently a single coin unit; richer denominations and balancing are planned.
