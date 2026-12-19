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

## Game pillars
### Living world
NPCs have identities, needs, goals, jobs, relationships, finances, and histories. The world and its people advance in coordinated simulation steps and respond to meaningful events.

### Life simulation
Support multiple viable paths: education, work, magic, business, exploration, family/social life, community, leadership, and quiet everyday living. No single route is mandatory.

### Consequential progression
Skills, qualifications, reputation, wealth, influence, relationships, and decisions unlock opportunities or create lasting effects. Progress should be understandable, earned, and recoverable after setbacks where appropriate.

### Deep economy
Build toward employment, salaries, promotions, business ownership, staff, pricing, costs, competition, savings, recurring income/expenses, property, investments, loans, and NPC-run economic activity. Keep the economy internally consistent and auditable.

### Education
Institutions, courses, qualifications, academic performance, teachers/mentors, friendships/rivalries, scholarships, career links, and recovery paths after failure.

### Magic
Disciplines, aptitude, training, spells, mastery, discoveries, institutions, mentors, equipment, and practical applications beyond combat.

### Social life and organizations
Relationships evolve through actions and history. Organizations may include businesses, guilds, magical associations, academic societies, trade groups, political bodies, and community institutions, each with members, goals, resources, reputation, and leadership.

### World events and history
Personal, local, and world-scale events should offer meaningful choices, consequences, and persistent chronicle records. Wealth and influence are separate measures.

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

## Current project status
- Canon-first foundation added for The Sovereign of Shadows. Existing Asterfall-era catalogs are legacy prototype content and are explicitly non-canon until migrated or approved.
- Existing GitHub React/Vite scaffold is an initial placeholder and will be reshaped into this fresh design.
- The dashboard sample data and placeholder sections are not established game canon.
- No production build has yet been verified in this chat session.
