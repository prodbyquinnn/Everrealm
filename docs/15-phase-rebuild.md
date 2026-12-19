# Everrealm: 15-Phase Rebuild Sprint

## Goal
Create an independent, playable Everrealm foundation in the GitHub repository, then progressively restore the original game's visual identity and mechanics. The original Base44 app remains untouched and serves as the reference.

## Phase gates
Every phase must end with a tangible artifact, a test/check, and a short report of what changed and what remains.

1. **Repository foundation** — establish React/Vite, source structure, visual baseline, and project documentation.
2. **Original-game reference audit** — inspect the user-facing Base44 game, capture page inventory, mechanics, navigation, and visual references.
3. **Design system** — tune typography, palette, spacing, panels, icons, responsive layout, and reusable components against the reference.
4. **Application shell** — complete navigation, routing, page states, responsive sidebar/header, and global notifications.
5. **Character profile** — character creation/editing, attributes, traits, skills, and profile persistence.
6. **Calendar and aging** — seasons, dates, age progression, guarded year advancement, and chronological records.
7. **Life activities** — actions, energy/time costs, recovery, skills, and meaningful feedback.
8. **Education** — institutions, courses, semester attempts, academic standing, and recovery paths.
9. **Careers** — jobs, qualifications, applications, experience, salaries, and progression.
10. **Magic** — disciplines, aptitude, training, mastery, and non-combat applications.
11. **Economy** — currency, income/expenses, transactions, savings, and balance validation.
12. **Relationships and NPCs** — social graph, NPC profiles, relationship changes, and memory records.
13. **World and events** — locations, world news, event choices, consequences, and chronicle entries.
14. **Organizations and ownership** — businesses, guilds, property, influence, and ownership foundations.
15. **Integration and release candidate** — connect systems, persistence, save/load, accessibility, mobile polish, tests, and compare against the original reference.

## Technical baseline
- React + Vite
- TypeScript migration can be considered after the first stable JavaScript baseline.
- Supabase/PostgreSQL is the planned hosted persistence layer; do not add credentials or enable remote writes until project setup and user approval.
- Local development should remain possible without paid services.
- Never commit secrets, API keys, service-role keys, or personal player data.

## Rebuild integrity
- Label each feature as **Preserved**, **Improved**, or **New**.
- Do not claim parity with the original until verified against the live reference.
- Keep the original Base44 app unchanged.
- Prefer small, reviewable commits and run a production build after meaningful changes.
- No phase is complete without recording what was tested and its result.

## Current status
- Phase 1: scaffold committed to GitHub; local production build not yet run because no local runtime is connected in this session.
- Phase 2: waiting for the user-facing original game URL or screenshots so the visual and feature audit can be grounded in the real game.
