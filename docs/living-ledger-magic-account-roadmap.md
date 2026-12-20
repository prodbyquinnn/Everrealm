# Everrealm — New Core Systems & Living Ledger Specification
Status: Creative Director approved direction; implementation pending
Date: 2026-12-20

This document records the next major systems requested for Everrealm. These are design targets, not claims that the features are already implemented. All provisional values must be tested and tuned during development.

## Priority additions to the roadmap

1. In-game account creation, authentication, and player save ownership.
2. Multi-school magic system and spell progression.
3. Endgame player-created spell crafting.
4. The Living Ledger regional economy.
5. Kingdom Treasury Stress & Consequence model, integrated with economy shocks.
6. Kingdom/world expansion and integration with existing gameplay.
7. QA, balancing, migration safety, and mobile/desktop UX.

## Account creation and player accounts

The game needs an account creation/login experience accessible from inside the game. Players should be able to register, sign in, sign out, and recover access where the chosen auth provider supports it. Player saves and progression must be associated with the correct account and protected from cross-account access.

Requirements:
- Clear create-account and login screens, plus guest/demo play only if it can be safely migrated into an account.
- Secure authentication using a reputable provider/platform; never store plaintext passwords in game data.
- Account-owned saves, character slots, and future cloud-save support.
- Loading, error, logout, session-expiry, and recovery states.
- Server-side authorization and validation before any future multiplayer/server-ready persistence.
- Preserve local prototype saves and plan a safe migration path.
- Test new user, returning user, invalid credentials, session expiry, logout, save ownership, and account isolation.

## Magic schools and spells

Release target: 12 distinct magic types/schools, each with approximately 6–11 authored spells (72–132 spells total).

Each school should have:
- A distinctive fantasy identity, visual/audio feedback, strengths, weaknesses, and practical use cases.
- A progression path compatible with Everrealm's F–SS magic rank framework.
- Spell requirements, costs, effects, cooldowns or action/time costs as appropriate, and balance constraints.
- Ways to learn spells through training, mentors, research, quests, discoveries, or other world systems.
- Clear distinction between school mastery, individual spell mastery, and official magic rank.
- Interactions with combat, exploration, crafting, NPCs, dungeons, and regional world content where appropriate.

The 12 schools and spell catalog are to be designed and approved before full content implementation. Spell counts are release targets, not a requirement to rush placeholder spells into the game.

## Player-created magic / spell crafting

At the highest magic rank (SS), qualified players unlock the ability to create original spells through a dedicated Magic Creation system.

Design goals:
- Treat spell creation as a major endgame achievement, not a free unlimited spell editor.
- Let players define a spell's school/affinity, effect family, target or area, delivery form, range, duration, utility, and visual identity within supported templates.
- Use a power budget and rules-based validation to prevent impossible or exploitative combinations.
- Require experimentation, research, rare materials, mana crystals, time, and/or mentor or dungeon discoveries according to spell complexity.
- Generated spells receive a unique name and a structured blueprint; custom effects must use approved engine components, not arbitrary executable code.
- Support testing, revision, mastery, and save persistence.
- Include balance caps, resource costs, PvP/multiplayer safety if those modes are added, and QA coverage.
- Start with a constrained modular spell-building prototype, then expand only after core authored spells are stable.

## The Living Ledger — simulation-driven economy

Core principle: prices are not fixed shop values. They emerge from a simulated world where the player is one buyer, seller, borrower, employer, and trader among NPCs.

### Regional markets
- Target: approximately 25 goods across five tiers/categories: food, materials, tools, luxuries, and mana goods.
- Each of the 12 kingdoms tracks supply and demand for each good.
- Target price formula: base price × (demand ÷ supply)^0.6.
- Clamp prices to 0.25×–4× base price.
- Monthly price movement is capped at 10% to avoid wild oscillation.
- Market depth: each additional unit traded changes effective supply/demand and price.
- Buy/sell spread target: 20–30%, adjusted by region, market depth, risk, and access.
- Ensure scarcity, logistics, spoilage, and trade routes matter without creating tedious micro-management.

### Mana as a commodity
- Mana crystals are tradable goods used to power enchanted tools, magical services, and mage labor.
- Mage wages scale with F–SS rank but remain capped by local demand.
- A glut of low-rank mages can depress wages; scarce high-rank specialists can command premiums without guaranteeing limitless income.
- Mana goods should connect to magic progression, crafting, dungeon loot, and regional trade.

### Coinage, fineness, and debasement
- Denominations remain fixed: 5 bronze = 1 silver; 100 silver = 1 gold.
- Each kingdom's mint tracks metal purity/fineness and confidence in its currency.
- Foreign coin trades by estimated metal value, with exchange-rate drift, fees, and uncertainty where appropriate.
- Debasement is a last-resort response, not routine background randomness.
- It becomes eligible only when Treasury Stress is high (provisional threshold 80/100) AND the kingdom's treasury is nearly depleted AND the kingdom has no reasonable lower-impact recovery option.
- Natural baseline should keep stress low; absent severe crisis, debasement should be exceptionally rare, perhaps once in several generations (provisional).
- Players receive understandable clues through rumors, notices, merchants, and chronicle/news entries before or during major currency changes.

