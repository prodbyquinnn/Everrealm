export const trainingInstructors = [
  {id:"sera-lume",name:"Sera Lume",title:"Mana-control instructor",track:"magic",focus:"control",location:"Vaeldorn",fee:4,quality:2,style:"Patient demonstrations and precise repetition",loreStatus:"compatible-expansion"},
  {id:"ilyan-voss",name:"Ilyan Voss",title:"Sword-form instructor",track:"swordsmanship",focus:"technique",location:"Vaeldorn",fee:5,quality:2,style:"Measured forms, guard transitions, and correction",loreStatus:"compatible-expansion"},
  {id:"tavian-orrel",name:"Tavian Orrel",title:"Mana-theory lecturer",track:"magic",focus:"theory",location:"Highward Terrace",fee:7,quality:3,style:"Structured lessons and applied mana principles",loreStatus:"compatible-expansion"},
  {id:"mara-thorne",name:"Mara Thorne",title:"Footwork coach",track:"swordsmanship",focus:"footwork",location:"Highward Terrace",fee:6,quality:3,style:"Distance, balance, and movement drills",loreStatus:"compatible-expansion"}
];

export const swordStyles = [
 {id:"balanced-form",name:"Balanced Form",description:"A measured foundation built around guard, timing, and adaptable movement.",bonus:0,loreStatus:"compatible-expansion"},
 {id:"duelist-line",name:"Duelist Line",description:"A precise style that rewards clean technique and controlled distance.",bonus:2,loreStatus:"compatible-expansion"},
 {id:"guardian-stance",name:"Guardian Stance",description:"A defensive style focused on stability, patience, and protecting space.",bonus:1,loreStatus:"compatible-expansion"}
];
export const weaponCatalog = [
 {id:"practice-sword",name:"Practice Sword",weaponClass:"sword",description:"A balanced training blade for learning foundational forms.",price:0,power:1,speed:1,combatScore:{powerWeight:1.5,speedWeight:0.5},durability:100,repairCost:1,proficiencyKey:"practiceSword",loreStatus:"compatible-expansion"},
 {id:"training-spear",name:"Training Spear",weaponClass:"spear",description:"A measured reach weapon suited to spacing and controlled thrust drills.",price:85,power:2,speed:0,combatScore:{powerWeight:1.5,speedWeight:0.5},durability:95,repairCost:2,proficiencyKey:"spear",loreStatus:"compatible-expansion"},
 {id:"apprentice-dagger",name:"Apprentice Dagger",weaponClass:"dagger",description:"A light practice weapon that rewards timing and quick exchanges.",price:45,power:1,speed:2,combatScore:{powerWeight:1.5,speedWeight:0.5},durability:85,repairCost:1,proficiencyKey:"dagger",loreStatus:"compatible-expansion"},
 {id:"mana-focus-staff",name:"Mana Focus Staff",weaponClass:"staff",description:"A training staff that supports controlled magical focus and measured movement.",price:110,power:1,speed:0,combatScore:{powerWeight:1.5,speedWeight:0.5},durability:90,repairCost:2,proficiencyKey:"staff",loreStatus:"compatible-expansion"},
 {id:"training-greatsword",name:"Training Greatsword",weaponClass:"greatsword",description:"A heavier practice weapon that emphasizes commitment and balance.",price:160,power:3,speed:-1,combatScore:{powerWeight:1.5,speedWeight:0.5},durability:100,repairCost:3,proficiencyKey:"greatsword",loreStatus:"compatible-expansion"}
];
export const sparringOpponents = [
 {id:"academy-initiate",name:"Academy Initiate",challenge:7,description:"A beginner partner who tests fundamentals.",loreStatus:"compatible-expansion"},
 {id:"yard-veteran",name:"Training Yard Veteran",challenge:15,description:"An experienced practice partner who punishes careless technique.",loreStatus:"compatible-expansion"},
 {id:"senior-duelist",name:"Senior Duelist",challenge:25,description:"A demanding opponent for students with a reliable foundation.",loreStatus:"compatible-expansion"}
];

