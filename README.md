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
- Save system: guest-first local browser saves, JSON export/import, schema v1→v17 migration, and rotating previous-valid-save backup. The candidate also includes passwordless email/optional Google-Apple sign-in and separate cloud save slots through Supabase; live account activation awaits project credentials/provider setup.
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
- Job applications, workplace-specific four-hour shifts, attendance, missed-shift tracking, and wages only after completed shifts
- Five abstract weapon classes with inventory, equipment condition, repairs, and class mastery
- Business operations including supplier agreements, loans, market cycles, productive workers, service capacity, flexible 1–1,000 bronze pricing, payroll, and property upkeep
- Magic practice, mana recovery, and practical mana-cost spellcasting with light, mend, whisper, ward, nature, focus, and warmth effects
- NPC social actions with familiarity, trust, respect, relationship stages, regional reputation, organization standing, and influence
- Locations, travel unlocks, and discovery
- Choice-driven world events and chronicle
- Market purchases, starter business, organizations, and property

The project is a functional pre-alpha, not a fully balanced or release-certified simulation. The current integration candidate contains work from draft PRs #7–#11 plus P0 integrity fixes; main remains the deployed source until the candidate is reviewed and explicitly merged. Deeper NPC-to-NPC social networks, full business ownership, advanced combat encounters, multiplayer, and full browser playtesting remain future work. Guest-first account and cloud-save code is present in the candidate, but live activation awaits external Supabase setup. Check GitHub Actions for the current branch validation status.

## Accounts and cloud saves
- Guest play never requires registration.
- Guest-to-account linking copies progress into a new cloud slot without overwriting existing account saves.
- Cloud slots support explicit load, update, deletion, backup restore, and stale-update protection.
- See [account setup and security boundaries](docs/account-system.md) and the [detailed backend setup checklist](docs/account-system-setup.md).
- Live activation requires the project's Supabase URL/key, database schema, Edge Function deployment, and provider/redirect configuration.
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
