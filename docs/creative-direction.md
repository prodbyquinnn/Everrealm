# Everrealm — Creative Direction & Core Systems Specification

**Authority:** Quinn, Creator / Owner / Creative Director  
**Implementation lead:** ChatGPT  
**Status:** Approved direction; detailed mechanics require iterative implementation and balancing.

## Core fantasy
Everrealm is an anime-inspired reincarnation fantasy life simulator set inside **The Sovereign of Shadows**. The player should feel transported into a living fantasy world, not presented with a conventional management dashboard. Magic, swordsmanship, personal growth, adventures, relationships, family, wealth, and legacy are central.

The player is the protagonist of an optional personal life story. They may pursue a quiet life, mastery, a trading empire, family, exploration, or a combination. No single route is mandatory.

## 1. Magic and swordsmanship first
- Magic and swordsmanship are primary gameplay pillars, not small side activities.
- Training includes disciplines, instructors, practice methods, techniques, aptitude, mastery, equipment, and meaningful progression.
- Combat power depends on attributes, skill, technique, experience, compatibility, preparation, condition, and equipment.
- The established F–SS magic ranking framework is a canon anchor. Do not replace it or assign unapproved canon characters new ranks.
- The world's highest level must be difficult but achievable through sustained effort, risk, time, knowledge, resources, and milestones.
- Sword styles, schools, teachers, tournaments, expeditions, and discoveries may be added as compatible game lore, labeled accordingly until approved.

## 2. Deep business, assets, and wealth
Business ownership must be a real simulation, not a button that generates passive money. Future models should account for:
- Startup capital, ownership shares, legal standing, licenses, premises, equipment, inventory, suppliers, contracts, and working capital.
- Revenue, wages, rent, maintenance, fees where established, logistics, spoilage/loss, debt obligations, and operating costs.
- Hiring, training, retention, management quality, employee morale, delegation, and succession.
- Demand, pricing, customer reputation, competitors, market changes, supply shocks, and business risk.
- Accounting statements, cash flow, profit/loss, assets, liabilities, net worth, and liquidity.
- Property, workshops, shops, farms, transport, equipment, investments, and other assets with upkeep and resale value.
- Saving, reinvestment, diversification, debt, and long-term compounding.

Good planning and sound investments can eventually create millionaires and, exceptionally, billionaires. Poor spending, over-leverage, neglected maintenance, luxury purchases, and unsustainable generosity can weaken long-term finances. No guaranteed route to extreme wealth and no arbitrary hard cap. All money uses manhwa currency and purchasing-power rules; ledgers must be auditable.

## 3. Bloodlines, traits, and inheritance
- Each character has an individual genome/heritage profile made from fictional, non-real-world traits.
- Inherited traits may pass down, combine, vary, remain dormant, or disappear across generations.
- Traits have rarity, expression strength, compatibility, inheritance behavior, and possible trade-offs.
- Training improves learned abilities and condition; it does not magically rewrite inherited DNA. Any heritable adaptation must be explicitly fictional, limited, and balanced.
- Family choices, lineage records, partnerships, and generational outcomes create strategic and narrative consequences.
- No single trait guarantees victory; NPC profiles must vary individually.
- Keep this system fictional and avoid real-world eugenics concepts, racial hierarchy, or claims about human genetic superiority.

## 4. Generational legacy and reincarnation
- A character's life follows the world's established lifespan rules, with supported legacy transitions.
- Successors may inherit assets, responsibilities, relationships, debts, businesses, reputation, and lineage traits under defined rules.
- Inheritance includes obligations and possible disputes, not only rewards.
- Reincarnation may carry selected continuity hooks but cannot be a free reset that erases consequences.
- Extreme wealth or power is difficult but achievable over a well-played lineage.

## 5. Optional personal storyline
- A procedurally supported personal storyline runs alongside the wider world.
- Stories emerge from background, choices, skills, relationships, location, faction standing, successes, and failures.
- The storyline is optional and never forces one route.
- Decisions can create beneficial, difficult, or mixed outcomes with persistent consequences.
- Canon story beats remain protected unless an explicit alternate-history mode is approved.