export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export const locations = [
  {
    "id": "vaeldorn",
    "name": "Vaeldorn",
    "region": "Kingdom of Vaeldorn",
    "description": "The kingdom that houses the Shadow Dominion's principal base. Its capital district is a crossroads of noble estates, guild commerce, and old streets.",
    "cost": 0,
    "unlocked": true,
    "loreStatus": "canon-anchor"
  },
  {
    "id": "copperrow",
    "name": "Copperrow",
    "region": "Vaeldorn",
    "description": "A busy artisan quarter of smithies, instrument makers, repairers, and family workshops. Its guild lanes are known for practical engineering.",
    "cost": 4,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "bellmarket",
    "name": "Bellmarket",
    "region": "Vaeldorn",
    "description": "A covered market district where merchants, food sellers, bookstalls, and traveling factors trade beneath a row of old bronze bells.",
    "cost": 3,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "westmere",
    "name": "Westmere",
    "region": "Vaeldorn",
    "description": "A quiet riverside ward with ferries, public gardens, modest homes, and neighborhood gatherings.",
    "cost": 5,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "gloamwood",
    "name": "Gloamwood Edge",
    "region": "Vaeldorn",
    "description": "A managed woodland on the kingdom's outskirts. Herb gatherers, foresters, and surveyors share its marked paths.",
    "cost": 8,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "highward",
    "name": "Highward Terrace",
    "region": "Vaeldorn",
    "description": "A hillside district of libraries, lecture halls, observatories, and private tutors.",
    "cost": 6,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "stonewake",
    "name": "Stonewake Crossing",
    "region": "Vaeldorn",
    "description": "A fortified road-and-river crossing serving caravan traffic, freight yards, inns, and regional couriers.",
    "cost": 10,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "kizuana-road",
    "name": "Kizuana Road",
    "region": "Vaeldorn",
    "description": "A maintained route through quiet countryside, with wayhouses and roadside shrines.",
    "cost": 7,
    "unlocked": false,
    "loreStatus": "compatible-expansion"
  }
];
export const locationDiscoveries = [
 {id:"vaeldorn-bell-tower",locationId:"vaeldorn",name:"Old Bell Tower Overlook",description:"A quiet overlook above the old civic bells, with a clear view across Vaeldorn's rooftops.",loreStatus:"compatible-expansion"},
 {id:"vaeldorn-guild-courtyard",locationId:"vaeldorn",name:"Guild Courtyard",description:"A public courtyard where notices, apprentices, and visiting traders cross paths.",loreStatus:"compatible-expansion"},
 {id:"copperrow-artisan-exchange",locationId:"copperrow",name:"Artisan Exchange",description:"A lane of small workshops where craftspeople compare tools and practical techniques.",loreStatus:"compatible-expansion"},
 {id:"copperrow-foundry-lane",locationId:"copperrow",name:"Foundry Lane",description:"A working street lined with metal shops, repair benches, and delivery yards.",loreStatus:"compatible-expansion"},
 {id:"bellmarket-factor-arcade",locationId:"bellmarket",name:"Factor's Arcade",description:"A covered passage where merchants post offers and arrange ordinary trade.",loreStatus:"compatible-expansion"},
 {id:"bellmarket-old-bell-stalls",locationId:"bellmarket",name:"Old Bell Stalls",description:"A familiar row of market stalls beneath weathered bronze bells.",loreStatus:"compatible-expansion"},
 {id:"westmere-ferry-landing",locationId:"westmere",name:"Riverside Ferry Landing",description:"A modest landing where ferrymen share river conditions and local route knowledge.",loreStatus:"compatible-expansion"},
 {id:"westmere-garden-walk",locationId:"westmere",name:"Community Garden Walk",description:"A public garden path maintained by local growers and volunteers.",loreStatus:"compatible-expansion"},
 {id:"gloamwood-surveyor-cairns",locationId:"gloamwood",name:"Surveyor's Cairns",description:"A sequence of practical trail markers used to keep woodland paths legible.",loreStatus:"compatible-expansion"},
 {id:"gloamwood-herbal-clearing",locationId:"gloamwood",name:"Herbalist's Clearing",description:"A small managed clearing where gatherers identify common plants and maintain seed beds.",loreStatus:"compatible-expansion"},
 {id:"highward-observatory-steps",locationId:"highward",name:"Observatory Steps",description:"A public approach to the district's study quarter, with a broad view of the hillside.",loreStatus:"compatible-expansion"},
 {id:"highward-lecture-courtyard",locationId:"highward",name:"Lecture Hall Courtyard",description:"A shared outdoor space where students discuss lessons between sessions.",loreStatus:"compatible-expansion"},
 {id:"stonewake-caravan-yard",locationId:"stonewake",name:"Caravan Yard",description:"A busy staging yard where carriers prepare wagons and compare road reports.",loreStatus:"compatible-expansion"},
 {id:"stonewake-river-lock",locationId:"stonewake",name:"River Lock Walk",description:"A maintained walkway beside the crossing's working river infrastructure.",loreStatus:"compatible-expansion"},
 {id:"kizuana-wayhouse-shrine",locationId:"kizuana-road",name:"Roadside Wayhouse",description:"A simple wayhouse where travelers can rest and exchange route information.",loreStatus:"compatible-expansion"},
 {id:"kizuana-mile-marker",locationId:"kizuana-road",name:"Old Road Marker",description:"A weathered marker that helps travelers orient themselves along the maintained road.",loreStatus:"compatible-expansion"}
];

