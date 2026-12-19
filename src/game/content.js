export const seasons = ["Spring", "Summer", "Autumn", "Winter"];
export const locations = [
 {id:"asterfall",name:"Asterfall",region:"Crownlands",description:"A bustling academy city built around old magical towers.",cost:0,unlocked:true},
 {id:"greenhollow",name:"Greenhollow",region:"Verdant Reach",description:"A quiet forest settlement known for herbalists and craft guilds.",cost:12,unlocked:false},
 {id:"dawnport",name:"Dawnport",region:"Azure Coast",description:"A trade port where ambitious merchants and travelers gather.",cost:20,unlocked:false},
 {id:"emberpeak",name:"Emberpeak",region:"Ashen March",description:"A mountain enclave with rare minerals and a renowned spell forge.",cost:35,unlocked:false}
];
export const courses = [
 {id:"foundations",name:"Foundations of Learning",school:"Asterfall Academy",cost:8,skill:"knowledge",difficulty:1,months:3,credential:"Foundation Certificate"},
 {id:"arcane",name:"Arcane Theory",school:"Asterfall Academy",cost:14,skill:"magic",difficulty:2,months:4,credential:"Arcane Theory Certificate"},
 {id:"commerce",name:"Commerce & Ledgers",school:"Guildhall",cost:10,skill:"business",difficulty:1,months:3,credential:"Trade Certificate"}
];
export const jobs = [
 {id:"market-helper",title:"Market Helper",employer:"Asterfall Market",salary:7,skill:"business",required:0,experience:1},
 {id:"library-aide",title:"Library Aide",employer:"Asterfall Academy",salary:8,skill:"knowledge",required:2,experience:1},
 {id:"apprentice-arcanist",title:"Arcane Apprentice",employer:"Tower of Seven",salary:11,skill:"magic",required:3,experience:2},
 {id:"guild-accountant",title:"Junior Ledgerkeeper",employer:"Merchants' Guild",salary:12,skill:"business",required:4,experience:3}
];
export const spells = [
 {id:"spark",name:"Lantern Spark",discipline:"Light",cost:2,skill:1,description:"Create a steady glow for dark places."},
 {id:"mend",name:"Gentle Mend",discipline:"Restoration",cost:4,skill:2,description:"Ease fatigue and restore a little vitality."},
 {id:"whisper",name:"Wind Whisper",discipline:"Wind",cost:3,skill:3,description:"Carry a short message across a nearby room."},
 {id:"ward",name:"Traveler's Ward",discipline:"Protection",cost:6,skill:5,description:"A brief protective charm useful on the road."}
];
export const npcSeed = [
 {id:"mira",name:"Mira Thorne",age:19,job:"Academy student",goal:"Become a healer",location:"Asterfall",wealth:46,traits:["Kind","Driven"],relationship:8,skill:3},
 {id:"rowan",name:"Rowan Vale",age:22,job:"Market apprentice",goal:"Open a shop",location:"Asterfall",wealth:73,traits:["Practical","Witty"],relationship:3,skill:4},
 {id:"selene",name:"Selene Arclight",age:20,job:"Arcane tutor",goal:"Discover a new spell",location:"Asterfall",wealth:112,traits:["Patient","Curious"],relationship:1,skill:8},
 {id:"tomas",name:"Tomas Reed",age:28,job:"Town guard",goal:"Earn a captain's badge",location:"Asterfall",wealth:58,traits:["Loyal","Steady"],relationship:0,skill:5}
];
export const events = [
 {id:"lost-purse",title:"A purse beside the fountain",text:"You spot a small purse near the old fountain. Its owner may be nearby.",choices:[{label:"Ask around and return it",effect:{reputation:3,relationship:1},result:"The grateful owner rewards your honesty with a kind word."},{label:"Turn it in at the town office",effect:{reputation:2},result:"The clerk records your good deed."}]},
 {id:"study-circle",title:"An invitation to a study circle",text:"A few academy students invite you to join their evening study circle.",choices:[{label:"Join the study circle",effect:{knowledge:2,relationship:2,energy:-8},result:"You learn a useful technique and make new friends."},{label:"Decline and rest",effect:{energy:10},result:"A peaceful evening restores your energy."}]},
 {id:"market-festival",title:"Market festival",text:"The market is alive with music, stalls, and curious visitors.",choices:[{label:"Help a merchant",effect:{business:1,money:5,reputation:1},result:"Your help earns a small wage and a good reputation."},{label:"Enjoy the festival",effect:{relationship:2,energy:4},result:"You spend a cheerful evening among the townsfolk."}]},
 {id:"strange-glimmer",title:"A strange glimmer",text:"A faint magical light dances across a stone in the academy garden.",choices:[{label:"Observe it carefully",effect:{magic:2,knowledge:1,energy:-5},result:"You notice a pattern that strengthens your magical understanding."},{label:"Ask a tutor about it",effect:{knowledge:1,relationship:1},result:"A tutor explains the basics of the phenomenon."}]}
];