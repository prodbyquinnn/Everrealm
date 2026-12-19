import { seasons, locations, locationDiscoveries, locationRoutes, courses, jobs, spells, npcSeed, events, organizations, trainingInstructors, swordStyles, sparringOpponents, weaponCatalog, npcHouseholds } from "./content.js";
import { canon } from "./canon.js";
import { BUSINESS_STARTUP_COST, createBusiness, validateBusiness, operateBusinessDay, restockBusiness, investBusiness, changeBusinessPrice, drawBusiness, repayBusinessDebt, hireBusinessWorker, dismissBusinessWorker, signSupplierContract, takeBusinessLoan, propertyUpkeepCost, formatCurrency } from "./economy.js";

export const SAVE_KEY = "everrealm-save-v17";
export const LEGACY_SAVE_KEY = "everrealm-save-v1";
export const SAVE_VERSION = 17;
const freshTraining = () => ({magic:{control:0,theory:0,sessions:0,practiceXP:0,dailySessions:0,lastTrainingDay:-1},swordsmanship:{technique:0,footwork:0,sessions:0,practiceXP:0,dailySessions:0,lastTrainingDay:-1}});
const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (value,min=0,max=100) => Math.max(min,Math.min(max,value));
export const getMaxMana = player => 10 + Math.max(0,Math.floor((player?.skills?.magic||0)*2));
const DAY_START_MINUTES = 7 * 60;
const DAY_END_MINUTES = 22 * 60;
function hashSeed(value){let hash=2166136261;for(const char of String(value)){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619)}return (hash>>>0)||1}
function createWorldSeed(character){return (Number.isInteger(character.seed)?character.seed:hashSeed((character.name||"Arielle Veyne")+"|"+Date.now()))>>>0||1}
function randomUnit(state){let x=state.world.rng.seed>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;x>>>=0;state.world.rng.seed=x||1;state.world.rng.draws++;return (x>>>0)/4294967296}
function randomIndex(state,length){return length>0?Math.floor(randomUnit(state)*length):0}
function npcActivityPool(npc){
 const job=npc.job.toLowerCase();
 if(job.includes("student"))return ["Attending lessons","Studying in the library","Practicing lecture notes","Meeting classmates","Seeking a bursary mentor","Reviewing assignments"];
 if(job.includes("merchant")||job.includes("market"))return ["Buying supplies","Arranging the stall","Serving customers","Counting the day's sales","Meeting a supplier","Restocking goods"];
 if(job.includes("physician")||job.includes("healing"))return ["Preparing remedies","Assisting patients","Visiting an apothecary","Reviewing patient notes","Gathering medicinal herbs","Studying treatment methods"];
 if(job.includes("watch")||job.includes("officer"))return ["Patrolling the crossing","Inspecting the road","Training with the watch","Writing a patrol report","Escorting a caravan","Resting at the watch post"];
 if(job.includes("artisan")||job.includes("workshop"))return ["Working at the workshop","Testing a lifting mechanism","Sourcing materials","Repairing tools","Sketching a design","Meeting a craft supplier"];
 if(job.includes("caravan")||job.includes("planner"))return ["Reviewing route maps","Inspecting freight","Meeting caravan leaders","Checking road reports","Planning a safer route","Negotiating with merchants"];
 if(job.includes("grower")||job.includes("herb"))return ["Tending the herb beds","Harvesting medicinal plants","Preparing seed stock","Delivering herbs","Maintaining the garden","Visiting the market"];
 if(job.includes("tutor")||job.includes("teacher"))return ["Preparing a lesson","Teaching mana theory","Researching mana control","Reviewing student notes","Testing a safe exercise","Visiting the studies house"];
 return ["Working on personal goals","Handling local errands","Visiting the market","Meeting a neighbor","Practicing a skill","Resting at home"];
}
function buildNpcSchedule(npc,day){
 const pool=npcActivityPool(npc),offset=((npc.routineSeed>>>0)+day*3)%pool.length;
 const social=npc.traits?.some(trait=>["Witty","Kind","Gentle","Loyal","Reliable"].includes(trait));
 return {day,morning:pool[offset],afternoon:pool[(offset+2)%pool.length],evening:social?"Meeting friends or neighbors":"Reading, practicing a hobby, or resting"};
}
function createNpcState(item){
 const npc={...item,traits:[...item.traits],ageDays:0,activity:"At home",memories:[],routineSeed:hashSeed(item.id),goalProgress:0,goalStatus:"active",jobPerformance:0,needs:{rest:70,social:50,learning:50},householdId:item.householdId||null};
 npc.schedule=buildNpcSchedule(npc,0);npc.activity=npc.schedule.afternoon;return npc;
}
function migrateNpcRecord(npc,day){
 const migrated={...npc,traits:Array.isArray(npc.traits)?npc.traits:[],memories:Array.isArray(npc.memories)?npc.memories:[],routineSeed:Number.isInteger(npc.routineSeed)&&npc.routineSeed>0&&npc.routineSeed<=0xffffffff?npc.routineSeed:hashSeed(npc.id),goalProgress:Number.isFinite(npc.goalProgress)?npc.goalProgress:0,goalStatus:npc.goalStatus==="completed"?"completed":"active",jobPerformance:Number.isFinite(npc.jobPerformance)?clamp(npc.jobPerformance):0,needs:{rest:70,social:50,learning:50,...(npc.needs||{})},householdId:npc.householdId||null};
 const schedule=buildNpcSchedule(migrated,day);
 migrated.schedule={day:Number.isInteger(npc.schedule?.day)?npc.schedule.day:schedule.day,morning:typeof npc.schedule?.morning==="string"?npc.schedule.morning:schedule.morning,afternoon:typeof npc.schedule?.afternoon==="string"?npc.schedule.afternoon:schedule.afternoon,evening:typeof npc.schedule?.evening==="string"?npc.schedule.evening:schedule.evening};
 migrated.activity=typeof npc.activity==="string"&&npc.activity!=="At home"?npc.activity:migrated.schedule.afternoon;
 return migrated;
}
const ACTION_ENERGY = {sleep:0,rest:0,"event-roll":0,"repair-weapon":0,"weapon-buy":0,"weapon-equip":0,join:0,buy:0,event:0,"personal-debt-repay":0,deposit:0,withdraw:0,business:0,"business-invest":0,"business-restock":0,"business-price":0,"business-hire":0,"business-fire":0,"business-draw":0,"business-repay":0,"business-supplier":0,"business-loan":0,property:0,training:12,spar:14,"work-shift":18,"cast-spell":4};
const ACTION_MINUTES = {study:90,"study-course":120,train:60,craft:90,social:60,explore:180,training:90,"repair-weapon":30,spar:60,magic:60,rest:60,course:30,apply:30,spell:30,travel:60,buy:15,event:15,"event-roll":15,join:30,business:120,"business-invest":15,"business-restock":30,"business-price":15,"business-hire":30,"business-fire":30,"business-draw":10,"business-repay":10,"business-supplier":15,"business-loan":10,"personal-debt-repay":10,"weapon-buy":30,"weapon-equip":15,deposit:10,withdraw:10,property:60,"work-shift":240,"cast-spell":15};
const makeRelationshipRecord=(npc,bond=npc?.relationship||0)=>({bond:clamp(bond),familiarity:clamp(Math.floor(bond*0.6)),trust:clamp(Math.floor(bond*0.45)),respect:clamp(Math.floor(bond*0.45)),sharedMoments:0,lastInteractionDay:-1,interactionsToday:0,milestones:[25,50,75].filter(level=>bond>=level)});
export function getRelationshipStage(bond=0){return bond>=90?"Trusted friend":bond>=75?"Close friend":bond>=50?"Friend":bond>=25?"Familiar":bond>=10?"Acquaintance":"Stranger"}
export function getRelationshipDetails(player,npc){const stored=player?.relationshipDetails?.[npc?.id]||{},bond=Number.isFinite(stored.bond)?stored.bond:Number.isFinite(player?.relationships?.[npc?.id])?player.relationships[npc.id]:npc?.relationship||0;return {...makeRelationshipRecord(npc,bond),...stored,bond,stage:getRelationshipStage(bond)}}
export function getPlayerRegion(state){return state?.world?.locations?.find(item=>item.name===state.player.location)?.region||"Unknown region"}
export function getOrganizationStanding(player,organizationId){return Math.max(0,Math.min(100,player?.organizationStanding?.[organizationId]||0))}
export function getLocationProgress(state,locationId){const total=locationDiscoveries.filter(item=>item.locationId===locationId).length,found=state?.world?.discoveries?.filter(item=>item.locationId===locationId).length||0;return {found,total,complete:total>0&&found>=total}}
export function getLocationRoutes(locationId){return locationRoutes.filter(route=>route.from===locationId||route.to===locationId).map(route=>({...route,targetId:route.from===locationId?route.to:route.from}))}
const makeId = state => "log-"+state.world.stats.days+"-"+state.world.stats.actions+"-"+state.world.chronicle.length;
const log = (state,text,kind="personal") => {
  state.world.chronicle.unshift({id:makeId(state),date:dateLabel(state),text,kind});
  state.world.chronicle=state.world.chronicle.slice(0,100);
};
export const dateLabel = state => `${seasons[state.player.season]} ${state.player.month}, Year ${state.player.year}`;
export const totalSkill = state => Object.values(state.player.skills).reduce((sum,value)=>sum+value,0);
export const getCourse = id => courses.find(item=>item.id===id);
export const getJob = id => jobs.find(item=>item.id===id);

