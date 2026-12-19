# Everrealm

**Everrealm is a browser-playable fantasy life-simulation RPG pre-alpha.** Build a life through learning, work, magic, friendships, travel, trade, and discovery in a world that advances with your choices.

## Play / develop
- Repository: https://github.com/prodbyquinnn/Everrealm
- Stack: React + Vite
- Requirements: Node.js 20+
- Setup: `npm install`
- Local play: `npm run dev` then open the Vite URL
- Engine tests: `npm test`
- Full validation: `npm run check` (tests + production build)
- Save system: browser localStorage on the current device/browser; no cloud sync yet

## Current playable systems
- Character creation and profile
- Days, months, seasons, years, and aging
- Daily actions, energy/health/mood, and skill progression
- Education courses and credentials
- Job applications, daily wages, experience, and work reviews
- Magic practice and gated spellbook
- NPC social actions, bonds, reputation, and influence
- Locations, travel unlocks, and discovery
- Choice-driven world events and chronicle
- Market purchases, starter business, organizations, and property

This is a functional prototype across the 15 planned phases, not a fully balanced or release-certified simulation. Deep NPC schedules/memory, business operations, property upkeep, cloud saves, multiplayer, and full browser playtesting remain future work.

## Documentation
- [15-phase roadmap](docs/15-phase-rebuild.md)
- [Master product and engineering blueprint](docs/everrealm-master-blueprint.md)
- [Phase implementation ledger, acceptance checks, and known limitations](docs/phase-implementation-ledger.md)
- [Game systems overview](src/game/README.md)

## Integrity
- The original Base44 project remains untouched.
- GitHub is the source of truth.
- Never commit secrets, API keys, service-role credentials, or private player data.
- Feature status and test results are documented honestly.
