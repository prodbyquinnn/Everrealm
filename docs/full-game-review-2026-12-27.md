# Everrealm full-game review — 2026-12-27

## Executive assessment

Everrealm is a substantial pre-alpha with connected life-simulation, world, economy, family, account, and progression systems. It is not release-certified. The most important release problem found in this review is branch/deployment drift: the public Pages site is built from `main`, while later Phase 46–48 work and the UI repairs are on development branches.

## Verified repository and release state

- Repository: `prodbyquinnn/Everrealm` (public).
- Published `main` at review start: `a56751da63c2780b03f4446a12fa02eb454ab64c`, dated December 23, 2026.
- Pages deployment workflow runs from `main`; therefore unmerged branch work is not live.
- Phase 46 (regional trade routes), Phase 47 (treasury services), and Phase 48 (audience/faction reputation) are consolidated on `development/phase-48-reputation-audiences`. Its exact-head validation passed 268/268 tests and the production build.
- UI work is on `fix/ui-overhaul-dec27`, based on the Phase 48 head. Current UI branch validation is running at the time this report was written.

## UI findings and repairs

### Fixed in `fix/ui-overhaul-dec27`

1. **Overview status-grid mismatch:** the React markup used `stats-grid` while the stylesheet defined `stat-grid`. The markup now uses the defined class.
2. **Mobile layout:** status cards now use a readable two-column layout, content spacing accounts for the safe area, and the top bar wraps on narrow screens.
3. **Touch usability:** shared controls now have minimum 44px touch targets and consistent focus/hover treatment.
4. **Account screen:** account intro, form fields, text areas, and action groups now have explicit styling.
5. **Secondary screens:** journal entries, skill progress bars, map overlay, card metadata, and mobile sheet close control now have explicit styling.
6. **Regression coverage:** added tests for the status grid, mobile layout, account forms, and previously unstyled screen elements.

### Still requires manual verification

- iPhone Safari and Android Chrome layout at narrow widths.
- Desktop wide and laptop layouts.
- Keyboard-only navigation, visible focus, screen-reader labels, and reduced-motion behavior.
- Account registration/sign-in, password reset, cloud slot create/load/update/delete, and stale-save conflict behavior against the live services.
- Event modal behavior and long content on small screens.
- PWA install/offline behavior and service-worker update recovery.

## Cross-system findings

### Accounts and persistence
- Supabase authentication and FastAPI cloud-save CRUD are present in code.
- Cloud features require the Supabase public key and API configuration at deployment.
- The API handles identity and save storage; gameplay state changes remain client-side. This is not server-authoritative anti-cheat.
- End-to-end cloud-save and cross-device conflict testing remains a release gate.

### World and economy
- Phases 46–48 add route logistics, treasury services, and evidence-based audience reputation on the feature branch.
- These phases are not yet on published `main`.
- The twelve-kingdom framework remains, with only approved canon anchors named; pending kingdom identities must not be invented.
- Economic conservation and bounded movement remain important acceptance checks.

### Magic and progression
- The approved launch target remains twelve distinct magic types with six to eleven spells each.
- Current documentation still describes a smaller prototype catalog; the full launch target is not complete.
- High-rank spell creation, broader mastery, and balanced long-term progression remain future work.

### Living world and social systems
- NPC routines, household finances, relationships, and life-cycle helpers exist, but the project documentation still identifies deeper autonomy, persistent memory consequences, employer-linked finance, vacancies/competition, and broad event chains as incomplete.
- Family, marriage, children, wills, and estate transfer have implementation work, but full long-horizon playtesting is still needed.
- Achievements, guild rank promotion, and diplomacy are explicitly not to be claimed as complete.

### Business and property
- Market and business foundations exist, but complete staffing, supplier/contract operations, risk, accounting, property upkeep, and end-to-end economic balancing remain incomplete or require further verification.
- Keep income, expenses, inventory, debt, and asset transfers auditable. Do not introduce passive money exploits.

## Documentation inconsistencies identified

- The engine exports `SAVE_VERSION = 13`, while `src/game/README.md` described schema v10 and the top-level README described v11.
- The testing quickstart incorrectly said the repository was private and no public Pages URL existed.
- Several docs said cloud accounts/cloud saves were not implemented, although Supabase auth and FastAPI save CRUD are present in code. Availability still depends on deployment configuration and live verification.
- Phase status notes were historical but easy to misread as current; current branch/deployment status is now recorded separately.

## Release gates before calling the overhaul complete

1. Finish exact-head CI on `fix/ui-overhaul-dec27`.
2. Review and merge the consolidated feature/UI branch to `main`.
3. Confirm the Pages deployment succeeds and inspect the live build.
4. Manually playtest desktop and mobile, including navigation, account, saves, event choices, and key gameplay loops.
5. Reconcile any issues found in manual testing, rerun full CI, and verify the final deployed commit.
6. Keep incomplete systems visible in the roadmap; do not label the game release-ready solely because tests/build pass.