export const locationRoutes = [
 {id:"route-vaeldorn-copperrow",from:"vaeldorn",to:"copperrow",name:"Artisan Road"},
 {id:"route-vaeldorn-bellmarket",from:"vaeldorn",to:"bellmarket",name:"Market Way"},
 {id:"route-vaeldorn-westmere",from:"vaeldorn",to:"westmere",name:"Riverside Walk"},
 {id:"route-vaeldorn-highward",from:"vaeldorn",to:"highward",name:"Highward Steps"},
 {id:"route-vaeldorn-kizuana",from:"vaeldorn",to:"kizuana-road",name:"Kizuana Road"},
 {id:"route-bellmarket-stonewake",from:"bellmarket",to:"stonewake",name:"Carrier's Track"},
 {id:"route-westmere-gloamwood",from:"westmere",to:"gloamwood",name:"Woodland Path"},
 {id:"route-stonewake-kizuana",from:"stonewake",to:"kizuana-road",name:"Wayfarer's Road"}
];

export const courses = [
  {
    "id": "foundations",
    "name": "Foundations of Learning",
    "school": "Highward Public Lecture Hall",
    "cost": 8,
    "skill": "knowledge",
    "difficulty": 1,
    "months": 3,
    "credential": "Foundation Certificate"
  },
  {
    "id": "arcane",
    "name": "Principles of Mana",
    "school": "Highward Studies House",
    "cost": 14,
    "skill": "magic",
    "difficulty": 2,
    "months": 4,
    "credential": "Mana Studies Certificate"
  },
  {
    "id": "commerce",
    "name": "Commerce & Ledgers",
    "school": "Bellmarket Factors' Hall",
    "cost": 10,
    "skill": "business",
    "difficulty": 1,
    "months": 3,
    "credential": "Trade Certificate"
  },
  {
    "id": "herbal",
    "name": "Practical Herbcraft",
    "school": "Westmere Garden Society",
    "cost": 9,
    "skill": "craft",
    "difficulty": 1,
    "months": 3,
    "credential": "Herbcraft Badge"
  },
  {
    "id": "cartography",
    "name": "Surveying Roads & Holdings",
    "school": "Stonewake Survey Office",
    "cost": 12,
    "skill": "exploration",
    "difficulty": 2,
    "months": 4,
    "credential": "Surveyor Certificate"
  },
  {
    "id": "socialcraft",
    "name": "Civic Stewardship",
    "school": "Vaeldorn Community Hall",
    "cost": 11,
    "skill": "social",
    "difficulty": 2,
    "months": 3,
    "credential": "Community Steward Mark"
  },
  {
    "id": "warding",
    "name": "Practical Warding",
    "school": "Highward Applied Studies Room",
    "cost": 16,
    "skill": "magic",
    "difficulty": 3,
    "months": 4,
    "credential": "Warding Certificate"
  },
  {
    "id": "artisan",
    "name": "Workshop Craftsmanship",
    "school": "Copperrow Artisans' Exchange",
    "cost": 13,
    "skill": "craft",
    "difficulty": 2,
    "months": 3,
    "credential": "Craftworker License"
  }
];
export const jobs = [
  {
    "id": "market-helper",
    "title": "Market Assistant",
    "employer": "Bellmarket Cooperative",
    "workplace": "Bellmarket",
    "salary": 7,
    "skill": "business",
    "required": 0,
    "experience": 1
  },
  {
    "id": "library-aide",
    "title": "Archive Assistant",
    "employer": "Highward Reading Rooms",
    "workplace": "Highward Terrace",
    "salary": 8,
    "skill": "knowledge",
    "required": 2,
    "experience": 1
  },
  {
    "id": "apprentice-arcanist",
    "title": "Mana Studies Apprentice",
    "employer": "Highward Studies House",
    "workplace": "Highward Terrace",
    "salary": 11,
    "skill": "magic",
    "required": 3,
    "experience": 2
  },
  {
    "id": "guild-accountant",
    "title": "Junior Ledgerkeeper",
    "employer": "Vaeldorn Factors' Association",
    "workplace": "Vaeldorn",
    "salary": 12,
    "skill": "business",
    "required": 4,
    "experience": 3
  },
  {
    "id": "herb-gatherer",
    "title": "Herb Gatherer",
    "employer": "Westmere Garden Society",
    "workplace": "Westmere",
    "salary": 8,
    "skill": "craft",
    "required": 1,
    "experience": 1
  },
  {
    "id": "caravan-scout",
    "title": "Caravan Route Assistant",
    "employer": "Stonewake Carriers",
    "workplace": "Stonewake Crossing",
    "salary": 10,
    "skill": "exploration",
    "required": 2,
    "experience": 2
  },
  {
    "id": "community-guide",
    "title": "Community Guide",
    "employer": "Westmere Civic Hall",
    "workplace": "Westmere",
    "salary": 9,
    "skill": "social",
    "required": 2,
    "experience": 1
  },
  {
    "id": "spell-warder",
    "title": "Junior Warder",
    "employer": "Highward Warding Office",
    "workplace": "Highward Terrace",
    "salary": 13,
    "skill": "magic",
    "required": 5,
    "experience": 3
  }
];
export const spells = [
 {id:"spark",name:"Lantern Spark",discipline:"Light",cost:2,skill:1,description:"Create a steady glow for dark places."},
 {id:"mend",name:"Gentle Mend",discipline:"Restoration",cost:4,skill:2,description:"Ease fatigue and restore a little vitality."},
 {id:"whisper",name:"Wind Whisper",discipline:"Wind",cost:3,skill:3,description:"Carry a short message across a nearby room."},
 {id:"ward",name:"Traveler's Ward",discipline:"Protection",cost:6,skill:5,description:"A brief protective charm useful on the road."},
 {id:"seedling",name:"Greenwake",discipline:"Nature",cost:3,skill:2,description:"Encourage a seedling to sprout and strengthen a garden."},
 {id:"glimmer",name:"Glimmer Thread",discipline:"Light",cost:4,skill:3,description:"Trace a faint glowing line to mark a safe path."},
 {id:"stillwater",name:"Stillwater Focus",discipline:"Mind",cost:5,skill:4,description:"Quiet distractions and steady concentration for a short time."},
 {id:"warmth",name:"Hearthwarm",discipline:"Comfort",cost:3,skill:2,description:"Warm a small space and ease the chill of travel."}
];
export const npcSeed = [
  {
    "id": "mira-thorne",
    "householdId": "highward-collegiate-lodging",
    "name": "Mira Thorne",
    "age": 19,
    "job": "Apprentice physician",
    "goal": "Earn a place in a recognized healing house",
    "location": "Highward Terrace",
    "wealth": 46,
    "traits": [
      "Kind",
      "Driven"
    ],
    "relationship": 8,
    "skill": 3,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "rowan-vale",
    "name": "Rowan Vale",
    "age": 22,
    "job": "Market apprentice",
    "goal": "Open an independent provisions shop",
    "location": "Bellmarket",
    "wealth": 73,
    "traits": [
      "Practical",
      "Witty"
    ],
    "relationship": 3,
    "skill": 4,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "selene-arclight",
    "householdId": "highward-collegiate-lodging",
    "name": "Selene Arclight",
    "age": 20,
    "job": "Mana studies tutor",
    "goal": "Document a safe new mana exercise",
    "location": "Highward Terrace",
    "wealth": 112,
    "traits": [
      "Patient",
      "Curious"
    ],
    "relationship": 1,
    "skill": 8,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "tomas-reed",
    "householdId": "stonewake-wayfarers-lodge",
    "name": "Tomas Reed",
    "age": 28,
    "job": "Road watch officer",
    "goal": "Qualify for a senior watch post",
    "location": "Stonewake Crossing",
    "wealth": 58,
    "traits": [
      "Loyal",
      "Steady"
    ],
    "relationship": 0,
    "skill": 5,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "elira-moss",
    "name": "Elira Moss",
    "age": 24,
    "job": "Herb grower",
    "goal": "Establish a community healing garden",
    "location": "Westmere",
    "wealth": 89,
    "traits": [
      "Gentle",
      "Observant"
    ],
    "relationship": 0,
    "skill": 6,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "bastian-quill",
    "householdId": "stonewake-wayfarers-lodge",
    "name": "Bastian Quill",
    "age": 31,
    "job": "Caravan route planner",
    "goal": "Chart a safer western freight route",
    "location": "Stonewake Crossing",
    "wealth": 134,
    "traits": [
      "Bold",
      "Reliable"
    ],
    "relationship": 0,
    "skill": 7,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "nella-fen",
    "householdId": "highward-collegiate-lodging",
    "name": "Nella Fen",
    "age": 17,
    "job": "Lecture hall student",
    "goal": "Earn a study bursary",
    "location": "Highward Terrace",
    "wealth": 21,
    "traits": [
      "Bright",
      "Nervous"
    ],
    "relationship": 2,
    "skill": 2,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "orren-pike",
    "name": "Orren Pike",
    "age": 26,
    "job": "Workshop artisan",
    "goal": "Perfect a reliable compact lifting mechanism",
    "location": "Copperrow",
    "wealth": 76,
    "traits": [
      "Inventive",
      "Stubborn"
    ],
    "relationship": 0,
    "skill": 6,
    "loreStatus": "compatible-expansion"
  }
];
export const npcHouseholds = [
 {id:"highward-collegiate-lodging",name:"Highward Collegiate Lodging",type:"Shared residence",loreStatus:"compatible-expansion"},
 {id:"stonewake-wayfarers-lodge",name:"Stonewake Wayfarers' Lodge",type:"Shared residence",loreStatus:"compatible-expansion"}
];
export const organizations = [
  {
    "id": "highward-house",
    "name": "Highward Studies House",
    "type": "Education",
    "members": 18,
    "treasury": 420,
    "reputation": 60,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "factors-association",
    "name": "Vaeldorn Factors' Association",
    "type": "Trade",
    "members": 32,
    "treasury": 950,
    "reputation": 72,
    "loreStatus": "compatible-expansion"
  },
  {
    "id": "lantern-society",
    "name": "Lantern Society",
    "type": "Community",
    "members": 9,
    "treasury": 180,
    "reputation": 35,
    "loreStatus": "compatible-expansion"
  }
];
export const events = [
  {
    "id": "lost-purse",
    "title": "A purse beneath the market bells",
    "text": "You notice a small purse near a Bellmarket fountain. Its owner may still be nearby.",
    "choices": [
      {
        "label": "Ask around and return it",
        "effect": {
          "reputation": 3,
          "relationship": {"npcId":"rowan-vale","amount":1}
        },
        "result": "The grateful owner rewards your honesty with a kind word."
      },
      {
        "label": "Turn it in at the ward office",
        "effect": {
          "reputation": 2
        },
        "result": "The clerk records your good deed."
      }
    ]
  },
  {
    "id": "study-circle",
    "title": "An invitation to a Highward study circle",
    "text": "A few students invite you to join their evening study circle.",
    "choices": [
      {
        "label": "Join the study circle",
        "effect": {
          "knowledge": 2,
          "relationship": {"npcId":"nella-fen","amount":2},
          "energy": -8
        },
        "result": "You learn a useful technique and make new friends."
      },
      {
        "label": "Decline and rest",
        "effect": {
          "energy": 10
        },
        "result": "A peaceful evening restores your energy."
      }
    ]
  },
  {
    "id": "market-festival",
    "title": "Bellmarket's seasonal fair",
    "text": "The market lanes fill with music, food stalls, and visiting traders.",
    "choices": [
      {
        "label": "Help a merchant",
        "effect": {
          "business": 1,
          "money": 5,
          "reputation": 1
        },
        "result": "Your help earns a small wage and a good reputation."
      },
      {
        "label": "Enjoy the fair",
        "effect": {
          "relationship": {"npcId":"rowan-vale","amount":2},
          "energy": 4
        },
        "result": "You spend a cheerful evening among the townsfolk."
      }
    ]
  },
  {
    "id": "strange-glimmer",
    "title": "A glimmer along the old road",
    "text": "A faint magical light moves across a milestone outside the city ward.",
    "choices": [
      {
        "label": "Observe it carefully",
        "effect": {
          "magic": 2,
          "knowledge": 1,
          "energy": -5
        },
        "result": "You notice a pattern that strengthens your magical understanding."
      },
      {
        "label": "Ask a tutor about it",
        "effect": {
          "knowledge": 1,
          "relationship": {"npcId":"selene-arclight","amount":1}
        },
        "result": "A tutor explains the basics of the phenomenon."
      }
    ]
  },
  {
    "id": "guild-request",
    "title": "A factors' association delivery",
    "text": "A clerk needs a careful hand delivering a sealed parcel before dusk.",
    "choices": [
      {
        "label": "Take the delivery",
        "effect": {
          "money": 4,
          "business": 1,
          "reputation": 1
        },
        "result": "The parcel arrives safely. The association pays you and remembers your reliability."
      },
      {
        "label": "Recommend a local courier",
        "effect": {
          "social": 1,
          "relationship": {"npcId":"bastian-quill","amount":1}
        },
        "result": "You help a neighbor find work and build a little goodwill."
      }
    ]
  },
  {
    "id": "garden-volunteer",
    "title": "Westmere's garden needs tending",
    "text": "The community garden has seedlings ready, but a late frost threatens the beds.",
    "choices": [
      {
        "label": "Help protect the seedlings",
        "effect": {
          "craft": 1,
          "mood": 5,
          "relationship": {"npcId":"elira-moss","amount":1}
        },
        "result": "The garden survives the chill. The volunteers invite you back."
      },
      {
        "label": "Donate a few coins",
        "effect": {
          "money": -3,
          "reputation": 2
        },
        "result": "Your small donation buys covers and earns community respect."
      }
    ]
  },
  {
    "id": "academy-debate",
    "title": "A debate at Highward",
    "text": "Students debate whether magic should be taught as craft, study, or disciplined practice.",
    "choices": [
      {
        "label": "Share a thoughtful argument",
        "effect": {
          "knowledge": 1,
          "social": 1,
          "reputation": 2
        },
        "result": "Your balanced view earns attention and a new study invitation."
      },
      {
        "label": "Listen and take notes",
        "effect": {
          "knowledge": 2,
          "focus": 4
        },
        "result": "You learn from the exchange and sharpen your understanding."
      }
    ]
  },
  {
    "id": "neighbor-repair",
    "title": "A neighbor's damaged handcart",
    "text": "A neighbor's handcart axle has failed on the Copperrow road, leaving goods stranded.",
    "choices": [
      {
        "label": "Help repair the cart",
        "effect": {
          "craft": 1,
          "relationship": {"npcId":"orren-pike","amount":2}
        },
        "result": "The cart rolls again. The neighbor offers a future favor."
      },
      {
        "label": "Arrange a workshop repair",
        "effect": {
          "money": -2,
          "reputation": 1
        },
        "result": "A nearby artisan fixes it quickly, and the neighbor appreciates your help."
      }
    ]
  },
  {
    "id": "courtyard-conversation",
    "title": "A conversation in the old courtyard",
    "text": "A few Vaeldorn residents have gathered in a quiet courtyard to exchange local news and practical advice.",
    "choices": [
      {"label":"Join the discussion","effect":{"social":1,"knowledge":1,"mood":3},"result":"You trade useful ideas with your neighbors and leave with a better sense of the city."},
      {"label":"Offer refreshments","effect":{"money":-2,"relationship":{"npcId":"mira-thorne","amount":2},"reputation":1},"result":"Your small gesture makes the gathering warmer, and several residents remember your kindness."}
    ]
  },
];
