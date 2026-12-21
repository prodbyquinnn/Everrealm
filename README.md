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
- Save system: browser localStorage with backup, JSON export/import, and schema v1→v11 migration; no cloud sync yet
- PWA: installable web manifest and lightweight offline shell / asset caching

## World foundation
- Original local lore is permitted when compatible with the manhwa and clearly labeled separately from established canon.
- The first playable region is Vaeldorn, with original local districts, institutions, businesses, residents, and events.
- Set in **The Sovereign of Shadows** universe, with the manhwa and approved story bible as canon authority.
- Structured canon anchors for Vaeldorn, Dravak, Noxhaven, the Shadow Dominion, and established character facts.
- Unknown lore is held for Creative Director approval instead of being invented.
- [Manhwa canon reference](docs/manhwa-canon.md)

## Current playable systems
- Character creation and profile
- Legacy placeholder catalog: eight locations, eight courses, eight jobs, eight spells, eight NPCs, and eight choice events. These entries are not manhwa canon and are pending replacement or approval.
- Days, months, seasons, years, and aging
- Daily actions, energy/health/mood, and skill progression
- Education courses and credentials
- Job applications, daily wages, experience, and work reviews
- Magic practice and gated spellbook
- NPC social actions, bonds, reputation, and influence
- Locations, travel unlocks, and discovery
- Choice-driven world events and chronicle
- Market purchases, starter business, organizations, and property
- Living Ledger foundation: 12 regional markets, 25 goods, supply/demand pricing, seeded monthly NPC trade activity, player buy/sell inventory, market depth/spreads, economic shocks, and Treasury Stress

GitHub Actions has validated earlier pre-alpha milestones; the latest Living Ledger and save-schema v11 changes are awaiting a fresh CI run. The full simulation and mobile/desktop playtests remain incomplete. This is a functional prototype across the 15 planned phases, not a fully balanced or release-certified simulation. Deep NPC schedules/memory, business operations, property upkeep, cloud saves, multiplayer, and full browser playtesting remain future work.

## Documentation
- [15-phase roadmap](docs/15-phase-rebuild.md)
- [Master product and engineering blueprint](docs/everrealm-master-blueprint.md)
- [Phase implementation ledger, acceptance checks, and known limitations](docs/phase-implementation-ledger.md)
- [Development log and verification record](docs/development-log.md)
- [Free GitHub Pages deployment instructions](docs/deployment.md)
- [Game systems overview](src/game/README.md)

## Integrity
- The original Base44 project remains untouched.
- GitHub is the source of truth.
- Never commit secrets, API keys, service-role credentials, or private player data.
- Feature status and test results are documented honestly.