### Credit and lending
- Credit terms depend on borrower assets, reputation, repayment history, lender liquidity, and kingdom stability.
- Interest and available credit respond to market conditions rather than fixed universal rates.
- Default can trigger collateral seizure, reputation loss, reduced access to future credit, legal consequences, and where appropriate debts passing to heirs.
- Lenders and NPC merchants should have budgets, risk limits, and records to prevent infinite-credit exploits.

### Shocks and world events
- Seeded kingdom/year events can include harvest outcomes, disease, blockades, war, route disruption, and other economic shocks.
- Dungeon breaks can flood a region with monster materials, sharply lowering their price while disrupting safety, trade, and other goods.
- Events must have causal links, regional scope, readable explanations, and persistence in the chronicle.
- Seeded randomness should remain deterministic and reproducible for tests and future server-side simulation.

### Economic sinks and anti-exploit friction
- Add relevant rent, upkeep, taxes, tithes, spoilage, repairs, transport, tolls, and credit costs.
- Use market depth and trade spreads to prevent infinite buy/sell loops.
- Prevent repeated trade between markets from creating guaranteed profit without risk, capital, time, route access, or market impact.
- Avoid punitive surprise fees; communicate costs and risks in the UI.

### Time and settlement
- Markets update on monthly ticks.
- Yearly settlement can calculate income, upkeep, tax, and interest.
- Use seeded randomness per kingdom and year.
- Keep simulation efficient, auditable, deterministic, and structured for possible server authority later.
- Show players readable market summaries, trends, rumors, and ledger entries without exposing every hidden simulation variable.

### Provisional starting calibration
- 1 bronze ≈ a cheap meal.
- Laborer earns approximately 2 bronze/day, around 1.2 gold/year, and lives close to upkeep/break-even.
- Craftsman earns approximately 3 gold/year.
- A house costs tens of gold.
- Commoners should roughly break even; sustainable wealth should come from capital, trade, business, skilled work, and timing rather than repeated action clicks.
- These are balance targets to validate through simulation and playtesting, not final fixed values.

## Treasury Stress & Consequence model

Each kingdom receives a hidden Treasury Stress meter from 0–100. It rises from severe disruption and fiscal pressure, then gradually declines over years as conditions stabilize. The meter is a world simulation variable, not a direct player-facing score.

### Player-caused and world-caused consequences
- Rampage/destruction: damage farms, mills, roads, and local productive assets; reduce supply, raise local prices, increase route danger premiums, and make caravans avoid the region.
- Killing a merchant: freeze or disrupt their trade routes and loans, create scarcity, tighten credit, and potentially trigger guild embargoes, reputation loss, or bounty/legal consequences.
- Killing a royal: trigger succession uncertainty, disrupted treasury access, possible neighboring intervention, and a large but not automatic stress increase. A regent facing severe war/fiscal pressure may later consider debasement if all eligibility conditions are met.
- Natural shocks such as war or harvest failure add stress in proportion to severity.
- Player-caused chaos should produce risk and persistent consequences; it must not be a reliable free-profit strategy.

### Suggested provisional rules
- Stress range: 0–100.
- Debasement threshold: stress >= 80.
- Debasement also requires treasury funds to be critically low and recovery options to be exhausted.
- Stress recovery: gradual annual reduction during stable periods, tuned through simulation.
- Ordinary peaceful baseline: stress remains low.
- Severe player actions can create major spikes; consequences should be regional and persistent, not instantly erased.
- All numeric stress gains, decay rates, treasury thresholds, and event frequencies remain provisional until balance tests.

### Player-facing fairness and feedback
- Communicate causal chains through rumors, merchant reports, guild notices, royal proclamations, and chronicle entries.
- Example: “Merchants whisper the new regent is clipping the silver.”
- Provide warning signs and opportunities to respond, while preserving uncertainty about hidden political/economic variables.
- Player-caused instability can increase the world's reaction to the player, including bounties, embargoes, shunning, and stronger scrutiny of suspicious profit.

## Implementation and acceptance approach

- Design data structures and formulas first; avoid immediately building the full simulation in one oversized change.
- Implement in layers: market goods/regions, supply-demand pricing, monthly ticks, NPC economic actors, mana market, coin fineness, credit, shocks, Treasury Stress, then UI and balancing.
- Build deterministic unit tests for pricing clamps, monthly movement cap, market depth, seeded shocks, debasement eligibility, stress recovery, credit/default, save migration, and exploit prevention.
- Add simulation tests across multiple kingdoms and many in-game years; inspect inflation, scarcity, wealth inequality, commoner survival, and player profit paths.
- Keep existing save compatibility and document schema migrations.
- Review and playtest each milestone before expanding scope.
