export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export const locations = [
 {id:"asterfall",name:"Asterfall",region:"Crownlands",description:"A bustling academy city built around old magical towers.",cost:0,unlocked:true},
 {id:"greenhollow",name:"Greenhollow",region:"Verdant Reach",description:"A quiet forest settlement known for herbalists and craft guilds.",cost:12,unlocked:false},
 {id:"dawnport",name:"Dawnport",region:"Azure Coast",description:"A trade port where ambitious merchants and travelers gather.",cost:20,unlocked:false},
 {id:"emberpeak",name:"Emberpeak",region:"Ashen March",description:"A mountain enclave with rare minerals and a renowned spell forge.",cost:35,unlocked:false},
 {id:"moonmere",name:"Moonmere",region:"Silver Lakes",description:"A lakeside village with observatories, ferries, and quiet study houses.",cost:18,unlocked:false},
 {id:"stonebridge",name:"Stonebridge",region:"Western Marches",description:"A fortified crossing where caravan masters, craftspeople, and guards gather.",cost:24,unlocked:false},
 {id:"starfall",name:"Starfall Observatory",region:"High Aerie",description:"A high ridge observatory dedicated to celestial magic and navigation.",cost:42,unlocked:false},
 {id:"oldquarter",name:"The Old Quarter",region:"Asterfall",description:"A maze of workshops, small homes, hidden courtyards, and neighborhood stories.",cost:8,unlocked:false}
];
export const courses = [
 {id:"foundations",name:"Foundations of Learning",school:"Asterfall Academy",cost:8,skill:"knowledge",difficulty:1,months:3,credential:"Foundation Certificate"},
 {id:"arcane",name:"Arcane Theory",school:"Asterfall Academy",cost:14,skill:"magic",difficulty:2,months:4,credential:"Arcane Theory Certificate"},
 {id:"commerce",name:"Commerce & Ledgers",school:"Guildhall",cost:10,skill:"business",difficulty:1,months:3,credential:"Trade Certificate"},
 {id:"herbal",name:"Herbal Practice",school:"Greenhollow Conservatory",cost:9,skill:"craft",difficulty:1,months:3,credential:"Herbalist Badge"},
 {id:"cartography",name:"Cartography & Routes",school:"Moonmere House",cost:12,skill:"exploration",difficulty:2,months:4,credential:"Surveyor Certificate"},
 {id:"socialcraft",name:"Community Leadership",school:"Asterfall Academy",cost:11,skill:"social",difficulty:2,months:3,credential:"Community Steward Mark"},
 {id:"warding",name:"Practical Warding",school:"Emberpeak Spell Forge",cost:16,skill:"magic",difficulty:3,months:4,credential:"Warding Certificate"},
 {id:"artisan",name:"Artisan Workshop",school:"Stonebridge Guildhall",cost:13,skill:"craft",difficulty:2,months:3,credential:"Craftworker License"}
];
export const jobs = [
 {id:"market-helper",title:"Market Helper",employer:"Asterfall Market",salary:7,skill:"business",required:0,experience:1},
 {id:"library-aide",title:"Library Aide",employer:"Asterfall Academy",salary:8,skill:"knowledge",required:2,experience:1},
 {id:"apprentice-arcanist",title:"Arcane Apprentice",employer:"Tower of Seven",salary:11,skill:"magic",required:3,experience:2},
 {id:"guild-accountant",title:"Junior Ledgerkeeper",employer:"Merchants' Guild",salary:12,skill:"business",required:4,experience:3},
 {id:"herb-gatherer",title:"Herb Gatherer",employer:"Greenhollow Apothecary",salary:8,skill:"craft",required:1,experience:1},
 {id:"caravan-scout",title:"Caravan Scout",employer:"Stonebridge Caravans",salary:10,skill:"exploration",required:2,experience:2},
 {id:"community-guide",title:"Community Guide",employer:"Asterfall Welcome Hall",salary:9,skill:"social",required:2,experience:1},
 {id:"spell-warder",title:"Junior Warder",employer:"Emberpeak Spell Forge",salary:13,skill:"magic",required:5,experience:3}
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
 {id:"mira",name:"Mira Thorne",age:19,job:"Academy student",goal:"Become a healer",location:"Asterfall",wealth:46,traits:["Kind","Driven"],relationship:8,skill:3},
 {id:"rowan",name:"Rowan Vale",age:22,job:"Market apprentice",goal:"Open a shop",location:"Asterfall",wealth:73,traits:["Practical","Witty"],relationship:3,skill:4},
 {id:"selene",name:"Selene Arclight",age:20,job:"Arcane tutor",goal:"Discover a new spell",location:"Asterfall",wealth:112,traits:["Patient","Curious"],relationship:1,skill:8},
 {id:"tomas",name:"Tomas Reed",age:28,job:"Town guard",goal:"Earn a captain's badge",location:"Asterfall",wealth:58,traits:["Loyal","Steady"],relationship:0,skill:5},
 {id:"elira",name:"Elira Moss",age:24,job:"Greenhollow herbalist",goal:"Open a healing garden",location:"Greenhollow",wealth:89,traits:["Gentle","Observant"],relationship:0,skill:6},
 {id:"bastian",name:"Bastian Quill",age:31,job:"Caravan guide",goal:"Map a safe eastern route",location:"Stonebridge",wealth:134,traits:["Bold","Reliable"],relationship:0,skill:7},
 {id:"nella",name:"Nella Fen",age:17,job:"Academy apprentice",goal:"Earn a scholarship",location:"Asterfall",wealth:21,traits:["Bright","Nervous"],relationship:2,skill:2},
 {id:"orren",name:"Orren Pike",age:26,job:"Workshop artisan",goal:"Perfect a flying charm",location:"Old Quarter",wealth:76,traits:["Inventive","Stubborn"],relationship:0,skill:6}
];
export const events = [
 {id:"lost-purse",title:"A purse beside the fountain",text:"You spot a small purse near the old fountain. Its owner may be nearby.",choices:[{label:"Ask around and return it",effect:{reputation:3,relationship:1},result:"The grateful owner rewards your honesty with a kind word."},{label:"Turn it in at the town office",effect:{reputation:2},result:"The clerk records your good deed."}]},
 {id:"study-circle",title:"An invitation to a study circle",text:"A few academy students invite you to join their evening study circle.",choices:[{label:"Join the study circle",effect:{knowledge:2,relationship:2,energy:-8},result:"You learn a useful technique and make new friends."},{label:"Decline and rest",effect:{energy:10},result:"A peaceful evening restores your energy."}]},
 {id:"market-festival",title:"Market festival",text:"The market is alive with music, stalls, and curious visitors.",choices:[{label:"Help a merchant",effect:{business:1,money:5,reputation:1},result:"Your help earns a small wage and a good reputation."},{label:"Enjoy the festival",effect:{relationship:2,energy:4},result:"You spend a cheerful evening among the townsfolk."}]},
 {id:"strange-glimmer",title:"A strange glimmer",text:"A faint magical light dances across a stone in the academy garden.",choices:[{label:"Observe it carefully",effect:{magic:2,knowledge:1,energy:-5},result:"You notice a pattern that strengthens your magical understanding."},{label:"Ask a tutor about it",effect:{knowledge:1,relationship:1},result:"A tutor explains the basics of the phenomenon."}]},
 {id:"guild-request",title:"A guild delivery request",text:"A guild clerk needs a careful hand delivering a sealed parcel before dusk.",choices:[{label:"Take the delivery",effect:{money:4,business:1,reputation:1},result:"The parcel arrives safely. The guild pays you and remembers your reliability."},{label:"Recommend a local courier",effect:{social:1,relationship:1},result:"You help a neighbor find work and build a little goodwill."}]},
 {id:"garden-volunteer",title:"A garden needs tending",text:"The community garden has seedlings ready, but a late frost threatens the beds.",choices:[{label:"Help protect the seedlings",effect:{craft:1,mood:5,relationship:1},result:"The garden survives the chill. The volunteers invite you back."},{label:"Donate a few coins",effect:{money:-3,reputation:2},result:"Your small donation buys covers and earns community respect."}]},
 {id:"academy-debate",title:"A lively academy debate",text:"Students debate whether magic should be taught as craft, science, or art.",choices:[{label:"Share a thoughtful argument",effect:{knowledge:1,social:1,reputation:2},result:"Your balanced view earns attention and a new study invitation."},{label:"Listen and take notes",effect:{knowledge:2,focus:4},result:"You learn from the exchange and sharpen your understanding."}]},
 {id:"neighbor-repair",title:"A neighbor's broken cart",text:"A neighbor's cart axle snapped on the cobbled road, leaving goods stranded.",choices:[{label:"Help repair the cart",effect:{craft:1,relationship:2},result:"The cart rolls again. The neighbor offers a future favor."},{label:"Arrange a workshop repair",effect:{money:-2,reputation:1},result:"A nearby artisan fixes it quickly, and the neighbor appreciates your help."}]}
];
