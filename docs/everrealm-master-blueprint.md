# Everrealm — Master Blueprint

## Product vision
Everrealm is the playable life-simulation layer for **The Sovereign of Shadows**. The manhwa and its approved story bible are the source of truth for geography, history, characters, institutions, magic, economics, and timeline. Generic placeholder fantasy lore is not canon.

Everrealm is a persistent fantasy life-simulation RPG: a world that keeps moving, where the player can build many different kinds of lives and where choices create lasting consequences. It should feel like a believable world rather than a menu-driven collection of disconnected mini-systems.

## Creative authority and working roles
- Quinn is Creator, Owner, and Creative Director.
- ChatGPT acts as Head Developer and Technical Lead: architecture, implementation, systems design, testing, debugging, optimization, documentation, and proactive suggestions.
- Technical initiative is expected, but major creative choices must respect the Creative Director's vision.
- Report only work actually completed and tests actually run. No invented progress or fake test results.

## Non-negotiable development standards
1. Build from a clean, modular, extensible foundation.
2. GitHub is the code source of truth; keep changes reviewable and recoverable.
3. Keep the original Base44 project untouched.
4. Browser-playable; prioritize responsive mobile and desktop UX.
5. Favor free or usable free-tier services, but verify limits and avoid claiming unlimited capacity.
6. Do not require a PC or local install just to play or manage the project when browser workflows can support it.
7. Never commit secrets, tokens, service-role keys, or private player data.
8. Keep local development possible without paid hosted services.
9. Use clear naming, reusable components, defined system boundaries, and consistent project structure.
10. Avoid giant tangled files, unnecessary dependencies, temporary hacks, and premature complexity.
11. Document architecture, decisions, feature status, known bugs, and next steps.
12. Make each phase produce a tangible artifact and include a check/test plus honest report.
13. Test individual systems and their interactions; never mark untested features as verified.
14. Maintain backups/checkpoints and avoid destructive changes without review.
15. Keep a feature inventory with statuses: New, Implemented, Tested, Incomplete, and Later.
16. Aim for a coherent playable release candidate by Phase 15, not a decorative scaffold.
17. No feature is considered complete just because its UI exists; it needs functional behavior and useful feedback.
18. Prioritize stability, accessibility, performance, readable UX, and long-term maintainability.

## Canon-first worldbuilding
- Build inside The Sovereign of Shadows, not an unrelated fantasy setting.
- Preserve the 12-kingdom world, named canon kingdoms, Shadow Dominion, character identities, magic ranks, currency rules, legal adulthood, lifespan, and established engineering constraints.
- Separate canon events from player-created alternate history.
- Never invent missing kingdom names, maps, academy facts, or chapter events. Keep unknowns in an approval queue for the Creative Director.
- Canon characters retain their established motivations, relationships, and continuity; simulation cannot silently rewrite major canon facts.
- Structured anchors are maintained in `src/game/canon.js`; see `docs/manhwa-canon.md`.

## Creative Director's approved core direction
The primary fantasy is anime-inspired reincarnation into a living magic-and-swordsmanship world. Deep asset/business simulation, generational bloodlines, optional personal storylines, and a world chronicle are core pillars. See `docs/creative-direction.md`.

## Game pillars
### Living world
NPCs have identities, needs, goals, jobs, relationships, finances, and histories. The world and its people advance in coordinated simulation steps and respond to meaningful events.

### Life simulation
Support multiple viable paths: education, work, magic, business, exploration, family/social life, community, leadership, and quiet everyday living. No single route is mandatory.

### Consequential progression
Skills, qualifications, reputation, wealth, influence, relationships, and decisions unlock opportunities or create lasting effects. Progress should be understandable, earned, and recoverable after setbacks where appropriate.

### Deep economy, business, and assets
A connected financial simulation covering ownership, startup capital, staff, inventory, suppliers, demand, pricing, competition, operating costs, cash flow, profit/loss, debt, property upkeep, investments, savings, liquidity, and net worth. Extreme wealth is possible but rare and earned through long-term decisions.

### Education
Institutions, courses, qualifications, academic performance, teachers/mentors, friendships/rivalries, scholarships, career links, and recovery paths after failure.

### Magic and swordsmanship
Primary gameplay pillars. Deep disciplines, aptitude, training methods, techniques, styles, mentors, equipment, mastery, practical applications, and meaningful progression gates. Exceptional power must be difficult but achievable over a long life or lineage.

### Social life and organizations
Relationships evolve through actions and history. Organizations may include businesses, guilds, magical associations, academic societies, trade groups, political bodies, and community institutions, each with members, goals, resources, reputation, and leadership.

### Races, ancestry, bloodlines, and generational legacy
Playable fantasy peoples have distinct but balanced qualities, regional presence, and fictional inheritance rules. Children may inherit race identity and varied ancestral traits; the player can continue as a child in a later generation. Keep race distinct from culture, nationality, class, and individual traits. Training improves learned abilities; it does not automatically rewrite inherited traits. See `docs/creative-direction.md` for detailed rules.

### Nobility and earned social mobility
Birth into nobility is rare and randomized. Exceptional achievements may earn a bestowed title, while an extraordinary accomplishment and meaningful royal relationship may lead to a voluntary marriage offer. Titles, inherited rank, royal marriage, wealth, obligations, and political consequences remain distinct and chronicle-recorded.

