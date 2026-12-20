# Everrealm Development Log

## 2026-12-19 — Full 15-phase integration pass
**Objective:** Move the fresh GitHub Everrealm from connected feature demo to a sturdier playable pre-alpha, without touching the old Base44 project.

### Implemented
- Reworked engine calendar and progression: 30-day months, 3-month seasons, yearly player/NPC aging, weekly NPC wealth/skill changes, and periodic NPC location updates.
- Course system now charges tuition at enrollment and requires three dedicated study sessions before credentials and skill rewards.
- Job progression tracks daily pay, experience, performance, and monthly reputation review.
- Starter business has daily prototype income and monthly bookkeeping.
- Added stronger player/world/save validation: character, wallet, stats, needs, skills, course records, employment, NPCs, organizations, market, events, and counters.
- Added schema v2 saves, v1 migration, last-known-good browser backup, JSON export/import, and import validation.
- Added installable PWA manifest and lightweight service worker shell/asset caching.
- Expanded content to eight locations, eight courses, eight jobs, eight spells, eight NPCs, and eight choice events.
- Event UI now renders titles, descriptions, and options from the content catalog instead of a hardcoded four-event list.
- Expanded engine regression coverage to 19 test cases.
- Updated architecture notes, phase ledger, and README.

### Verification
- GitHub Actions run #16: Node 22 npm install, 13 engine tests, and production build all passed.
- GitHub Actions run #21: PWA manifest/service-worker changes passed npm install, tests, and production build.
- Run #28 is queued for the newest catalog and stricter validation changes at the time of this log.
- No desktop/mobile browser playtest has been performed in this chat; no live deployment or hosted backend is claimed.

### Remaining high-priority work
- Confirm latest CI run #28.
- Run browser playtests on mobile and desktop, including offline restart, import/export, event handling, course enrollment, jobs, travel, and time advance.
- Improve simulation architecture into separated calendar, economy, NPC, social, education, career, magic, and event modules as the codebase grows.
- Deepen NPC schedules/memory, business staffing/market demand, property upkeep, career advancement, school terms, world event chains, and player life-path balance.
- Add IndexedDB save storage with versioned recovery and cross-tab conflict detection; current localStorage approach is modest and browser-local.
- Add accessibility/performance audit, dependency review, deployment configuration, privacy/age-rating documentation, and release checklist before public launch.

**Verdict:** All 15 roadmap phases have a connected pre-alpha implementation. This is not yet a fully balanced, browser-playtested, release-certified simulation.

## 2026-12-19 — Vaeldorn playable region and save migration
- Replaced the generic Asterfall starter catalog with Vaeldorn and seven original compatible local areas.
- Added local courses, employers, supporting NPCs, organizations, and choice events.
- New characters now begin in Vaeldorn.
- Added save schema v3 migration so v1/v2 players keep their character progress and chronicle while their old placeholder world is safely replaced with the new setting.
- Added regression coverage for Vaeldorn travel, lore metadata, and v2 migration.
- GitHub Actions validation has been triggered; awaiting results.


## 2026-12-19 — Phase 11 social progression slice
- Added separate familiarity, trust, and respect dimensions alongside the existing relationship bond.
- Added Talk, Listen, and Encourage interaction paths with same-day diminishing returns.
- Added relationship stages, shared-moment memory, and influence milestones at meaningful bond thresholds.
- Added region-specific reputation and organization standing distinct from global reputation and money.
- Upgraded save schema to v12 with v11 migration preserving existing relationship values.
- Added regression tests for relationship progression, influence, regional reputation, organization standing, and migration.
- Current GitHub Actions validation is the acceptance gate; manual mobile and desktop playtesting remains outstanding.


## 2026-12-19 — Phase 12 regional map and discovery slice
- Added a data-driven road graph across the eight existing Vaeldorn districts and restricted travel to directly connected destinations.
- Added visited-location tracking separate from unlock status.
- Added two compatible-expansion landmarks per district and seeded, one-time exploration discoveries.
- Added a regional map, known-road list, per-location discovery progress, and persistent landmark journal UI.
- Upgraded save schema to v13 with v12 migration preserving Phase 11 relationship progress.
- Regression coverage added for deterministic discovery, route navigation, repeat-discovery prevention, and v12 migration.
- CI is the acceptance gate; manual mobile and desktop playtesting remains outstanding.