/** Pure, data-driven weapon contribution used by the sparring score. */
export function calculateWeaponSparContribution(weapon) {
 const weights=weapon?.combatScore||{powerWeight:1.5,speedWeight:0.5};
 return (Number(weapon?.power)||0)*weights.powerWeight+(Number(weapon?.speed)||0)*weights.speedWeight;
}

/** Weapon mastery is separate from general swordsmanship and uses diminishing returns. */
export function getNpcHousehold(npcId,npcs){
 const npc=npcs?.find(item=>item.id===npcId);
 if(!npc?.householdId)return null;
 const household=npcHouseholds.find(item=>item.id===npc.householdId);
 if(!household)return null;
 return {...household,members:npcs.filter(item=>item.householdId===household.id).map(item=>item.name)};
}

export function getMagicDisciplineProgress(player){
 const known=new Set(player?.spellbook||[]);
 return [...new Set(spells.map(spell=>spell.discipline))].map(discipline=>{
  const entries=spells.filter(spell=>spell.discipline===discipline);
  const learned=entries.filter(spell=>known.has(spell.id)).length;
  const available=entries.filter(spell=>(player?.skills?.magic||0)>=spell.skill).length;
  const requiredSkill=Math.max(...entries.map(spell=>spell.skill));
  return {discipline,learned,total:entries.length,available,assessmentReady:learned===entries.length&&(player?.skills?.magic||0)>=requiredSkill};
 });
}

export function getWeaponMastery(proficiency=0) {
 const value=Math.max(0,Number.isFinite(proficiency)?proficiency:0);
 const tiers=[
  {name:"Untrained",threshold:0,scoreBonus:0},
  {name:"Novice",threshold:5,scoreBonus:0.5},
  {name:"Adept",threshold:15,scoreBonus:1},
  {name:"Expert",threshold:35,scoreBonus:1.5},
  {name:"Master",threshold:70,scoreBonus:2}
 ];
 let current=tiers[0],next=null;
 for(let i=0;i<tiers.length;i++){if(value>=tiers[i].threshold)current=tiers[i];else{next=tiers[i];break}}
 return {tier:current.name,scoreBonus:current.scoreBonus,nextThreshold:next?.threshold??null,progress:value-current.threshold,needed:next?next.threshold-current.threshold:0};
}

/** Pure sparring score. General skill is shared; mastery and staff affinity stay class-specific. */
export function calculateSparScore(player,weapon=player?.combat?.weapon) {
 if(!player||!weapon)return 0;
 const style=swordStyles.find(item=>item.id===player.combat?.swordStyle);
 const styleBonus=weapon.weaponClass==="sword"?(style?.bonus||0):0;
 const proficiency=player.combat?.proficiency?.[weapon.proficiencyKey]||0;
 const mastery=getWeaponMastery(proficiency);
 const diminishingProficiency=Math.sqrt(proficiency)+mastery.scoreBonus;
 const staffAffinity=weapon.weaponClass==="staff"?Math.min(3,Math.floor((player.skills?.magic||0)/3)):0;
 return (player.skills?.swordsmanship||0)*3+
  (player.training?.swordsmanship?.technique||0)*2+
  (player.training?.swordsmanship?.footwork||0)+diminishingProficiency+
  styleBonus+staffAffinity+calculateWeaponSparContribution(weapon);
}

const eventLocations = {
 "lost-purse":["bellmarket"], "study-circle":["highward"], "market-festival":["bellmarket"],
 "strange-glimmer":["kizuana-road","gloamwood"], "guild-request":["stonewake","bellmarket"],
 "garden-volunteer":["westmere"], "academy-debate":["highward"], "neighbor-repair":["copperrow"],
 "courtyard-conversation":["vaeldorn"]
};
export function getEventsForLocation(locationName) {
 const location=locations.find(item=>item.name===locationName);
 if(!location)return [];
 return events.filter(event=>!eventLocations[event.id]||eventLocations[event.id].includes(location.id));
}