### Optional personal storyline
A player-driven story emerges from background, decisions, relationships, skills, location, and consequences. It can be disabled or ignored and must not overwrite protected canon events.

### World timeline and chronicle
Track years, seasons, months, and days. Record personal, family, business, regional, kingdom, and canon events with dates and consequences. Clearly distinguish canon from alternate history.

## UX standards
- Distinct, cohesive fantasy visual identity; no generic unfinished admin-dashboard feel.
- Clear navigation and hierarchy; context-sensitive actions.
- Readable text, accessible controls, responsive layouts, and sensible reduced-motion support.
- Consistent cards, panels, icons, typography, spacing, feedback, notifications, and history.
- Make the player's current state, opportunities, and next meaningful actions easy to understand.
- The world should feel active without overwhelming the player with noise.

## Simulation architecture principles
- One coordinated simulation/time-advance pipeline updates systems in a defined order.
- Avoid costly unnecessary real-time simulation; use event-driven and turn/year-step updates where appropriate.
- Validate state transitions and prevent duplicate rewards, negative invalid balances, and broken progression.
- Persistence and save/load are core requirements, not afterthoughts.
- Design systems to be expandable without rewriting the whole game.

## Initial technical direction
- React + Vite currently form the browser app baseline.
- Keep the first stable implementation in JavaScript; consider TypeScript once the baseline is stable.
- Supabase/PostgreSQL is a possible hosted persistence layer, pending setup and approval. No remote writes or secrets until configured.
- GitHub repository: https://github.com/prodbyquinnn/Everrealm
- Old Base44 build is inspiration/reference only and remains untouched.

## 15-phase delivery roadmap
1. Repository foundation and product blueprint
2. Core game loop and application shell
3. Character creation and profile
4. Calendar, aging, and simulation clock
5. Life activities, needs, and skills
6. Education and qualifications
7. Career and employment
8. Magic disciplines and mastery
9. Economy, transactions, and personal finance
10. NPC profiles, routines, and memory
11. Relationships, reputation, and influence
12. World map, locations, and discovery
13. Events, consequences, and chronicle
14. Organizations, businesses, property, and ownership
15. Integration, persistence, balancing, accessibility, and release candidate

## Phase completion checklist
- Tangible implementation or documented deliverable
- Acceptance criteria checked
- Build/test result recorded honestly
- Feature inventory and known issues updated
- Recovery point or reviewable commit
- Short report: completed, verified, remaining

## Latest development progress — 2026-12-19
- Phase 9 has a working local business ledger with stock, pricing, operating costs, payroll, daily profit/loss, and owner investment, plus personal savings.
- Phase 10 has first-pass NPC daily routines and bounded dated activity memories. These are foundations, not complete autonomous NPC simulation.
- Save schema is v6 with migration support for v1-v5.
- Phase 8 remains in progress; see `docs/phase-implementation-ledger.md` for verified and remaining slices.

## Current project status
- Canon-first foundation added for The Sovereign of Shadows. Existing Asterfall-era catalogs are legacy prototype content and are explicitly non-canon until migrated or approved.
- Existing GitHub React/Vite scaffold is an initial placeholder and will be reshaped into this fresh design.
- The dashboard sample data and placeholder sections are not established game canon.
- No production build has yet been verified in this chat session.

 
## Integrity, anti-cheat, and redeem-code architecture
- Anti-cheat is a cross-cutting requirement and a Phase 15 release gate, with early design work before valuable multiplayer, account economy, trading, or public code redemption.
- The current GitHub Pages/localStorage prototype is not cheat-resistant. Client-side validation protects against accidental invalid state, not a determined player editing local data.
- Before online progression, move authoritative balances, ages, skills, item ownership, timers, code redemption, and rewards to a trusted backend. The client submits intents; the server validates prerequisites, rate limits, applies transactions atomically, and returns authoritative state.
- Never ship admin secrets, creator-code signing keys, private reward tables, or privileged endpoints in the browser bundle.
- Add audit events, idempotency keys, replay protection, per-account redemption history, expiration windows, global and per-code caps, and rate limits. Treat client clocks and client-provided reward amounts as untrusted.
- Ordinary boost codes support timed effects such as 2x sword mastery or 2x magic mastery for 10 real-time minutes, plus optional one-time currency rewards. Store server-issued start/end timestamps and calculate boosts server-side; define stacking, pause/offline behavior, and expiry clearly. A proposed default is that identical boosts do not multiply together: the strongest active multiplier applies, while a new redemption may extend duration only if the code policy explicitly allows it.
- Creator/admin codes use a separate privileged reward class for near-cheat-mode grants, such as +2 character years or +10,000,000 in-world gold. They require stronger authorization, tighter distribution controls, redemption caps, immutable audit records, age/lifespan validation, and explicit policy on whether rewards affect leaderboard or competitive eligibility. Gold rewards must use the manhwa currency model (1 gold = 500 bronze) when the Phase 9 economy migration is complete.
- Do not create or publish real codes until the backend redemption service and anti-abuse controls are implemented and tested. The current static site cannot securely enforce one-time/global limits or real-time boosts.
- Notion Master Archive and World Bible are the canon source. Before each lore-heavy implementation slice, fetch relevant Notion pages and reconcile approved facts, pending drafts, and open decisions against `docs/manhwa-canon.md`.