## 2026-12-19 — P0 release-integrity candidate
- Created `release/p0-integrity-candidate` from the cumulative Phase 8–12 branch at PR #11 head `2ca3ee342ca1b27bdb6649b13b776055dd000b4a`. Main was not changed.
- Began schema v14 work: explicit event relationship targets, affordability checks for negative event money effects, one-time event completion tracking, once-per-day event search limit, NPC location enforcement for social actions, disabled completed/owned UI controls, and previous-valid-save backup rotation.
- Added regression tests for event targeting, unaffordable choices, repeat prevention, event-search limits, social location, and backup rotation.
- Updated README, implementation ledger, and engine guide to describe the candidate honestly.
- Consolidated the stacked work into draft PR #12; draft PRs #7–#11 were closed as superseded, not merged.
- Added an explicit v13-to-v14 migration regression test covering pending events, discovered landmarks, and owned property data.
- Latest verified candidate head before this log correction: `62e664f5678ba8c5786a7b4f705eedb7acfeab79`.
- GitHub Actions run `50470900392` completed successfully: **109/109 tests passed**, 0 failures, and the Vite production build passed.
- PR #12 remains open as a draft. Main remains at `c9b6f1aa940d7b82c93575a4c19680b5f3f07fda`; no merge or deployment has been performed.
- Manual mobile/desktop playtesting remains outstanding.


## 2026-12-19 — P1 employment and account requirement

- Quinn confirmed the guest-first account system as an approved requirement; the Suggestions and Roadmap pages in the Development Command Center were updated. Design is confirmed; code implementation remains pending.
- Began P1 shift-based employment on `release/p0-integrity-candidate`.
- Added workplace assignments to all eight job records.
- Added explicit four-hour work shifts, attendance/time/energy/workday checks, completed/missed shift tracking, and wage/experience rewards only on completed shifts.
- Removed passive wage payouts from daily time advancement.
- Upgraded save schema to v15 and added v14 migration plus v14 local-save recovery/reset compatibility.
- Updated Career UI to show workplace, shift wage, attendance totals, and a work-shift action.
- First CI run exposed three failures: stale v14 backup-key assertions, and the shift-window check was evaluating the post-action clock. Corrected both areas; a fresh verification run is still required.
- PR #12 remains draft and unmerged; main and deployment remain untouched.


## 2026-12-19 — P1 employment verification complete

- Corrected the shift start-window validation to evaluate the time at which the shift begins, before the four-hour duration is applied.
- Corrected the save-backup regression test to use the new v15 save key.
- Disabled the Career shift button outside the valid start window.
- Verified the exact candidate head `33328e72a8f9663c444479821c251bc92e6d58c3` using GitHub Actions run `50471989294`: **113/113 tests passed, 0 failures; Vite production build passed**.
- Opened temporary verification PR #13 to trigger pull-request CI against the exact candidate head, then closed it after successful validation. Authoritative PR #12 remains open draft and unmerged.
- Main and deployment remain unchanged. Manual browser playtesting remains outstanding.


## 2026-12-19 — Productive business staffing and v16 migration hardening

- Added measurable worker service productivity to the business operating model. Staff increase service capacity, allowing the business to fulfill demand beyond the owner's solo capacity.
- Added daily records for demand, service capacity, fulfilled sales, unserved demand, worker productivity, operating costs, and cash flow; surfaced staffing output in the Business UI.
- Audited legacy business worker migration and found that new productivity validation would reject pre-existing v15 saves. Upgraded the save schema to v16, added v15 migration support, normalized old worker records, and reconciled daily payroll from the migrated worker list.
- Added regression coverage for v15-to-v16 business worker migration and payroll consistency.
- Fresh CI for the combined v16 candidate is pending. Main and deployment remain unchanged.


## 2026-12-19 — Mana foundation and v17 save migration