export function freshGame(character={}) {
 return {
  version:SAVE_VERSION,
  player:{name:character.name?.trim()||"Arielle Veyne",pronouns:character.pronouns||"they/them",age:16,year:1042,season:0,month:1,day:1,timeOfDay:8*60,location:"Vaeldorn",occupation:"Unemployed",education:"No qualifications yet",magic:"Unawakened",money:50,health:100,energy:85,mood:75,focus:70,reputation:5,influence:0,mana:10,lightUntilDay:-1,wardCharges:0,needs:{rest:70,social:50,learning:50},skills:{knowledge:1,magic:0,swordsmanship:0,business:1,craft:0,exploration:0,social:1,fitness:1},training:freshTraining(),combat:{swordStyle:"balanced-form",inventory:["practice-sword"],weaponConditions:{"practice-sword":100},weapon:{...weaponCatalog[0],condition:100},proficiency:{practiceSword:0,spear:0,dagger:0,staff:0,greatsword:0}},traits:["Curious","Determined"],courses:[],courseProgress:{},credentials:[],job:null,experience:0,jobPerformance:0,spellbook:[],properties:[],business:null,finance:{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0},relationships:{},relationshipDetails:Object.fromEntries(npcSeed.map(npc=>[npc.id,makeRelationshipRecord(npc)])),regionalReputation:{"Kingdom of Vaeldorn":5},regionalReputationDay:-1,organizationStanding:{}},
  world:{setting:{title:canon.title,canonAuthority:"approved-story-bible",timelineMode:"canon-respectful"},locations:locations.map(item=>({...item})),visitedLocations:["vaeldorn"],discoveries:[],npcs:npcSeed.map(createNpcState),organizations:organizations.map(item=>({...item})),market:{food:4,books:8,herbs:5,materials:10},events:[],pendingEvent:null,completedEvents:[],eventCooldowns:{},eventRollDay:-1,eventRollsToday:0,chronicle:[],rng:{seed:createWorldSeed(character),draws:0},stats:{actions:0,days:0,years:0,events:0}},
  settings:{autosave:true,compact:false}
 };
}
export function validateState(state){
 if(!state||state.version!==SAVE_VERSION||!state.player||!state.world)throw new Error("Unsupported or invalid save data");
 const p=state.player,w=state.world,activeWeapon=weaponCatalog.find(item=>item.id===p.combat?.weapon?.id);
 if(typeof p.name!=="string"||!p.name.trim()||p.name.length>64)throw new Error("Invalid character name");
 if(!Number.isFinite(p.money)||p.money<0||p.money>Number.MAX_SAFE_INTEGER)throw new Error("Wallet must be a valid non-negative number");
 for(const key of ["health","energy","mood","focus","reputation","influence"])if(!Number.isFinite(p[key])||p[key]<0||p[key]>100)throw new Error(key+" must be between 0 and 100");
 if(!Number.isInteger(p.age)||p.age<0||!Number.isInteger(p.year)||p.year<1)throw new Error("Invalid age or year");
 if(!Number.isInteger(p.day)||p.day<1||p.day>30||!Number.isInteger(p.month)||p.month<1||p.month>3||!Number.isInteger(p.season)||p.season<0||p.season>3)throw new Error("Invalid game calendar");
 if(!Number.isInteger(p.timeOfDay)||p.timeOfDay<0||p.timeOfDay>=24*60)throw new Error("Invalid time of day");
 if(!p.skills||Object.values(p.skills).some(value=>!Number.isFinite(value)||value<0||value>100000))throw new Error("Invalid skill values");
 if(!Number.isFinite(p.mana)||p.mana<0||p.mana>getMaxMana(p)||!Number.isInteger(p.lightUntilDay)||p.lightUntilDay< -1||p.lightUntilDay>w.stats.days+2||!Number.isInteger(p.wardCharges)||p.wardCharges<0||p.wardCharges>3)throw new Error("Invalid mana or spell-effect state");
 if(!p.finance||![p.finance.savings,p.finance.debt,p.finance.lifetimeIncome,p.finance.lifetimeExpenses].every(value=>Number.isFinite(value)&&value>=0))throw new Error("Invalid personal finance ledger");
 if(!p.relationships||Object.entries(p.relationships).some(([id,value])=>{const npc=w.npcs.find(item=>item.id===id),org=organizations.find(item=>item.id===id);return npc?(!Number.isFinite(value)||value<0||value>100):org?value!==1:true;})||!p.relationshipDetails||Object.entries(p.relationshipDetails).some(([id,record])=>!w.npcs.some(npc=>npc.id===id)||!record||["bond","familiarity","trust","respect"].some(key=>!Number.isFinite(record[key])||record[key]<0||record[key]>100)||!Number.isInteger(record.sharedMoments)||record.sharedMoments<0||!Number.isInteger(record.lastInteractionDay)||record.lastInteractionDay< -1||!Number.isInteger(record.interactionsToday)||record.interactionsToday<0||!Array.isArray(record.milestones)||record.milestones.some(level=>![25,50,75].includes(level))))throw new Error("Invalid relationship records");
 if(!p.regionalReputation||Object.values(p.regionalReputation).some(value=>!Number.isFinite(value)||value<0||value>100)||!Number.isInteger(p.regionalReputationDay)||p.regionalReputationDay< -1)throw new Error("Invalid regional reputation");
 if(!p.organizationStanding||Object.entries(p.organizationStanding).some(([id,value])=>!organizations.some(org=>org.id===id)||!Number.isFinite(value)||value<0||value>100))throw new Error("Invalid organization standing");
 if(p.business)validateBusiness(p.business);
 if(!p.combat||!swordStyles.some(style=>style.id===p.combat.swordStyle)||!Array.isArray(p.combat.inventory)||!p.combat.inventory.length||new Set(p.combat.inventory).size!==p.combat.inventory.length||p.combat.inventory.some(id=>!weaponCatalog.some(item=>item.id===id))||!p.combat.weapon||!activeWeapon||p.combat.weapon.name!==activeWeapon.name||p.combat.weapon.weaponClass!==activeWeapon.weaponClass||p.combat.weapon.proficiencyKey!==activeWeapon.proficiencyKey||p.combat.weapon.durability!==activeWeapon.durability||p.combat.weapon.power!==activeWeapon.power||p.combat.weapon.speed!==activeWeapon.speed||p.combat.weapon.repairCost!==activeWeapon.repairCost||!p.combat.inventory.includes(p.combat.weapon.id)||!Number.isInteger(p.combat.weapon.condition)||p.combat.weapon.condition<0||p.combat.weapon.condition>p.combat.weapon.durability||!p.combat.weaponConditions||Object.keys(p.combat.weaponConditions).some(id=>!p.combat.inventory.includes(id))||p.combat.weapon.condition!==p.combat.weaponConditions[p.combat.weapon.id]||p.combat.inventory.some(id=>!Number.isInteger(p.combat.weaponConditions[id])||p.combat.weaponConditions[id]<0||p.combat.weaponConditions[id]>weaponCatalog.find(item=>item.id===id).durability)||!p.combat.proficiency||["practiceSword","spear","dagger","staff","greatsword"].some(key=>!Number.isInteger(p.combat.proficiency[key])||p.combat.proficiency[key]<0))throw new Error("Invalid combat equipment, inventory, or proficiency");
 if(!p.training||!Number.isInteger(w.stats?.days)||!["magic","swordsmanship"].every(track=>{const record=p.training[track];return record&&["sessions","practiceXP","dailySessions",...(track==="magic"?["control","theory"]:["technique","footwork"])].every(key=>Number.isInteger(record[key])&&record[key]>=0&&record[key]<=1000000)&&Number.isInteger(record.lastTrainingDay)&&record.lastTrainingDay>=-1&&record.lastTrainingDay<=w.stats.days&&record.dailySessions<=100;}))throw new Error("Invalid combat training record");
 if(!p.needs||Object.values(p.needs).some(value=>!Number.isFinite(value)||value<0||value>100))throw new Error("Invalid needs values");
 if(!Array.isArray(p.courses)||!Array.isArray(p.credentials)||!Array.isArray(p.spellbook)||!Array.isArray(p.properties))throw new Error("Invalid player progression data");
 if(new Set(p.courses).size!==p.courses.length||p.courses.some(id=>!courses.some(course=>course.id===id)))throw new Error("Invalid enrolled courses");
 if(new Set(p.credentials).size!==p.credentials.length||new Set(p.spellbook).size!==p.spellbook.length)throw new Error("Duplicate progression rewards");
 if(!p.courseProgress||Object.entries(p.courseProgress).some(([id,progress])=>!p.courses.includes(id)||!Number.isInteger(progress)||progress<0||progress>3))throw new Error("Invalid course progress");
 if(p.job&&(!Number.isFinite(p.job.salary)||p.job.salary<0||!jobs.some(job=>job.id===p.job.id)||p.job.salary!==jobs.find(job=>job.id===p.job.id).salary||p.job.workplace!==jobs.find(job=>job.id===p.job.id).workplace||!Number.isInteger(p.job.completedShifts)||p.job.completedShifts<0||!Number.isInteger(p.job.missedShifts)||p.job.missedShifts<0||!Number.isInteger(p.job.lastShiftDay)||p.job.lastShiftDay< -1||p.job.lastShiftDay>w.stats.days))throw new Error("Invalid employment record");
 if(!Array.isArray(w.npcs)||!Array.isArray(w.chronicle)||!Array.isArray(w.organizations)||!Array.isArray(w.locations)||!Array.isArray(w.visitedLocations)||!Array.isArray(w.discoveries)||!Array.isArray(w.completedEvents)||new Set(w.completedEvents).size!==w.completedEvents.length||w.completedEvents.some(id=>!events.some(event=>event.id===id))||!w.eventCooldowns||Object.entries(w.eventCooldowns).some(([id,day])=>!events.some(event=>event.id===id)||!Number.isInteger(day)||day<0)||!Number.isInteger(w.eventRollDay)||w.eventRollDay< -1||w.eventRollDay>w.stats.days||!Number.isInteger(w.eventRollsToday)||w.eventRollsToday<0||w.eventRollsToday>1)throw new Error("Invalid world data");
 if(new Set(w.visitedLocations).size!==w.visitedLocations.length||w.visitedLocations.some(id=>!locations.some(location=>location.id===id))||!w.visitedLocations.includes("vaeldorn"))throw new Error("Invalid visited locations");
 if(new Set(w.discoveries.map(item=>item.id)).size!==w.discoveries.length||w.discoveries.some(item=>!locationDiscoveries.some(discovery=>discovery.id===item.id)||!locations.some(location=>location.id===item.locationId)||typeof item.name!=="string"||!Number.isInteger(item.day)||item.day<0))throw new Error("Invalid discovery records");
 if(!w.rng||!Number.isInteger(w.rng.seed)||w.rng.seed<1||w.rng.seed>0xffffffff||!Number.isInteger(w.rng.draws)||w.rng.draws<0)throw new Error("Invalid world random state");
 if(!w.setting||w.setting.title!==canon.title||w.setting.canonAuthority!=="approved-story-bible")throw new Error("Missing canon setting metadata");
 if(!w.locations.some(location=>location.id==="vaeldorn"&&location.name==="Vaeldorn"&&location.unlocked))throw new Error("Canon starting region is missing");
 if(w.npcs.some(npc=>typeof npc.name!=="string"||!Number.isFinite(npc.age)||npc.age<0||!Number.isFinite(npc.wealth)||npc.wealth<0||!Number.isFinite(npc.relationship)||npc.relationship<0||npc.relationship>100||!Number.isInteger(npc.routineSeed)||npc.routineSeed<1||npc.routineSeed>0xffffffff||!Number.isFinite(npc.goalProgress)||npc.goalProgress<0||npc.goalProgress>100||!["active","completed"].includes(npc.goalStatus)||!Number.isFinite(npc.jobPerformance??0)||(npc.jobPerformance??0)<0||(npc.jobPerformance??0)>100||(npc.needs&&["rest","social","learning"].some(key=>!Number.isFinite(npc.needs[key])||npc.needs[key]<0||npc.needs[key]>100))||!npc.schedule||!["morning","afternoon","evening"].every(slot=>typeof npc.schedule[slot]==="string")))throw new Error("Invalid NPC record");
 if(w.organizations.some(org=>!Number.isFinite(org.members)||org.members<0||!Number.isFinite(org.treasury)||org.treasury<0))throw new Error("Invalid organization data");
 if(!w.market||Object.values(w.market).some(price=>!Number.isFinite(price)||price<1))throw new Error("Invalid market prices");
 if(w.pendingEvent&&!events.some(event=>event.id===w.pendingEvent))throw new Error("Unknown pending event");
 if(!w.stats||Object.values(w.stats).some(value=>!Number.isInteger(value)||value<0))throw new Error("Invalid simulation counters");
 return true;
}
const fail=(state,message)=>({state,ok:false,message});
const finish=(state,message)=>{validateState(state);return {state,ok:true,message}};
const skillUp=(player,key,amount=1)=>{player.skills[key]=(player.skills[key]||0)+amount};
function awardPractice(state,track,baseXP=40,quality=1){
 const player=state.player,record=player.training[track];
 const sessionsToday=record.lastTrainingDay===state.world.stats.days?record.dailySessions:0;
 const diminishing=[1,0.75,0.5,0.25,0.1][Math.min(sessionsToday,4)];
 const qualityMultiplier=1+Math.max(0,quality-1)*0.2;
 const gainedXP=Math.max(1,Math.round(baseXP*diminishing*qualityMultiplier));
 record.practiceXP+=gainedXP;
 record.dailySessions=sessionsToday+1;
 record.lastTrainingDay=state.world.stats.days;
 let skillGains=0,threshold=100+player.skills[track]*25;
 while(record.practiceXP>=threshold){
  record.practiceXP-=threshold;
  skillUp(player,track,1);
  skillGains++;
  threshold=100+player.skills[track]*25;
 }
 return {gainedXP,skillGains,remainingXP:record.practiceXP,nextThreshold:threshold,dailySessions:record.dailySessions};
}
function advanceCourse(player,id){
 const course=getCourse(id);if(!course||!player.courses.includes(id))return null;
 player.courseProgress[id]=Math.min(3,(player.courseProgress[id]||0)+1);
 if(player.courseProgress[id]>=3&&!player.credentials.includes(course.credential)){
  player.credentials.push(course.credential);skillUp(player,course.skill,2);player.education=course.credential;return `${course.name} completed. Earned ${course.credential}.`;
 }
 return `${course.name} progress: ${player.courseProgress[id]}/3 study sessions.`;
}
export function act(state,action){
 const s=clone(state),p=s.player,cost=ACTION_ENERGY[action.type]??8;
 if(s.world.pendingEvent&&action.type!=="event")return fail(state,"Resolve the active event before taking another action.");
 if(action.type==="sleep"){
  if(p.timeOfDay<19*60&&p.energy>10)return fail(state,"It is too early to sleep. Finish your day or rest when exhausted.");
 }else{
  const minutes=ACTION_MINUTES[action.type]||0;
  if(p.timeOfDay+minutes>DAY_END_MINUTES)return fail(state,"There is not enough time left today. Sleep and continue tomorrow.");
  p.timeOfDay+=minutes;
 }
 if(p.energy<cost)return fail(state,"You're too tired for that. Rest first.");
 p.energy=clamp(p.energy-cost);p.focus=clamp(p.focus+2);s.world.stats.actions++;
 switch(action.type){
 case "study":skillUp(p,"knowledge");p.needs.learning=clamp(p.needs.learning+12);p.focus=clamp(p.focus+4);log(s,"Studied independently. Knowledge and focus improved.");break;
 case "study-course":{const message=advanceCourse(p,action.id);if(!message)return fail(state,"Enroll in this course first.");skillUp(p,"knowledge",1);p.needs.learning=clamp(p.needs.learning+15);log(s,message,"education");break}
 case "train":skillUp(p,"fitness");p.health=clamp(p.health+2);log(s,"Completed training. Fitness improved.");break;
 case "craft":skillUp(p,"craft");log(s,"Practiced a craft and refined your technique.");break;
 case "social":{
  const n=s.world.npcs.find(item=>item.id===action.npc),approach=action.approach||"talk";
  if(!["talk","listen","encourage"].includes(approach))return fail(state,"Choose a valid way to connect.");
  if(action.npc&&!n)return fail(state,"That person could not be found.");
  if(n&&n.location!==p.location)return fail(state,n.name+" is not here right now.");
  skillUp(p,"social");p.needs.social=clamp(p.needs.social+18);
  if(n){
   n.needs=n.needs||{rest:70,social:50,learning:50};
   const record=p.relationshipDetails[n.id]||(p.relationshipDetails[n.id]=makeRelationshipRecord(n,n.relationship));
   const interactionsToday=record.lastInteractionDay===s.world.stats.days?record.interactionsToday:0;
   const baseGain=approach==="talk"?4:3,bondGain=Math.max(1,baseGain-Math.min(3,interactionsToday));
   const traits=n.traits||[];
   const dimension=approach==="talk"?"familiarity":approach==="listen"?"trust":"respect";
   const traitBonus=approach==="talk"&&traits.includes("Witty")?1:approach==="listen"&&traits.some(trait=>["Kind","Gentle","Loyal","Reliable"].includes(trait))?1:approach==="encourage"&&traits.some(trait=>["Driven","Determined","Steady","Practical"].includes(trait))?1:0;
   const needBonus=n.needs.social<35?1:0,dimensionGain=Math.max(1,2+traitBonus+needBonus-Math.min(2,interactionsToday));
   const previousStage=getRelationshipStage(record.bond);
   record.bond=clamp(record.bond+bondGain);record[dimension]=clamp(record[dimension]+dimensionGain);
   record.sharedMoments++;record.lastInteractionDay=s.world.stats.days;record.interactionsToday=interactionsToday+1;
   const earnedMilestones=[25,50,75].filter(level=>record.bond>=level&&!record.milestones.includes(level));
   if(earnedMilestones.length){record.milestones.push(...earnedMilestones);p.influence=clamp(p.influence+earnedMilestones.length)}
   n.relationship=record.bond;n.needs.social=clamp(n.needs.social+18);
   if(traits.includes("Curious")&&approach==="talk")n.needs.learning=clamp(n.needs.learning+5);
   p.relationships[n.id]=record.bond;
   const region=getPlayerRegion(s);
   if(p.regionalReputationDay!==s.world.stats.days){p.regionalReputation[region]=clamp((p.regionalReputation[region]??5)+1);p.regionalReputationDay=s.world.stats.days}
   const stage=getRelationshipStage(record.bond);
   const reactions={talk:"shared stories and learned a little more about you",listen:"felt heard and became more comfortable trusting you",encourage:"appreciated your support and respected your effort"};
   const reaction=reactions[approach];
   n.memories=(n.memories||[]).concat([{day:s.world.stats.days,playerAction:approach==="talk"?"Talked":approach==="listen"?"Listened":"Encouraged",bond:record.bond,relationshipStage:stage,reaction}]).slice(-12);
   log(s,"You "+(approach==="talk"?"talked with ":approach==="listen"?"listened to ":"encouraged ")+n.name+". They "+reaction+". "+dimension[0].toUpperCase()+dimension.slice(1)+" +"+dimensionGain+"; bond +"+bondGain+".","social");
   if(previousStage!==stage)log(s,n.name+" now considers you a "+stage.toLowerCase()+".","social");
  }else log(s,"Spent time connecting with the local community.","social");
  break;
 }
 case "explore":{const current=s.world.locations.find(item=>item.name===p.location),options=locationDiscoveries.filter(item=>item.locationId===current?.id&&!s.world.discoveries.some(found=>found.id===item.id));if(!current)return fail(state,"Your current location is not on the regional map.");if(!options.length){log(s,`Explored ${p.location}, but found no new landmarks. Consider visiting another part of the region.`,"discovery");break}const found=options[randomIndex(s,options.length)],region=current.region,lit=p.lightUntilDay>=s.world.stats.days;s.world.discoveries.push({id:found.id,locationId:found.locationId,name:found.name,description:found.description,day:s.world.stats.days});skillUp(p,"exploration",lit?2:1);if(lit)p.lightUntilDay=-1;p.reputation=clamp(p.reputation+1);p.regionalReputation[region]=clamp((p.regionalReputation[region]??5)+1);log(s,`Discovered ${found.name}: ${found.description}`,"discovery");break}
 case "training":{
  const track=action.track,focus=action.focus;
  const allowed=track==="magic"?["control","theory"]:track==="swordsmanship"?["technique","footwork"]:[];
  if(!allowed.includes(focus))return fail(state,"Choose a valid training focus.");
  const instructor=action.instructorId?trainingInstructors.find(item=>item.id===action.instructorId):null;
  if(action.instructorId&&!instructor)return fail(state,"Instructor not found.");
  if(instructor&&(instructor.location!==p.location||instructor.track!==track||instructor.focus!==focus))return fail(state,"That instructor is not available for this lesson here.");
  if(instructor&&p.money<instructor.fee)return fail(state,"Not enough bronze for the instructor lesson.");
  if(instructor)p.money-=instructor.fee;
  if(track==="swordsmanship"){
   const weapon=p.combat.weapon;
   if(weapon.condition<=0)return fail(state,"Your equipped weapon needs repair before further training.");
   if(weapon.weaponClass==="sword"){
    const style=swordStyles.find(item=>item.id===(action.styleId||p.combat.swordStyle));
    if(!style)return fail(state,"Choose a recognized sword style.");
    p.combat.swordStyle=style.id;
   }
   weapon.condition=Math.max(0,weapon.condition-1);
   p.combat.weaponConditions[weapon.id]=weapon.condition;
  }
  const record=p.training[track];record[focus]+=instructor?instructor.quality:1;record.sessions++;
  if(track==="swordsmanship"&&focus==="technique")p.combat.proficiency[p.combat.weapon.proficiencyKey]++;
  const progress=awardPractice(s,track,40,instructor?.quality||1);
  const progressNote=progress.skillGains?" Gained "+progress.skillGains+" skill level(s).":" Practice +"+progress.gainedXP+" XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next level.";
  if(track==="magic"){
   p.magic=p.skills.magic>=5?"Adept":p.skills.magic>=3?"Apprentice":p.skills.magic>=1?"Novice":"Unawakened";p.focus=clamp(p.focus-4);
   log(s,(instructor?"Received "+instructor.title.toLowerCase()+" instruction from "+instructor.name+". "+instructor.style:(focus==="control"?"Practiced controlled mana shaping under careful repetition.":"Studied mana principles and refined magical understanding."))+progressNote,"magic");
  }else {const weaponClass=p.combat.weapon.weaponClass;const techniqueText=weaponClass==="sword"?"Practiced sword forms, guard transitions, and measured technique.":`Practiced ${weaponClass} technique, controlled transitions, and measured form.`;log(s,(instructor?"Received "+instructor.title.toLowerCase()+" instruction from "+instructor.name+". "+instructor.style:(focus==="technique"?techniqueText:"Worked on balance, distance, and deliberate footwork."))+progressNote,"training");}
  break;
 }
 case "weapon-buy":{
  const item=weaponCatalog.find(weapon=>weapon.id===action.id);
  if(!item)return fail(state,"Choose a recognized weapon.");
  if(p.combat.inventory.includes(item.id))return fail(state,"You already own that weapon.");
  if(p.money<item.price)return fail(state,"This weapon costs "+formatCurrency(item.price)+".");
  p.money-=item.price;p.combat.inventory.push(item.id);p.combat.weaponConditions[item.id]=item.durability;
  log(s,"Purchased "+item.name+" for "+formatCurrency(item.price)+".","equipment");
  break;
 }
 case "weapon-equip":{
  const item=weaponCatalog.find(weapon=>weapon.id===action.id);
  if(!item||!p.combat.inventory.includes(item.id))return fail(state,"You do not own that weapon.");
  p.combat.weapon={...item,condition:p.combat.weaponConditions[item.id]};
  log(s,"Equipped "+item.name+". Your training will now build "+item.weaponClass+" proficiency.","equipment");
  break;
 }
 case "repair-weapon":{
  const weapon=p.combat.weapon,missing=weapon.durability-weapon.condition;
  if(missing<=0)return fail(state,weapon.name+" is already in good condition.");
  const fee=Math.max(1,Math.ceil(missing/10)*weapon.repairCost);
  if(p.money<fee)return fail(state,"Repairing "+weapon.name+" costs "+formatCurrency(fee)+".");
  p.money-=fee;weapon.condition=weapon.durability;p.combat.weaponConditions[weapon.id]=weapon.condition;
  log(s,"Repaired "+weapon.name+" for "+formatCurrency(fee)+".","equipment");
  break;
 }
 case "spar":{
  const opponent=sparringOpponents.find(item=>item.id===action.opponentId);
  if(!opponent)return fail(state,"Choose a valid sparring partner.");
  const weapon=p.combat.weapon;
  if(weapon.condition<5)return fail(state,"Your equipped weapon needs repair before sparring.");
  const score=calculateSparScore(p,weapon);
  weapon.condition=Math.max(0,weapon.condition-5);p.combat.weaponConditions[weapon.id]=weapon.condition;
  if(score>=opponent.challenge){const progress=awardPractice(s,"swordsmanship",50);p.training.swordsmanship.technique++;p.combat.proficiency[weapon.proficiencyKey]+=2;p.reputation=clamp(p.reputation+1);log(s,"Completed a successful controlled sparring session against "+opponent.name+" with "+weapon.name+". +"+progress.gainedXP+" practice XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next skill level.","combat");}
  else{const progress=awardPractice(s,"swordsmanship",20);p.health=clamp(p.health-3);p.training.swordsmanship.footwork++;log(s,"Lost the practice exchange against "+opponent.name+" using "+weapon.name+". Reviewed footwork and timing; +"+progress.gainedXP+" practice XP. No serious injury occurred.","combat");}
  break;
 }
 case "magic":{const progress=awardPractice(s,"magic",30);p.magic=p.skills.magic>=5?"Adept":p.skills.magic>=3?"Apprentice":p.skills.magic>=1?"Novice":"Unawakened";p.focus=clamp(p.focus-4);log(s,"Practiced magic. +"+progress.gainedXP+" practice XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next skill level.","magic");break}
 case "sleep":{dailyUpdate(s);p.mana=getMaxMana(p);p.energy=clamp(p.energy+50);p.health=clamp(p.health+4);p.mood=clamp(p.mood+6);p.needs.rest=clamp(p.needs.rest+25);log(s,"Slept through the night and began a new day.","time");break}
 case "rest":p.mana=clamp(p.mana+Math.ceil(getMaxMana(p)*0.15),0,getMaxMana(p));p.energy=clamp(p.energy+35);p.health=clamp(p.health+5);p.mood=clamp(p.mood+6);p.needs.rest=clamp(p.needs.rest+20);log(s,"Rested and recovered.");break;
 case "course":{const c=getCourse(action.id);if(!c)return fail(state,"Course not found.");if(p.money<c.cost)return fail(state,"Not enough money for tuition.");if(p.courses.includes(c.id))return fail(state,"Already enrolled in this course.");p.money-=c.cost;p.courses.push(c.id);p.courseProgress[c.id]=0;log(s,`Enrolled in ${c.name}. Complete three focused study sessions to earn the credential.`,"education");break}
 case "apply":{const j=getJob(action.id);if(!j)return fail(state,"Job not found.");if(p.skills[j.skill]<j.required)return fail(state,`Need ${j.required} ${j.skill} skill to qualify.`);p.job={...j,completedShifts:0,missedShifts:0,lastShiftDay:-1};p.occupation=j.title;p.jobPerformance=0;log(s,`Accepted a position as ${j.title} at ${j.employer}. Your shifts run at ${j.workplace}. Attend a scheduled shift to earn wages.`,"career");break}
 case "work-shift":{if(!p.job)return fail(state,"You need an active job before you can work a shift.");if(s.world.stats.days%7>=5)return fail(state,"Today is a scheduled day off.");if(p.job.lastShiftDay===s.world.stats.days)return fail(state,"You have already completed the current shift.");if(p.location!==p.job.workplace)return fail(state,`Your workplace is ${p.job.workplace}. Travel there before your shift.`);const shiftStart=p.timeOfDay-240;if(shiftStart<8*60||shiftStart>10*60)return fail(state,"Your shift starts between 8:00 AM and 10:00 AM.");p.money+=p.job.salary;p.finance.lifetimeIncome+=p.job.salary;p.experience+=p.job.experience||1;p.jobPerformance=clamp(p.jobPerformance+2);p.job.completedShifts++;p.job.lastShiftDay=s.world.stats.days;p.energy=clamp(p.energy-8);log(s,"Completed a four-hour shift as "+p.job.title+". Earned "+formatCurrency(p.job.salary)+" and gained "+(p.job.experience||1)+" career experience.","career");break}
 case "spell":{const sp=spells.find(item=>item.id===action.id);if(!sp)return fail(state,"Spell not found.");if(p.skills.magic<sp.skill)return fail(state,"Magic skill is too low to learn this spell.");if(!p.spellbook.includes(sp.id))p.spellbook.push(sp.id);p.focus=clamp(p.focus-2);log(s,`Learned ${sp.name}: ${sp.description}`,"magic");break}
 case "cast-spell":{const sp=spells.find(item=>item.id===action.id);if(!sp)return fail(state,"Spell not found.");if(!p.spellbook.includes(sp.id))return fail(state,"You must learn this spell before casting it.");if(p.skills.magic<sp.skill)return fail(state,"Your magic skill is too low to control this spell.");if(p.mana<sp.cost)return fail(state,"Not enough mana. Rest or sleep to recover your reserves.");const target=sp.id==="whisper"?s.world.npcs.find(npc=>npc.id===action.targetNpcId):null;if(sp.id==="whisper"&&(!target||target.location!==p.location))return fail(state,"Wind Whisper needs a named person nearby in your current location.");if(sp.id==="ward"&&p.wardCharges>=3)return fail(state,"You already hold the maximum of three travel wards.");p.mana-=sp.cost;switch(sp.id){case "spark":p.lightUntilDay=s.world.stats.days+1;p.focus=clamp(p.focus+4);break;case "mend":p.health=clamp(p.health+12);p.energy=clamp(p.energy+6);break;case "whisper":{const record=p.relationshipDetails[target.id]||(p.relationshipDetails[target.id]=makeRelationshipRecord(target,target.relationship));record.bond=clamp(record.bond+2);record.sharedMoments++;target.relationship=record.bond;p.relationships[target.id]=record.bond;target.memories=(target.memories||[]).concat([{day:s.world.stats.days,activity:"Received a gentle wind-carried message from "+p.name,location:p.location}]).slice(-20);break}case "ward":p.wardCharges++;break;case "seedling":skillUp(p,"craft");p.mood=clamp(p.mood+3);break;case "glimmer":p.lightUntilDay=s.world.stats.days+2;break;case "stillwater":p.focus=clamp(p.focus+20);break;case "warmth":p.energy=clamp(p.energy+12);p.mood=clamp(p.mood+5);break;}log(s,`Cast ${sp.name}. Spent ${sp.cost} mana. ${sp.description}`,"magic");break}
 case "travel":{const l=s.world.locations.find(item=>item.id===action.id);if(!l)return fail(state,"Location not found.");const current=s.world.locations.find(item=>item.name===p.location);if(current?.id===l.id){log(s,`You are already in ${l.name}.`,"discovery");break}if(!locationRoutes.some(route=>(route.from===current?.id&&route.to===l.id)||(route.to===current?.id&&route.from===l.id)))return fail(state,"There is no directly mapped route from your current location. Travel through a connected area first.");if(!l.unlocked){if(p.money<l.cost)return fail(state,"Not enough money to unlock this journey.");p.money-=l.cost;l.unlocked=true}p.location=l.name;if(!s.world.visitedLocations.includes(l.id))s.world.visitedLocations.push(l.id);if(p.wardCharges>0){p.wardCharges--;log(s,"Your travel ward absorbed the journey's fatigue.","magic")}else p.energy=clamp(p.energy-12);p.reputation=clamp(p.reputation+1);p.regionalReputation[l.region]=clamp((p.regionalReputation[l.region]??5)+1);log(s,`Traveled to ${l.name} in the ${l.region}.`,"discovery");break}
 case "buy":{const item=action.item,price=s.world.market[item];if(!price)return fail(state,"Item unavailable.");if(p.money<price)return fail(state,"Not enough bronze.");p.money-=price;if(item==="food"){p.health=clamp(p.health+8);p.mood=clamp(p.mood+4)}if(item==="books")p.focus=clamp(p.focus+8);if(item==="herbs")p.health=clamp(p.health+12);if(item==="materials")skillUp(p,"craft");log(s,"Purchased "+item+" for "+formatCurrency(price)+".","economy");break}
 case "event":{const ev=events.find(item=>item.id===s.world.pendingEvent),choice=ev?.choices.find(item=>item.label===action.choice);if(!choice)return fail(state,"Event choice not found.");const moneyEffect=Number(choice.effect.money)||0;if(moneyEffect<0&&p.money<Math.abs(moneyEffect))return fail(state,"You cannot afford this choice.");for(const [key,value]of Object.entries(choice.effect)){if(key==="money"){p.money+=value;if(value<0)p.finance.lifetimeExpenses+=Math.abs(value);else p.finance.lifetimeIncome+=value}else if(key==="relationship"){if(!value||typeof value.npcId!=="string"||!Number.isFinite(value.amount))return fail(state,"This event has an invalid relationship target.");const n=s.world.npcs.find(item=>item.id===value.npcId);if(!n)return fail(state,"The person connected to this event could not be found.");const record=p.relationshipDetails[n.id]||(p.relationshipDetails[n.id]=makeRelationshipRecord(n,n.relationship));record.bond=clamp(record.bond+value.amount);record.sharedMoments++;n.relationship=record.bond;p.relationships[n.id]=record.bond}else if(p.skills[key]!==undefined)skillUp(p,key,value);else if(p[key]!==undefined)p[key]=clamp(p[key]+value)}if(ev.repeatable){s.world.eventCooldowns[ev.id]=s.world.stats.days}else if(!s.world.completedEvents.includes(ev.id)){s.world.completedEvents.push(ev.id)}log(s,choice.result,"event");s.world.pendingEvent=null;s.world.stats.events++;break}
 case "event-roll":{if(s.world.pendingEvent)return fail(state,"Resolve your current event first.");const day=s.world.stats.days;if(s.world.eventRollDay!==day){s.world.eventRollDay=day;s.world.eventRollsToday=0}if(s.world.eventRollsToday>=1)return fail(state,"You have already searched for an event today. Come back tomorrow.");const pool=getEventsForLocation(p.location).filter(event=>!s.world.completedEvents.includes(event.id)&&(!event.repeatable||day-(s.world.eventCooldowns[event.id]??-100000)>=Math.max(1,event.cooldownDays||1)));if(!pool.length)return fail(state,"There are no new local events available here.");s.world.eventRollsToday++;s.world.pendingEvent=pool[randomIndex(s,pool.length)].id;log(s,"A new opportunity or challenge appeared nearby.","event");break}
 case "join":{const o=s.world.organizations.find(item=>item.id===action.id);if(!o)return fail(state,"Organization not found.");if(p.relationships[o.id])return fail(state,"Already a member.");p.relationships[o.id]=1;p.organizationStanding[o.id]=10;o.members++;p.influence=clamp(p.influence+2);log(s,`Joined ${o.name}. Your initial standing is recorded separately from personal wealth.`,"social");break}
 case "business":if(p.business)return fail(state,"You already own a small business.");if(p.money<BUSINESS_STARTUP_COST)return fail(state,"Starting a business costs "+formatCurrency(BUSINESS_STARTUP_COST)+".");p.money-=BUSINESS_STARTUP_COST;p.business=createBusiness();log(s,"Founded a traveling-goods stall with opening cash and initial stock. The business now keeps its own books.","economy");break;
 case "business-invest":{if(!p.business)return fail(state,"You do not own a business.");const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.money)return fail(state,"Investment must be a whole-bronze amount within your available wallet.");const r=investBusiness(p.business,amount);if(!r.ok)return fail(state,r.message);p.money-=amount;p.business=r.business;log(s,r.message,"economy");break}
 case "business-restock":{if(!p.business)return fail(state,"You do not own a business.");const r=restockBusiness(p.business,action.quantity??5);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-price":{if(!p.business)return fail(state,"You do not own a business.");const r=changeBusinessPrice(p.business,action.price);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-draw":{if(!p.business)return fail(state,"You do not own a business.");const amount=action.amount;const r=drawBusiness(p.business,amount);if(!r.ok)return fail(state,r.message);p.business=r.business;p.money+=amount;log(s,r.message,"economy");break}
 case "business-repay":{if(!p.business)return fail(state,"You do not own a business.");const r=repayBusinessDebt(p.business,action.amount);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-supplier":{if(!p.business)return fail(state,"You do not own a business.");const r=signSupplierContract(p.business);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-loan":{if(!p.business)return fail(state,"You do not own a business.");const r=takeBusinessLoan(p.business,action.amount);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-hire":{if(!p.business)return fail(state,"You do not own a business.");const r=hireBusinessWorker(p.business);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-fire":{if(!p.business)return fail(state,"You do not own a business.");const r=dismissBusinessWorker(p.business);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "deposit":{const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.money)return fail(state,"Deposit must be a whole-coin amount within your wallet.");p.money-=amount;p.finance.savings+=amount;log(s,"Deposited "+formatCurrency(amount)+" into personal savings.","economy");break}
 case "withdraw":{const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.finance.savings)return fail(state,"Withdrawal must be within your savings balance.");p.finance.savings-=amount;p.money+=amount;log(s,"Withdrew "+formatCurrency(amount)+" from personal savings.","economy");break}
 case "personal-debt-repay":{const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.money||amount>p.finance.debt)return fail(state,"Choose a repayment within both your wallet and outstanding personal debt.");p.money-=amount;p.finance.debt-=amount;log(s,"Repaid "+formatCurrency(amount)+" of personal debt.","economy");break}
 case "property":if(p.properties.includes(action.id))return fail(state,"Already owned.");if(p.money<action.cost)return fail(state,"Not enough bronze.");p.money-=action.cost;p.properties.push(action.id);p.mood=clamp(p.mood+4);log(s,`Purchased ${action.name}. Your home life gained a little comfort.`,"economy");break;
 case "advance":return advanceTime(s,action.days||1);
 default:return fail(state,"Unknown action.");
 }
 p.health=clamp(p.health);p.energy=clamp(p.energy);p.focus=clamp(p.focus);p.mood=clamp(p.mood);p.reputation=clamp(p.reputation);validateState(s);return {state:s,ok:true,message:"Action completed."};
}
function dailyUpdate(state){
 const p=state.player,w=state.world,nextDay=w.stats.days+1;
 p.energy=clamp(p.energy+14);p.mana=clamp(p.mana+Math.ceil(getMaxMana(p)*0.35),0,getMaxMana(p));p.health=clamp(p.health+2);p.mood=clamp(p.mood-1);p.needs.rest=clamp(p.needs.rest+5);
 if(p.job&&w.stats.days%7<5&&p.job.lastShiftDay!==w.stats.days){p.job.missedShifts++;p.jobPerformance=clamp(p.jobPerformance-5);log(state,"You missed a scheduled shift at "+p.job.employer+". No wages were paid; repeated absences may affect your standing.","career")}
 if(p.job&&p.jobPerformance>=30){p.jobPerformance=0;p.reputation=clamp(p.reputation+2);log(state,"A monthly review at "+p.job.employer+" improved your reputation.","career")}
 if(p.business){p.business=operateBusinessDay(p.business,p.reputation,nextDay);if(p.business.lastDay.unitsSold>0||p.business.lastDay.profit!==0)log(state,"Business day: sold "+p.business.lastDay.unitsSold+" units, revenue "+formatCurrency(p.business.lastDay.revenue)+", costs "+formatCurrency(p.business.lastDay.costs)+", net "+formatCurrency(p.business.lastDay.profit)+".","economy")}
 const propertyUpkeep=p.properties.reduce((total,id)=>total+propertyUpkeepCost(id),0);
 if(propertyUpkeep>0){const paid=Math.min(p.money,propertyUpkeep),shortfall=propertyUpkeep-paid;p.money-=paid;p.finance.lifetimeExpenses+=propertyUpkeep;if(shortfall>0)p.finance.debt+=shortfall;log(state,"Property upkeep: "+formatCurrency(propertyUpkeep)+(shortfall>0?"; "+formatCurrency(shortfall)+" added to personal debt.":" paid from your wallet."),"economy")}
 for(const n of w.npcs){
  const schedule=buildNpcSchedule(n,nextDay),activity=schedule.afternoon;
  n.schedule=schedule;n.needs=n.needs||{rest:70,social:50,learning:50};
  if(n.activity!==activity){n.activity=activity;n.memories=(n.memories||[]).concat([{day:nextDay,activity,location:n.location,schedule:{...schedule}}]).slice(-20)}
  n.needs.rest=clamp(n.needs.rest-3);n.needs.social=clamp(n.needs.social-2);n.needs.learning=clamp(n.needs.learning-1);
  if(/rest|home|hobby/i.test(activity))n.needs.rest=clamp(n.needs.rest+8);
  if(/meeting|friends|neighbors|customers/i.test(activity))n.needs.social=clamp(n.needs.social+7);
  if(/study|lesson|research|review|notes/i.test(activity))n.needs.learning=clamp(n.needs.learning+7);
  const jobWords=n.job.toLowerCase().split(" ").filter(word=>word.length>3);
  const activityMatchesJob=jobWords.some(word=>activity.toLowerCase().includes(word))||/working|serving|teaching|patrolling|tending|harvesting|repairing|preparing remedies|assisting patients|inspecting/i.test(activity);
  n.jobPerformance=clamp((n.jobPerformance||0)+(activityMatchesJob?2:-1),0,100);
  n.ageDays=(n.ageDays||0)+1;
  if(n.ageDays>=360){n.age++;n.ageDays=0;log(state,n.name+" celebrated another birthday.","world")}
  if(nextDay%7===0){
   n.wealth=Math.max(0,n.wealth+(n.job.toLowerCase().includes("student")?0:n.jobPerformance>=25?2:0));
   if(n.goal&&n.jobPerformance>=50&&n.skill<20)n.skill=Math.min(20,n.skill+1);
   if(n.goalStatus==="active")n.goalProgress=Math.min(100,(n.goalProgress||0)+(n.jobPerformance>=25?2:1));
   if(n.goalProgress>=100&&n.goalStatus==="active"){n.goalStatus="completed";log(state,n.name+" completed a long-term personal goal: "+n.goal+".","world")}
  }
  if(nextDay%30===0){
   const job=n.job.toLowerCase(),chance=job.includes("caravan")||job.includes("planner")?0.35:job.includes("merchant")||job.includes("market")?0.2:0.08;
   if(randomUnit(state)<chance){
    const destinations=locations.filter(place=>place.name!==n.location);
    if(destinations.length){const previous=n.location;n.location=destinations[randomIndex(state,destinations.length)].name;n.memories=(n.memories||[]).concat([{day:nextDay,activity:"Traveled from "+previous+" to "+n.location,location:n.location}]).slice(-20)}
   }
  }
 }
 w.stats.days++;
 p.timeOfDay=DAY_START_MINUTES;
 p.day++;if(p.day>30){p.day=1;p.month++;if(p.month>3){p.month=1;p.season=(p.season+1)%4;if(p.season===0){p.age++;p.year++;w.stats.years++;log(state,"A new year begins. You are now "+p.age+".","milestone")}}}
 if(!w.pendingEvent&&randomUnit(state)<0.08){const pool=getEventsForLocation(p.location);if(pool.length){const ev=pool[randomIndex(state,pool.length)];w.pendingEvent=ev.id;log(state,"A local event is unfolding: "+ev.title+".","event")}}
}
export function advanceTime(state,days=1){if(!Number.isInteger(days)||days<1||days>360)return fail(state,"Advance between 1 and 360 days at a time.");if(state.world.pendingEvent)return fail(state,"Resolve the active event before advancing time.");const s=clone(state);for(let day=0;day<days;day++){dailyUpdate(s);}log(s,`Time advanced by ${days} day(s).`,"time");validateState(s);return {state:s,ok:true,message:`Advanced ${days} day(s).`}}
export function saveGame(state){try{validateState(state);const previous=localStorage.getItem(SAVE_KEY);if(previous){try{const parsed=JSON.parse(previous);validateState(parsed);localStorage.setItem(SAVE_KEY+"-backup",previous)}catch{}}const payload=JSON.stringify(state);localStorage.setItem(SAVE_KEY,payload);return true}catch{return false}}
export function loadGame(){try{const raw=localStorage.getItem(SAVE_KEY)||localStorage.getItem(SAVE_KEY+"-backup")||localStorage.getItem("everrealm-save-v16-backup")||localStorage.getItem("everrealm-save-v16")||localStorage.getItem("everrealm-save-v15-backup")||localStorage.getItem("everrealm-save-v15")||localStorage.getItem("everrealm-save-v14-backup")||localStorage.getItem("everrealm-save-v14")||localStorage.getItem("everrealm-save-v13-backup")||localStorage.getItem("everrealm-save-v13")||localStorage.getItem("everrealm-save-v12-backup")||localStorage.getItem("everrealm-save-v12")||localStorage.getItem("everrealm-save-v11-backup")||localStorage.getItem("everrealm-save-v11")||localStorage.getItem("everrealm-save-v10-backup")||localStorage.getItem("everrealm-save-v10")||localStorage.getItem("everrealm-save-v9-backup")||localStorage.getItem("everrealm-save-v9")||localStorage.getItem("everrealm-save-v8-backup")||localStorage.getItem("everrealm-save-v8")||localStorage.getItem("everrealm-save-v7-backup")||localStorage.getItem("everrealm-save-v7")||localStorage.getItem("everrealm-save-v6-backup")||localStorage.getItem("everrealm-save-v6")||localStorage.getItem("everrealm-save-v5-backup")||localStorage.getItem("everrealm-save-v5")||localStorage.getItem("everrealm-save-v4")||localStorage.getItem("everrealm-save-v3")||localStorage.getItem("everrealm-save-v2")||localStorage.getItem("everrealm-save-v1");if(!raw)return null;const parsed=JSON.parse(raw);if(parsed.version< SAVE_VERSION)return migrateSave(parsed);validateState(parsed);return parsed}catch{try{const backup=JSON.parse(localStorage.getItem(SAVE_KEY+"-backup"));if(backup.version<SAVE_VERSION)return migrateSave(backup);validateState(backup);return backup}catch{return null}}}
function migrateBusinessRecord(oldBusiness){
 if(!oldBusiness)return null;
 const base=createBusiness(oldBusiness.name||"Traveling Goods");
 if(Number.isFinite(oldBusiness.cash)){
  const unitCost=Number.isFinite(oldBusiness.unitCost)?oldBusiness.unitCost:base.unitCost;
  const employees=Array.isArray(oldBusiness.employees)?oldBusiness.employees.slice(0,3).map((worker,index)=>{const record=worker&&typeof worker==="object"?worker:{};return {...record,id:"worker-"+(index+1),role:"Shop assistant",dailyWage:Number.isInteger(record.dailyWage)&&record.dailyWage>0?record.dailyWage:2,productivity:Number.isInteger(record.productivity)&&record.productivity>0?Math.min(3,record.productivity):1}}):[];
  return {...base,...oldBusiness,referencePrice:Number.isFinite(oldBusiness.referencePrice)?oldBusiness.referencePrice:unitCost*2,inventory:{...base.inventory,...oldBusiness.inventory},employees,dailyWages:employees.reduce((total,worker)=>total+worker.dailyWage,0),lastDay:{...base.lastDay,...(oldBusiness.lastDay||{})},inventoryPurchasesTotal:oldBusiness.inventoryPurchasesTotal??0,ownerDrawTotal:oldBusiness.ownerDrawTotal??0,debtRepaidTotal:oldBusiness.debtRepaidTotal??0};
 }
 return {...base,cash:Math.max(0,oldBusiness.capital??20),daysOpen:Math.max(0,oldBusiness.daysOpen||0),profitTotal:oldBusiness.profit||0};
} 
function migrateCombatRecord(oldCombat){
 const fallback=weaponCatalog[0],old=oldCombat||{},inventory=Array.isArray(old.inventory)?old.inventory.filter(id=>weaponCatalog.some(item=>item.id===id)):[old.weapon?.id||fallback.id];
 if(!inventory.length)inventory.push(fallback.id);
 const equippedId=inventory.includes(old.weapon?.id)?old.weapon.id:inventory[0];
 const weaponConditions={...(old.weaponConditions||{})};
 for(const id of inventory){const item=weaponCatalog.find(weapon=>weapon.id===id);weaponConditions[id]=Number.isInteger(weaponConditions[id])?Math.max(0,Math.min(item.durability,weaponConditions[id])):id===old.weapon?.id&&Number.isInteger(old.weapon?.condition)?Math.max(0,Math.min(item.durability,old.weapon.condition)):item.durability}
 const equipped=weaponCatalog.find(item=>item.id===equippedId)||fallback;
 return {swordStyle:swordStyles.some(style=>style.id===old.swordStyle)?old.swordStyle:"balanced-form",inventory,weaponConditions,weapon:{...equipped,condition:weaponConditions[equippedId]},proficiency:{practiceSword:0,spear:0,dagger:0,staff:0,greatsword:0,...old.proficiency}};
}
export function migrateSave(old){
 if(!old||![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16].includes(old.version))throw new Error("Unsupported legacy save");
 const s=freshGame(old.player||{}),previousWorld=old.world||{},previousDays=previousWorld.stats?.days||0;
 s.player={...s.player,...old.player,mana:Number.isFinite(old.player?.mana)?clamp(old.player.mana,0,getMaxMana({...s.player,...old.player,skills:{...s.player.skills,...old.player?.skills}})):getMaxMana({...s.player,...old.player,skills:{...s.player.skills,...old.player?.skills}}),lightUntilDay:Number.isInteger(old.player?.lightUntilDay)?old.player.lightUntilDay:-1,wardCharges:Number.isInteger(old.player?.wardCharges)?clamp(old.player.wardCharges,0,3):0,skills:{...s.player.skills,...old.player?.skills,swordsmanship:old.player?.skills?.swordsmanship||0},training:{magic:{...freshTraining().magic,...old.player?.training?.magic},swordsmanship:{...freshTraining().swordsmanship,...old.player?.training?.swordsmanship}},combat:migrateCombatRecord(old.player?.combat),location:"Vaeldorn",courseProgress:old.player?.courseProgress||{},jobPerformance:old.player?.jobPerformance||0,job:old.player?.job?{...jobs.find(job=>job.id===old.player.job.id),...old.player.job,workplace:jobs.find(job=>job.id===old.player.job.id)?.workplace||"Vaeldorn",completedShifts:Number.isInteger(old.player.job.completedShifts)?old.player.job.completedShifts:0,missedShifts:Number.isInteger(old.player.job.missedShifts)?old.player.job.missedShifts:0,lastShiftDay:Number.isInteger(old.player.job.lastShiftDay)?old.player.job.lastShiftDay:-1}:null,business:migrateBusinessRecord(old.player?.business),finance:old.player?.finance||{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0}};
 s.world={...s.world,chronicle:Array.isArray(previousWorld.chronicle)?previousWorld.chronicle:[],stats:previousWorld.stats||s.world.stats,market:previousWorld.market||s.world.market,events:Array.isArray(previousWorld.events)?previousWorld.events:[],pendingEvent:previousWorld.pendingEvent||null,completedEvents:Array.isArray(previousWorld.completedEvents)?previousWorld.completedEvents.filter(id=>events.some(event=>event.id===id)):[],eventCooldowns:previousWorld.eventCooldowns&&typeof previousWorld.eventCooldowns==="object"?previousWorld.eventCooldowns:{},eventRollDay:Number.isInteger(previousWorld.eventRollDay)?previousWorld.eventRollDay:-1,eventRollsToday:Number.isInteger(previousWorld.eventRollsToday)?Math.max(0,Math.min(1,previousWorld.eventRollsToday)):0,rng:previousWorld.rng&&Number.isInteger(previousWorld.rng.seed)&&previousWorld.rng.seed>0&&previousWorld.rng.seed<=0xffffffff&&Number.isInteger(previousWorld.rng.draws)&&previousWorld.rng.draws>=0?previousWorld.rng:{seed:hashSeed(s.player.name+"|"+previousDays),draws:0},npcs:Array.isArray(previousWorld.npcs)?previousWorld.npcs.map(npc=>migrateNpcRecord(npc,previousDays)):s.world.npcs,visitedLocations:Array.isArray(previousWorld.visitedLocations)?previousWorld.visitedLocations.filter(id=>locations.some(location=>location.id===id)):["vaeldorn"],discoveries:Array.isArray(previousWorld.discoveries)?previousWorld.discoveries.filter(item=>locationDiscoveries.some(discovery=>discovery.id===item.id)).map(item=>({...item})):[]};
 if(!s.world.visitedLocations.includes("vaeldorn"))s.world.visitedLocations.unshift("vaeldorn");
 const savedDetails=old.player?.relationshipDetails||{},legacy=old.player?.relationships||{};
 s.player.relationshipDetails=Object.fromEntries(s.world.npcs.map(npc=>{const saved=savedDetails[npc.id]||{},bond=Number.isFinite(saved.bond)?saved.bond:Number.isFinite(legacy[npc.id])?legacy[npc.id]:npc.relationship;return [npc.id,{...makeRelationshipRecord(npc,bond),...saved,milestones:Array.isArray(saved.milestones)?saved.milestones:[25,50,75].filter(level=>bond>=level)}]}));
 s.player.regionalReputation={...s.player.regionalReputation,...(old.player?.regionalReputation||{})};
 s.player.regionalReputationDay=Number.isInteger(old.player?.regionalReputationDay)?old.player.regionalReputationDay:-1;
 s.player.organizationStanding={...(old.player?.organizationStanding||{})};
 s.version=SAVE_VERSION;validateState(s);return s
}
export function exportSave(state){return JSON.stringify(state,null,2)}
export function importSave(json){const parsed=JSON.parse(json);const migrated=parsed.version<SAVE_VERSION?migrateSave(parsed):parsed;validateState(migrated);return migrated}
export function resetGame(){localStorage.removeItem(SAVE_KEY);localStorage.removeItem(SAVE_KEY+"-backup");localStorage.removeItem("everrealm-save-v16");localStorage.removeItem("everrealm-save-v16-backup");localStorage.removeItem("everrealm-save-v15");localStorage.removeItem("everrealm-save-v15-backup");localStorage.removeItem("everrealm-save-v14");localStorage.removeItem("everrealm-save-v14-backup");localStorage.removeItem("everrealm-save-v13");localStorage.removeItem("everrealm-save-v13-backup");localStorage.removeItem("everrealm-save-v12");localStorage.removeItem("everrealm-save-v12-backup");localStorage.removeItem("everrealm-save-v11");localStorage.removeItem("everrealm-save-v11-backup");localStorage.removeItem("everrealm-save-v10");localStorage.removeItem("everrealm-save-v10-backup");localStorage.removeItem("everrealm-save-v9");localStorage.removeItem("everrealm-save-v9-backup");localStorage.removeItem("everrealm-save-v8");localStorage.removeItem("everrealm-save-v8-backup");localStorage.removeItem("everrealm-save-v7");localStorage.removeItem("everrealm-save-v7-backup");localStorage.removeItem("everrealm-save-v6");localStorage.removeItem("everrealm-save-v6-backup");localStorage.removeItem("everrealm-save-v5");localStorage.removeItem("everrealm-save-v4");localStorage.removeItem("everrealm-save-v3");localStorage.removeItem("everrealm-save-v2");localStorage.removeItem(LEGACY_SAVE_KEY);return freshGame()}
export {courses,jobs,spells,locations,locationDiscoveries,locationRoutes,events,trainingInstructors,swordStyles,sparringOpponents,weaponCatalog,npcHouseholds};
