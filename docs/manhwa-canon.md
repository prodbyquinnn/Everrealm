# The Sovereign of Shadows — Everrealm Canon Reference

## Authority
The Sovereign of Shadows and its approved story bible are the source of truth for Everrealm. Everrealm is not a generic fantasy setting. It is the playable life-simulation layer built around the manhwa's universe.

This reference records only facts already established in the story bible available to the development team. Anything not recorded as confirmed remains pending Creative Director approval.

## Confirmed world anchors
- The setting contains 12 kingdoms.
- The world has a late-medieval foundation with advanced engineering.
- Approximately half the population has magic.
- Magic ranks run from F through SS.
- Legal adulthood begins at 16.
- Typical human lifespan is approximately 70–100 years.
- Known kingdom names include Vaeldorn, Dravak, and Noxhaven.
- Vaeldorn is the Shadow Dominion's main base and Riyu's place of residence.
- Fort Kizuana Estate and Vaeldorn Estate are distinct places.
- The Shadow Dominion is also referred to as the Dominion of Shadows.

## Confirmed character anchors
| Character | Established role / fact |
|---|---|
| Riyu Kizuana | Central protagonist; age 15 at the known Book Two opening |
| Tensora Kizuana | Riyu's younger brother; age 12 at the known Book Two opening |
| Nadia | Trusted Dominion administrator |
| Evelyne | Senior Dominion real-estate executive |
| Leo | Noble rival, not an enemy; has personal business and Dominion involvement |

## Economy reference
- 1 bronze = 1 story-economy reference unit.
- 5 bronze = 1 silver.
- 100 silver = 1 gold.
- 1 gold = 500 bronze.
- The approximate USD comparison is a worldbuilding convenience only. It must never be presented as a real-world exchange rate.
- Use the story's purchasing-power assumptions when balancing prices; do not import generic RPG gold economies.

## Worldbuilding and simulation rules
1. Canon characters must not be reduced to generic quest-givers. Their established roles, motivations, relationships, and continuity must shape their behavior.
2. The player may pursue a life outside Riyu's path. The world should still recognize major canon people, places, institutions, and events.
3. Canon events must be stored with timeline anchors. Player-created branches must be marked as alternate history.
4. Never invent the remaining kingdom names, academy details, borders, or chapter events to fill empty data. Keep them pending approval.
5. Do not overwrite approved story facts through procedural NPC simulation.
6. NPC simulation may add ordinary day-to-day behavior, but cannot silently change canon relationships, deaths, ages, political outcomes, or major story milestones.
7. Use canon-specific magic ranks, currency, legal adulthood, lifespan, and engineering limits throughout gameplay and balancing.

## Pending Creative Director approval
- Names and identities of the remaining nine kingdoms.
- Exact map, borders, capitals, and travel distances.
- Academy name, campus layout, curriculum, and term calendar.
- Confirmed starting schedules and relationship values for named characters.
- Chapter-by-chapter timeline anchors and selectable player entry points.
- Which canon characters may be directly playable versus NPC-only.
- Detailed racial qualities, regional distribution, and inheritance mechanics; the confirmed broad peoples list is humans, demons, elves, beastkin, dwarves, and other peoples as established in the world bible.
- Confirmed noble ranks, royal houses, title-granting authorities, marriage customs, and succession laws.

## Implementation note
The structured source of these anchors lives in `src/game/canon.js`. Gameplay catalogs should migrate to these shared records incrementally. Existing placeholder setting data is explicitly non-canon until replaced or approved.

## Vaeldorn regional expansion
Everrealm's opening playable area now centers on Vaeldorn, the confirmed kingdom and Shadow Dominion base. Copperrow, Bellmarket, Westmere, Gloamwood Edge, Highward Terrace, Stonewake Crossing, and Kizuana Road are original compatible additions created for the game. They are marked `compatible-expansion`, not presented as manhwa canon.

The opening region includes original supporting residents, local organizations, study houses, trade work, community activities, and regional events. These additions avoid rewriting established characters or major story events.

 
## Confirmed peoples and race-safety rules
- The world bible confirms humans, demons, elves, beastkin, dwarves, and other peoples. Detailed qualities, lifespans by people, regional population distributions, and inheritance rules are not fully specified and remain pending.
- No race is inherently evil. Peaceful demon communities must remain distinct from hostile factions.
- Everrealm may build balanced fictional differences and trade-offs as compatible game expansion, but must not map fictional peoples onto real-world ethnic groups or establish a universal racial hierarchy.
- Race identity is distinct from individual heritage traits, culture, nationality, class, and social status.
- Notion World Bible & Rules is the authoritative reference; check it before adding new canon-derived race, magic, kingdom, or social systems.