- Added a magic-skill-scaled mana pool, rest/daily/sleep recovery, and persistent light-duration and ward-charge fields.
- Upgraded the save schema to v17 and added v16-to-v17 migration defaults while preserving existing player progression.
- Added v16 migration regression coverage.
- The first v17 CI run exposed stale schema-version assertions, outdated business revenue/tax expectations after the new owner service-capacity limit, and a stale v16 save-backup test key. Updated those tests and added explicit mana migration coverage. Fresh CI is required before marking v17 tested.
- Practical casting actions, mana spending, spell effects, and the corresponding UI remain incomplete.


## 2026-12-19 — P1 integration completion pass

- Completed the productive worker slice: worker productivity increases service capacity and fulfilled sales, with payroll cost and legacy save normalization. Added engine-level next-day output coverage.
- Completed practical spellcasting: mana scales with magic skill, regenerates through rest/day/sleep, and casting validates learning, skill, mana, energy, time, and nearby targets. All eight starter spells now apply concrete game effects. Save schema v17 migrates v16 saves.
- Completed flexible business price control across the supported 1–1,000 bronze range and synchronized the form with the saved price.
- Verified the candidate code head with GitHub Actions run 50472712044: 129/129 tests passed, zero failures, and Vite production build passed.
- Added optional synthesized SFX for successful actions, spells, travel, and rejected actions, plus a persisted mute toggle.
- Implemented the guest-first account client: passwordless email sign-in, optional Google/Apple OAuth, guest-save copy into a new cloud slot, cloud slot list/load/update/delete, optimistic stale-update conflict detection, and RLS schema. Corrected the Supabase SQL schema to match the client’s `cloud_saves` table contract.
- Added account setup/security documentation. Real account activation remains blocked only on the external Supabase project, provider/redirect setup, and public build environment values. Guest play remains available without this configuration.
- Updated implementation ledger and roadmap. Documentation-only commits followed the verified code head; final-head CI and manual mobile/desktop testing remain outstanding.
- PR #12 remains draft/unmerged. Main and deployed GitHub Pages remain unchanged.


## 2026-12-19 — Account backend hardening

- Added an owner-scoped cloud backup table with a database trigger that retains the five most recent previous versions for each save slot.
- Added non-destructive restore: the latest backup is copied into a new cloud slot; the existing slot and local guest save remain untouched.
- Added optimistic concurrency enforcement to cloud updates using the exact last-seen updated_at value.
- Added an authenticated Supabase Edge Function for account deletion. Deleting an auth user cascades its cloud saves and backups; the local browser guest save is intentionally unaffected.
- Added account deletion and backup restore controls to the Account screen.
- Synchronized the canonical Supabase schema and timestamped migration, including policy cleanup for the earlier schema policy names.
- Added setup documentation for Supabase, provider redirects, GitHub Actions public environment values, and server-only deletion credentials.
- Corrected README links and roadmap/ledger status so account implementation is not confused with live activation.
- The latest previously verified combined code head passed 129/129 tests and production build. These later account-hardening changes still require a fresh latest-head CI run and live Supabase integration testing.
- No Supabase project credentials were added to the repository. Main and the deployed site remain untouched; PR #12 remains draft.


## 2026-12-19 — Full P1/account hardening verification

- GitHub Actions run `50473070702` on candidate code head `dfc425e949309b5a22d1f2a1f4a01f56be7bb42f` passed **129/129 tests**, zero failures, and Vite production build.
- The verified code includes all five P1 slices, optional SFX, guest-first auth/cloud slots, five-version remote backups, restore-as-new-slot, RLS, stale-update protection, and JWT-authenticated account deletion.
- Supabase live activation remains external: project creation, email/OAuth provider setup, redirect URLs, SQL migration application, Edge Function deployment, and public build variables.
- Updated phase ledger to record this verification. The documentation update triggers a final exact-head CI run; no further implementation changes are planned before the manual test and DeepSeek review gates.
- PR #12 remains draft/unmerged. Main and deployed Pages remain unchanged.