## 6. Living timeline and chronicle
- Track years, seasons, months, and days with a consistent simulation clock.
- Record personal, family, business, regional, kingdom-level, and canon events.
- Chronicle entries should include dates, scope, involved characters, causes, and consequences where known.
- Time advancement processes systems in a stable, documented order.
- NPCs, markets, businesses, training, relationships, aging, and story events respond to time.
- Canon timeline entries and player-created alternate-history entries remain distinguishable.

## Difficulty and fairness
- Billionaire status and becoming the strongest creature are rare long-term achievements, not quick unlocks.
- Neither is impossible. Both require planning, time, resources, risk, and opportunity.
- Ordinary lives remain rich and viable.
- Explain major costs, risks, and consequences before commitment where practical.
- Difficulty comes from interconnected systems, not grind for its own sake.

## Development order
1. Reframe the core loop around fantasy identity, magic, swordsmanship, training, and immersion.
2. Establish character attributes, disciplines, techniques, and progression gates.
3. Build a deterministic, auditable economy and personal asset ledger.
4. Expand business operations, property, investment, and market simulation.
5. Build lineage, inheritance, and fictional trait inheritance.
6. Add optional personal story arcs and branching consequences.
7. Expand the chronicle into a full world timeline.
8. Integrate, balance, test, and release in vertical slices.

## Acceptance standards
Every system needs a defined state model, meaningful choices and consequences, validation, automated tests, documented balance assumptions and limitations, integration with time/chronicle/persistence where applicable, and an honest status: New, Implemented, Tested, Incomplete, or Later.


## 7. Playable races, peoples, and ancestry
- The player's first character receives a randomly generated race/people identity at birth/creation. Initial race selection is a world-generation outcome, not a reroll shop or guaranteed rare option.
- Race identities must be grounded in confirmed manhwa canon. Additional peoples created for Everrealm must be labeled compatible expansion or pending approval; never silently contradict canon or invent the remaining kingdom identities.
- Different peoples may have distinct, balanced fantastical attributes, affinities, senses, environmental adaptations, cultural backgrounds, and social experiences. Each advantage has context, limits, and meaningful trade-offs; no race is universally superior.
- Race is distinct from individual heritage traits, learned skills, culture, nationality, class, and social status. Characters within one race still have individual variation.
- Regions and kingdoms may have different population distributions and communities. Exploration, travel, local relationships, and family formation allow players to encounter peoples beyond their starting region.
- Children may inherit a race identity and a blend/variation of fictional ancestral traits from their parents. Outcomes use transparent, testable inheritance rules with variation and uncertainty; no single parent combination guarantees a chosen result unless canon establishes it.
- The player may continue as a child in the next generation, taking over that child's life when the generational transition is available. The prior character's story, assets, relationships, reputation, and obligations persist as family legacy rather than being erased.
- Race/ancestry remains fictional worldbuilding. Do not map fantasy peoples to real-world ethnic groups or use real-world racial hierarchy/eugenics concepts.

## 8. Nobility, titles, and social mobility
- Initial birth into nobility is rare and randomly generated according to the world, family, region, and social structure. Most starts should not be noble.
- Nobility is a persistent social/legal status with duties, privileges, obligations, reputation, political exposure, and possible financial responsibilities, not a free stat bonus.
- A player may rise through exceptional merit. Major accomplishments can earn recognition from a ruler or other legitimate authority, potentially resulting in a bestowed title. The accomplishment, authority, title, jurisdiction, duties, and consequences must be recorded in the chronicle.
- A ruler may exceptionally offer marriage into a royal or noble family after a major accomplishment and meaningful relationship/political context. This is a rare, earned story possibility, never an automatic reward or purchasable shortcut.
- Marriage offers are player choices. Acceptance may create family, alliance, succession, public-reputation, and political consequences; declining remains valid without arbitrary punishment.
- Inherited nobility, bestowed titles, royal marriage, and wealth are separate systems. Wealth alone does not automatically confer noble rank, and a title does not automatically make the character wealthy or politically secure.
- Noble houses, succession rules, title names, and kingdom-specific legal customs must respect confirmed manhwa canon. Unconfirmed details stay pending or are introduced only as clearly labeled compatible expansion.
- Family and marriage mechanics are non-explicit and follow the world's established adulthood rules.