## 2026-12-19 — Final static review and warning diagnosis

- Investigated the remaining Node `punycode` deprecation warning with a temporary diagnostic run.
- Confirmed `npm ls punycode --all` returns an empty tree. The warning occurs during the external `actions/setup-node@v5` runtime setup/cleanup, not during Everrealm's npm install, tests, or Vite build. No app dependency was added to work around an external action warning.
- Removed the temporary diagnostic workflow step after identifying the source.
- Hardened cloud-save concurrency timestamps: both the canonical Supabase schema and versioned migration now set `updated_at` through a database trigger, so a client cannot choose or reuse its concurrency timestamp.
- Latest candidate head: `0d8a21e8a12b05a72f4ddbbc1e007fcba69dfa07`.
- Latest push run `50473565403` and pull-request run `50473568956`: both succeeded with **129/129 tests**, zero failures, and Vite production build.
- Build chunks remain below the 500 kB warning threshold: app 131.38 kB, React 142.92 kB, Supabase 232.72 kB, icons 14.93 kB.
- Remaining non-blocking warning is external to application dependencies and is not worth a blind workaround.
- Manual mobile/desktop browser testing and live Supabase integration remain outstanding. PR #12 remains draft/unmerged; main and deployed Pages remain untouched.
- Candidate is ready for DeepSeek's independent final code review, with a clear distinction between implemented code and external setup/manual verification.


## 2026-12-19 — DeepSeek final review remediation (verification pending)

- Reviewed DeepSeek's read-only audit against the exact reviewed commit `ed06bd496e4f15d82748e17b11137aabd32ada45`.
- Disconfirmed the reported v11–v16 migration blocker: `migrateSave` at that exact commit already accepts versions 1–16 and upgrades to v17. Keep a v16 regression fixture; do not patch a nonexistent guard defect.
- Fixed caller-controlled action energy: `act()` now derives costs from an engine-owned action map, preserving intentionally free actions while preventing `energy: 0` from bypassing training, sparring, work shifts, or other costed actions.
- Fixed partial NPC schedule migration by filling each missing time slot from generated defaults.
- Tightened save validation for catalog job salary, unknown weapon-condition keys, and relationship-map entries while preserving organization membership flags.
- Prevented paying a supplier-contract fee when the current unit cost is already at the minimum and no discount can be delivered.
- Added five regression tests covering these cases.
- Changes committed to `release/p0-integrity-candidate`; latest remediation commit `942496e92b3ca025439bfa1ecc996c1ef742b55e`.
- Fresh CI has not yet been observed for this commit. Do not report the new tests or production build as passing until GitHub Actions validates this exact head.
- Main and deployed Pages remain untouched; PR #12 remains draft/unmerged.


## 2026-12-19 — Remediation CI passed

- Fixed the two regressions caught by the first remediation CI run: NPC schedule migration now preserves the schedule day field, and travel retains its existing 8-energy cost with matching UI availability checks.
- Latest candidate head: `ad276ef7c375329d5c87957dddf10b3a03bbab1b`.
- Push validation run `50474407546` and PR validation run `50474412099` both completed successfully: **134/134 tests passed, 0 failures; Vite production build passed**.
- The non-fatal Node `punycode` deprecation warning still appears in the external Actions runtime; it is not a project dependency (`npm ls punycode --all` was empty on the prior diagnostic run).
- Main and deployed Pages remain untouched. PR #12 remains open draft and unmerged. Manual browser and live Supabase tests remain outstanding.


## 2026-12-19 — Exact documentation-head verification

- Documentation-updated candidate head `c13071ea21fb88abcbd9e679dee2bcb7042955fe` passed push run `50474466657` and PR run `50474468835`.
- Both runs completed successfully: **134/134 tests passed, zero failures, and Vite production build passed**.
- The DeepSeek remediation is verified at code head `ad276ef7c375329d5c87957dddf10b3a03bbab1b`; this documentation-only head also passed the same checks.
- Manual desktop/iPhone browser testing and live Supabase integration remain outstanding. PR #12 remains draft/unmerged; main and deployed Pages remain untouched.
