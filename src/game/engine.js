import { seasons, locations, courses, jobs, spells, npcSeed, events, organizations, trainingInstructors, swordStyles, sparringOpponents } from "./content.js";
import { ACTION_RULES, validatePlayerCommand } from "./command-validation.js";
import { canInteractWithNpc } from "./npc-routines.js";
import { wrapSave, unwrapSave } from "./save-integrity.js";
import { canon } from "./canon.js";
import { createLivingLedger, validateLivingLedger, simulateMarketMonth, tradeGoods, goodsCatalog } from "./living-ledger.js";
import { simulateTradeLogistics, CANONICAL_CORRIDORS } from "./trade-routes.js";
import { ensureRumorState, createRumorState, seedRumor, applyMonthlyRumorPropagation } from "./rumor-propagation.js";
import { BUSINESS_STARTUP_COST, BUSINESS_CATALOG, BUSINESS_LIMIT, getBusinessType, createBusiness, validateBusiness, operateBusinessDay, investBusiness, changeBusinessPrice, drawBusiness, repayBusinessDebt, hireBusinessWorker, dismissBusinessWorker, formatCurrency } from "./economy.js";
import { simulateNpcDay } from "./npc-simulation.js";
import { simulatePopulationMigration } from "./population-migration.js";
import { PROPERTY_CATALOG, createHousingState, ensureHousingState, validateHousingState, purchaseProperty, rentHome, setHome, leaseProperty, cancelPropertyLease, maintainProperty, leaveRentalHome, settleHousingDay } from "./housing.js";
import { purchaseBusinessInputs, produceBusinessGoods, settleBusinessSales, businessMarketDemandFactor, businessMarketSettlementCapacity, createBusinessSupplierContract, cancelBusinessSupplierContract, processBusinessSupplierContracts } from "./business-market.js";
import { ensureLivelihoodState, pursuePath, setAsidePath, settleLivelihoodMonth } from "./livelihood.js";
import { ensureMagicState, createMagicState, regenMana } from "./magic.js";
import { learnSpell, getSpell } from "./spells.js";
import { examineRank } from "./examinations.js";
import { startResearch, investResearch } from "./research.js";
import { createSpell } from "./spell-creation.js";
import { resolveSpellStrike } from "./spell-combat.js";
import { chooseNpcAction, resolveNpcStrike } from "./npc-combat-ai.js";
import { applyPracticalMagic } from "./practical-magic.js";
import { buyResearchMaterial } from "./research-economy.js";
import { createBirth, advanceChildhood, applyChildhoodDecision, applyChildhoodMonth } from "./reincarnation.js";
import { resolveLocationId, getLocation } from "./world/locations.js";
import { canTravel } from "./world/travel-graph.js";
import { riverRoute } from "./world/vael-river.js";
import { ensureDungeonState, advanceDungeonMonth, clearDungeon, resolveOutbreak, nearbyTravelPenalty, createDungeonRegistry } from "./dungeons.js";
import { ensureGuildState, joinGuild, offerContract, acceptContract, setParty, resolveExpedition, expireContracts } from "./guilds.js";
import { ensureGovernance, applyMonthlyGovernance, createGovernance } from "./governance.js";
import { applyMonthlyTreasuryServices } from "./treasury-services.js";
import { ensureReputationAudiences, applyMonthlyReputationDecay, applyReputationEvidence, createReputationAudiencesState } from "./reputation-audiences.js";
import { ensureSocialStanding, applyMonthlySocialStanding, createSocialStandingState } from "./social-standing.js";
import { ensureCurrency, exchange, borrow, repay, boundConfidence } from "./currency.js";
import { ensureHousehold, marryNpc, haveChild, advanceHouseholdYear, setWill, settleEstate } from "./family.js";

export const SAVE_KEY = "everrealm-save-v13";
export const LEGACY_SAVE_KEY = "everrealm-save-v1";
export const SAVE_VERSION = 13;
const freshTraining = () => ({magic:{control:0,theory:0,sessions:0,practiceXP:0,dailySessions:0,lastTrainingDay:-1},swordsmanship:{technique:0,footwork:0,sessions:0,practiceXP:0,dailySessions:0,lastTrainingDay:-1}});
const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (value,min=0,max=100) => Math.max(min,Math.min(max,value));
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
 const npc={...item,traits:[...item.traits],ageDays:0,activity:"At home",memories:[],routineSeed:hashSeed(item.id),goalProgress:0,goalStatus:"active"};
 npc.schedule=buildNpcSchedule(npc,0);npc.activity=npc.schedule.afternoon;return npc;
}
function migrateNpcRecord(npc,day){
 const migrated={...npc,traits:Array.isArray(npc.traits)?npc.traits:[],memories:Array.isArray(npc.memories)?npc.memories:[],routineSeed:Number.isInteger(npc.routineSeed)&&npc.routineSeed>0&&npc.routineSeed<=0xffffffff?npc.routineSeed:hashSeed(npc.id),goalProgress:Number.isFinite(npc.goalProgress)?npc.goalProgress:0,goalStatus:npc.goalStatus==="completed"?"completed":"active"};
 const schedule=buildNpcSchedule(migrated,day);
 migrated.schedule=npc.schedule&&typeof npc.schedule.morning==="string"?npc.schedule:schedule;
 migrated.activity=typeof npc.activity==="string"&&npc.activity!=="At home"?npc.activity:migrated.schedule.afternoon;
 return migrated;
}
const ACTION_MINUTES = Object.fromEntries(Object.entries(ACTION_RULES).map(([type,rule])=>[type,rule.minutes]));
const ACTION_ENERGY_COST = Object.fromEntries(Object.entries(ACTION_RULES).map(([type,rule])=>[type,rule.energy]));
const makeId = state => {const base="log-"+state.world.stats.days+"-"+state.world.stats.actions+"-"+state.world.chronicle.length;let id=base,suffix=1;while(state.world.chronicle.some(entry=>entry.id===id)){id=base+"-"+suffix++;}return id;};
const log = (state,text,kind="personal") => {
  state.world.chronicle.unshift({id:makeId(state),date:dateLabel(state),text,kind});
  state.world.chronicle=state.world.chronicle.slice(0,100);
};
export const dateLabel = state => `${seasons[state.player.season]} ${state.player.month}, Year ${state.player.year}`;
export const totalSkill = state => Object.values(state.player.skills).reduce((sum,value)=>sum+value,0);
export const getCourse = id => courses.find(item=>item.id===id);
export const getJob = id => jobs.find(item=>item.id===id);

function hydrateLoadedState(state){
  if(!state?.player||!state?.world)return state;
  ensureBusinessPortfolio(state.player);
  ensureHousingState(state.player);
  ensureLivelihoodState(state.player);
  ensureMagicState(state.player);
  ensureGuildState(state.player);
  ensureDungeonState(state.world);
  ensureGovernance(state.world);
  ensureCurrency(state.world);
  ensureHousehold(state.player);
  return state;
}
function ensureBusinessPortfolio(player){
 if(!Array.isArray(player.businesses))player.businesses=player.business?[clone(player.business)]:[];
 if(player.business){
  const index=player.businesses.findIndex(item=>item.id===player.business.id);
  if(index<0)player.businesses.push(clone(player.business));
  else if(!player.activeBusinessId||player.activeBusinessId===player.business.id)player.businesses[index]=clone(player.business);
  player.activeBusinessId=player.business.id;
 }else if(player.activeBusinessId){
  player.business=clone(player.businesses.find(item=>item.id===player.activeBusinessId)||null);
 }
 if(!player.business&&player.businesses.length){
  player.business=clone(player.businesses[0]);
  player.activeBusinessId=player.business.id;
 }
}
function syncActiveBusiness(player){
 if(!player.business)return;
 if(!Array.isArray(player.businesses))player.businesses=[];
 const index=player.businesses.findIndex(item=>item.id===player.business.id);
 if(index<0)player.businesses.push(clone(player.business));
 else player.businesses[index]=clone(player.business);
 player.activeBusinessId=player.business.id;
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
 const birth = createBirth(character);
 return {
  version:SAVE_VERSION,
  player:{name:birth.name,firstName:birth.firstName,lastName:birth.lastName,pronouns:character.pronouns||"they/them",age:0,stage:birth.stage,year:1042,season:0,month:1,day:1,timeOfDay:8*60,location:birth.birthplace,locationId:birth.birthplace,kingdomId:birth.kingdomId,family:birth.family,childhood:birth.childhood,occupation:"Newborn",education:"Not yet of age",magic:"Unawakened",money:0,health:100,energy:70,mood:80,focus:40,reputation:0,influence:0,needs:{rest:80,social:40,learning:20},skills:{knowledge:0,magic:0,swordsmanship:0,business:0,craft:0,exploration:0,social:0,fitness:0},training:freshTraining(),combat:{swordStyle:"balanced-form",weapon:{id:"practice-sword",condition:100},proficiency:{practiceSword:0}},traits:["Newborn"],courses:[],courseProgress:{},credentials:[],job:null,experience:0,jobPerformance:0,spellbook:[],properties:[],housing:createHousingState(),business:null,businesses:[],activeBusinessId:null,inventory:{},finance:{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0},relationships:{},livelihood:{version:1,activePaths:[],history:[],lastUpdatedDay:0},magicState:createMagicState(),licenses:[],conditions:[],reputationAudiences:createReputationAudiencesState(),socialStanding:createSocialStandingState(),rumors:createRumorState()},
  world:{setting:{title:canon.title,canonAuthority:"approved-story-bible",timelineMode:"canon-respectful"},dungeons:createDungeonRegistry(),governance:createGovernance(),npcOutcomes:[],npcHouseholdRecords:[],locations:locations.map(item=>({...item})),npcs:npcSeed.map(createNpcState),organizations:organizations.map(item=>({...item})),market:{food:4,books:8,herbs:5,materials:10},livingLedger:createLivingLedger(createWorldSeed(character)),events:[],pendingEvent:null,chronicle:[],rng:{seed:createWorldSeed(character),draws:0},stats:{actions:0,days:0,years:0,events:0}},
  settings:{autosave:true,compact:false}
 };
}
export function validateState(state){
 if(!state||state.version!==SAVE_VERSION||!state.player||!state.world)throw new Error("Unsupported or invalid save data");
 const p=state.player,w=state.world;
 if(typeof p.name!=="string"||!p.name.trim()||p.name.length>64)throw new Error("Invalid character name");
 if(!Number.isFinite(p.money)||p.money<0||p.money>Number.MAX_SAFE_INTEGER)throw new Error("Wallet must be a valid non-negative number");
 if(!p.inventory||typeof p.inventory!=="object"||Array.isArray(p.inventory))throw new Error("Invalid player inventory");
 for(const [id,quantity] of Object.entries(p.inventory)){if(!goodsCatalog.some(good=>good.id===id)||!Number.isInteger(quantity)||quantity<0||quantity>1000000)throw new Error("Invalid inventory stack");}
 for(const key of ["health","energy","mood","focus","reputation","influence"])if(!Number.isFinite(p[key])||p[key]<0||p[key]>100)throw new Error(key+" must be between 0 and 100");
 if(!Number.isInteger(p.age)||p.age<0||!Number.isInteger(p.year)||p.year<1)throw new Error("Invalid age or year");
 if(!Number.isInteger(p.day)||p.day<1||p.day>30||!Number.isInteger(p.month)||p.month<1||p.month>3||!Number.isInteger(p.season)||p.season<0||p.season>3)throw new Error("Invalid game calendar");
 if(!Number.isInteger(p.timeOfDay)||p.timeOfDay<0||p.timeOfDay>=24*60)throw new Error("Invalid time of day");
 if(!p.skills||Object.values(p.skills).some(value=>!Number.isFinite(value)||value<0||value>100000))throw new Error("Invalid skill values");
 if(!p.finance||![p.finance.savings,p.finance.debt,p.finance.lifetimeIncome,p.finance.lifetimeExpenses].every(value=>Number.isFinite(value)&&value>=0))throw new Error("Invalid personal finance ledger");
 if(p.business)validateBusiness(p.business);
 if(p.housing)validateHousingState(p.housing,p.properties);
 if(p.businesses!==undefined&&(!Array.isArray(p.businesses)||p.businesses.length>BUSINESS_LIMIT||new Set(p.businesses.map(item=>item.id)).size!==p.businesses.length))throw new Error("Invalid business portfolio");
 if(Array.isArray(p.businesses))for(const business of p.businesses)validateBusiness(business);
 if(p.activeBusinessId!==undefined&&p.activeBusinessId!==null&&(!Array.isArray(p.businesses)||!p.businesses.some(item=>item.id===p.activeBusinessId)))throw new Error("Invalid active business selection");
 if(!p.combat||!swordStyles.some(style=>style.id===p.combat.swordStyle)||p.combat.weapon?.id!=="practice-sword"||!Number.isInteger(p.combat.weapon.condition)||p.combat.weapon.condition<0||p.combat.weapon.condition>100||!Number.isInteger(p.combat.proficiency?.practiceSword)||p.combat.proficiency.practiceSword<0)throw new Error("Invalid combat equipment or style");
 if(!p.training||!Number.isInteger(w.stats?.days)||!["magic","swordsmanship"].every(track=>{const record=p.training[track];return record&&["sessions","practiceXP","dailySessions",...(track==="magic"?["control","theory"]:["technique","footwork"])].every(key=>Number.isInteger(record[key])&&record[key]>=0&&record[key]<=1000000)&&Number.isInteger(record.lastTrainingDay)&&record.lastTrainingDay>=-1&&record.lastTrainingDay<=w.stats.days&&record.dailySessions<=100;}))throw new Error("Invalid combat training record");
 if(!p.needs||Object.values(p.needs).some(value=>!Number.isFinite(value)||value<0||value>100))throw new Error("Invalid needs values");
 if(!Array.isArray(p.courses)||!Array.isArray(p.credentials)||!Array.isArray(p.spellbook)||!Array.isArray(p.properties))throw new Error("Invalid player progression data");
 if(new Set(p.courses).size!==p.courses.length||p.courses.some(id=>!courses.some(course=>course.id===id)))throw new Error("Invalid enrolled courses");
 if(new Set(p.credentials).size!==p.credentials.length||new Set(p.spellbook).size!==p.spellbook.length)throw new Error("Duplicate progression rewards");
 if(!p.courseProgress||Object.entries(p.courseProgress).some(([id,progress])=>!p.courses.includes(id)||!Number.isInteger(progress)||progress<0||progress>3))throw new Error("Invalid course progress");
 if(p.job&&(!Number.isFinite(p.job.salary)||p.job.salary<0||!jobs.some(job=>job.id===p.job.id)))throw new Error("Invalid employment record");
 if(!Array.isArray(w.npcs)||!Array.isArray(w.chronicle)||!Array.isArray(w.organizations)||!Array.isArray(w.locations))throw new Error("Invalid world data");
 if(!w.rng||!Number.isInteger(w.rng.seed)||w.rng.seed<1||w.rng.seed>0xffffffff||!Number.isInteger(w.rng.draws)||w.rng.draws<0)throw new Error("Invalid world random state");
 if(!w.setting||w.setting.title!==canon.title||w.setting.canonAuthority!=="approved-story-bible")throw new Error("Missing canon setting metadata");
 if(!w.locations.some(location=>location.id==="vaeldorn"&&location.name==="Vaeldorn"&&location.unlocked))throw new Error("Canon starting region is missing");
 if(w.npcs.some(npc=>typeof npc.name!=="string"||!Number.isFinite(npc.age)||npc.age<0||!Number.isFinite(npc.wealth)||npc.wealth<0||!Number.isFinite(npc.relationship)||npc.relationship<0||npc.relationship>100||!Number.isInteger(npc.routineSeed)||npc.routineSeed<1||npc.routineSeed>0xffffffff||!Number.isFinite(npc.goalProgress)||npc.goalProgress<0||npc.goalProgress>100||!["active","completed"].includes(npc.goalStatus)||!npc.schedule||!["morning","afternoon","evening"].every(slot=>typeof npc.schedule[slot]==="string")))throw new Error("Invalid NPC record");
 if(w.organizations.some(org=>!Number.isFinite(org.members)||org.members<0||!Number.isFinite(org.treasury)||org.treasury<0))throw new Error("Invalid organization data");
 if(!w.market||Object.values(w.market).some(price=>!Number.isFinite(price)||price<1))throw new Error("Invalid market prices");
 validateLivingLedger(w.livingLedger);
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
 const validation=validatePlayerCommand(state,action);
 if(!validation.ok)return fail(state,validation.reason);
 const s=clone(state),p=s.player,cost=ACTION_ENERGY_COST[action.type]??8;
 ensureBusinessPortfolio(p);ensureHousingState(p);
 if(action.type==="sleep"){
  if(p.timeOfDay<19*60&&p.energy>10)return fail(state,"It is too early to sleep. Finish your day or rest when exhausted.");
 }else{
  const minutes=ACTION_MINUTES[action.type]||0;
  p.timeOfDay+=minutes;
 }
 if(p.energy<cost)return fail(state,"You're too tired for that. Rest first.");
 p.energy=clamp(p.energy-cost);p.focus=clamp(p.focus+2);s.world.stats.actions++;
 switch(action.type){
 case "study":skillUp(p,"knowledge");p.needs.learning=clamp(p.needs.learning+12);p.focus=clamp(p.focus+4);log(s,"Studied independently. Knowledge and focus improved.");break;
 case "study-course":{const message=advanceCourse(p,action.id);if(!message)return fail(state,"Enroll in this course first.");skillUp(p,"knowledge",1);p.needs.learning=clamp(p.needs.learning+15);log(s,message,"education");break}
 case "train":skillUp(p,"fitness");p.health=clamp(p.health+2);log(s,"Completed training. Fitness improved.");break;
 case "craft":skillUp(p,"craft");log(s,"Practiced a craft and refined your technique.");break;
 case "social":{const n=s.world.npcs.find(item=>item.id===action.npc);if(n){const slot=p.timeOfDay<12*60?"morning":p.timeOfDay<18*60?"afternoon":"evening";if(!canInteractWithNpc(n,p.location,slot,locations))return fail(state,n.name+" is not nearby. Travel to "+(n.location||"their current location")+" to speak with them.");}skillUp(p,"social");p.needs.social=clamp(p.needs.social+18);if(n){n.relationship=clamp(n.relationship+5);p.relationships[n.id]=n.relationship;n.memories=(n.memories||[]).concat([{day:s.world.stats.days,playerAction:"Talked",bond:n.relationship}]).slice(-12)}log(s,n?"Spent time with "+n.name+". Your bond grew.":"Spent time connecting with the community.");p.reputationAudiences=applyReputationEvidence(ensureReputationAudiences(p),{audience:"local-residents",delta:1,source:"social",day:s.world.stats.days,note:"community time"});break}
 case "explore":skillUp(p,"exploration");p.reputation=clamp(p.reputation+1);log(s,`Explored ${p.location} and discovered a little more of the area.`,"discovery");break;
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
   const style=swordStyles.find(item=>item.id===(action.styleId||p.combat.swordStyle));
   if(!style)return fail(state,"Choose a recognized sword style.");
   p.combat.swordStyle=style.id;
   if(p.combat.weapon.condition<=0)return fail(state,"Your practice sword needs repair before further weapon training.");
   p.combat.weapon.condition=Math.max(0,p.combat.weapon.condition-1);
  }
  const record=p.training[track];record[focus]+=instructor?instructor.quality:1;record.sessions++;
  if(track==="swordsmanship"&&focus==="technique")p.combat.proficiency.practiceSword++;
  const progress=awardPractice(s,track,40,instructor?.quality||1);
  const progressNote=progress.skillGains?" Gained "+progress.skillGains+" skill level(s).":" Practice +"+progress.gainedXP+" XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next level.";
  if(track==="magic"){
   p.magic=p.skills.magic>=5?"Adept":p.skills.magic>=3?"Apprentice":p.skills.magic>=1?"Novice":"Unawakened";p.focus=clamp(p.focus-4);
   log(s,(instructor?"Received "+instructor.title.toLowerCase()+" instruction from "+instructor.name+". "+instructor.style:(focus==="control"?"Practiced controlled mana shaping under careful repetition.":"Studied mana principles and refined magical understanding."))+progressNote,"magic");
  }else log(s,(instructor?"Received "+instructor.title.toLowerCase()+" instruction from "+instructor.name+". "+instructor.style:(focus==="technique"?"Practiced sword forms, guard transitions, and measured technique.":"Worked on balance, distance, and deliberate footwork."))+progressNote,"training");
  break;
 }
 case "repair-weapon":{
  const missing=100-p.combat.weapon.condition;
  if(missing<=0)return fail(state,"Your practice sword is already in good condition.");
  const fee=Math.max(1,Math.ceil(missing/10));
  if(p.money<fee)return fail(state,"Repairing your practice sword costs "+formatCurrency(fee)+".");
  p.money-=fee;p.combat.weapon.condition=100;
  log(s,"Repaired your practice sword for "+formatCurrency(fee)+".", "equipment");
  break;
 }
 case "spar":{
  const opponent=sparringOpponents.find(item=>item.id===action.opponentId);
  if(!opponent)return fail(state,"Choose a valid sparring partner.");
  if(p.combat.weapon.condition<5)return fail(state,"Your practice sword needs repair before sparring.");
  const style=swordStyles.find(item=>item.id===p.combat.swordStyle);
  const score=p.skills.swordsmanship*3+p.training.swordsmanship.technique*2+p.training.swordsmanship.footwork+p.combat.proficiency.practiceSword+(style?.bonus||0);
  p.combat.weapon.condition=Math.max(0,p.combat.weapon.condition-5);
  if(score>=opponent.challenge){const progress=awardPractice(s,"swordsmanship",50);p.training.swordsmanship.technique++;p.combat.proficiency.practiceSword+=2;p.reputation=clamp(p.reputation+1);log(s,"Completed a successful controlled sparring session against "+opponent.name+" using "+style.name+". +"+progress.gainedXP+" practice XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next skill level.", "combat");}
  else{const progress=awardPractice(s,"swordsmanship",20);p.health=clamp(p.health-3);p.training.swordsmanship.footwork++;log(s,"Lost the practice exchange against "+opponent.name+". Reviewed footwork and timing; +"+progress.gainedXP+" practice XP. No serious injury occurred.", "combat");}
  break;
 }
 case "magic":{const progress=awardPractice(s,"magic",30);p.magic=p.skills.magic>=5?"Adept":p.skills.magic>=3?"Apprentice":p.skills.magic>=1?"Novice":"Unawakened";p.focus=clamp(p.focus-4);log(s,"Practiced magic. +"+progress.gainedXP+" practice XP; "+progress.remainingXP+"/"+progress.nextThreshold+" toward the next skill level.","magic");break}
 case "sleep":{p.energy=clamp(p.energy+50);p.health=clamp(p.health+4);p.mood=clamp(p.mood+6);p.needs.rest=clamp(p.needs.rest+25);log(s,"You rested for the night. The calendar advances only when you choose to begin the next month.","time");break}
 case "rest":p.energy=clamp(p.energy+35);p.health=clamp(p.health+5);p.mood=clamp(p.mood+6);p.needs.rest=clamp(p.needs.rest+20);log(s,"Rested and recovered.");break;
 case "course":{const c=getCourse(action.id);if(!c)return fail(state,"Course not found.");if(p.money<c.cost)return fail(state,"Not enough money for tuition.");if(p.courses.includes(c.id))return fail(state,"Already enrolled in this course.");p.money-=c.cost;p.courses.push(c.id);p.courseProgress[c.id]=0;log(s,`Enrolled in ${c.name}. Complete three focused study sessions to earn the credential.`,"education");break}
 case "apply":{const j=getJob(action.id);if(!j)return fail(state,"Job not found.");if(p.skills[j.skill]<j.required)return fail(state,`Need ${j.required} ${j.skill} skill to qualify.`);p.job={...j};p.occupation=j.title;p.jobPerformance=0;log(s,`Accepted a position as ${j.title} at ${j.employer}.`,"career");break}
 case "spell":{const sp=spells.find(item=>item.id===action.id);if(!sp)return fail(state,"Spell not found.");if(p.skills.magic<sp.skill)return fail(state,"Magic skill is too low to learn this spell.");if(!p.spellbook.includes(sp.id))p.spellbook.push(sp.id);p.focus=clamp(p.focus-2);if(sp.id==="mend"){p.health=clamp(p.health+5);p.energy=clamp(p.energy+4)}log(s,`Learned ${sp.name}: ${sp.description}`,"magic");break}
 case "travel":{
  const fromId = p.locationId || resolveLocationId(p.location);
  const toId = action.id;
  const gate = canTravel(fromId, toId, p.licenses || []);
  if (!gate.ok) return fail(state, gate.message);
  if (gate.edge.mode === "river") {
    const river = riverRoute(fromId, toId);
    if (river && river.access === "licensed-river-pass" && !(p.licenses || []).includes("river-pass")) {
      return fail(state, "A river pass is required for this stretch.");
    }
  }
  const penalty = nearbyTravelPenalty(s.world, fromId);
  const dest = getLocation(toId);
  if (p.money < gate.edge.cost + penalty) return fail(state, "Not enough money for this journey.");
  p.money -= gate.edge.cost + penalty;
  p.locationId = dest.id;
  p.location = dest.name;
  p.energy = clamp(p.energy - Math.min(20, Math.ceil(gate.edge.minutes / 30)));
  log(s, "Traveled to " + dest.name + " by " + gate.edge.mode + ". Cost " + gate.edge.cost + ".", "discovery");
  break;
 }
 case "pursue":{const r=pursuePath(p, action.path, s.world.stats.days);if(!r.ok)return fail(state,r.message);log(s,r.message,"life");break}
 case "set-aside":{const r=setAsidePath(p, action.path, s.world.stats.days);log(s,r.message,"life");break}
 case "learn-spell":{ensureMagicState(p);const r=learnSpell(p.magicState, action.id);if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "cast":{ensureMagicState(p);if((p.conditions||[]).some(item=>item.id==="spell-fatigue"))return fail(state,"Spell fatigue prevents another casting today.");const foe={name:action.target||"practice target",health:action.health??40};const r=resolveSpellStrike(p, foe, action.id);if(!r.ok)return fail(state,r.message);p.conditions=[...(p.conditions||[]),{id:"spell-fatigue",untilDay:s.world.stats.days+1}];if(p.health<=0){p.health=15;p.conditions.push({id:"incapacitated",untilDay:s.world.stats.days+2});log(s,"You are incapacitated and recover under care. Permanent death is not applied.","combat")}if(foe.health<=0)log(s,foe.name+" is defeated.","combat");log(s,r.message,"combat");break}
 case "examine":{ensureMagicState(p);const r=examineRank(p.magicState, action.rank, action.evidence||{});if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "research":{ensureMagicState(p);const r=startResearch(p.magicState, action.school, s.world.stats.days);if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "research-invest":{ensureMagicState(p);const r=investResearch(p.magicState, action.school, action.material, action.amount);if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "create-spell":{ensureMagicState(p);const r=createSpell(p.magicState, action.draft||{});if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "practical-magic":{ensureMagicState(p);const r=applyPracticalMagic(p, action.id);if(!r.ok)return fail(state,r.message);log(s,r.message,"magic");break}
 case "buy-research-material":{ensureMagicState(p);const region=p.kingdomId||"vaeldorn";const market=s.world.livingLedger.kingdoms[region];if(!market)return fail(state,"No regional market.");const r=buyResearchMaterial(p, market, action.item, action.quantity||1);if(!r.ok)return fail(state,r.message);log(s,r.message,"economy");break}
 case "npc-spar":{if((p.conditions||[]).some(item=>item.id==="bruised")&&action.dangerous===true)return fail(state,"A bruise prevents another dangerous bout.");const npc={name:action.name||"Instructor",health:action.health??80,skill:action.skill||2,spell:action.spell||null};const choice=chooseNpcAction(npc,p,s.world.rng.seed);if(choice.action==="strike"){const r=resolveNpcStrike(npc,p);const dangerous=action.dangerous===true;if(dangerous){p.conditions=[...(p.conditions||[]),{id:"bruised",untilDay:s.world.stats.days+3}];p.reputation=clamp(p.reputation-1)}else{p.training.swordsmanship.practiceXP+=10}log(s,choice.message+" "+r.message+(dangerous?" You are bruised and cannot take another dangerous bout until it heals.":" Practice improved."),"combat")}else log(s,choice.message,"combat");break}
 case "childhood-decision":{if(p.age>=16)return fail(state,"Childhood decisions are closed.");const r=applyChildhoodDecision(p,action.id);if(!r.ok)return fail(state,r.message);log(s,r.message,"milestone");break}
 case "childhood-month":{if(p.age>=16)return fail(state,"Childhood months are closed.");const r=applyChildhoodMonth(p);if(!r.ok)return fail(state,r.message);log(s,r.message,"milestone");break}
 case "dungeon-clear":{ensureDungeonState(s.world);const r=clearDungeon(s.world, action.id, s.world.livingLedger.monthsSimulated);if(!r.ok)return fail(state,r.message);log(s,r.message,"discovery");break}
 case "dungeon-resolve":{ensureDungeonState(s.world);const r=resolveOutbreak(s.world, action.id);if(!r.ok)return fail(state,r.message);log(s,r.message,"world-event");break}
 case "buy":{const item=action.item,price=s.world.market[item];if(!price)return fail(state,"Item unavailable.");if(p.money<price)return fail(state,"Not enough bronze.");p.money-=price;if(item==="food"){p.health=clamp(p.health+8);p.mood=clamp(p.mood+4)}if(item==="books")p.focus=clamp(p.focus+8);if(item==="herbs")p.health=clamp(p.health+12);if(item==="materials")skillUp(p,"craft");log(s,"Purchased "+item+" for "+formatCurrency(price)+".","economy");break}
 case "market-trade":{const good=goodsCatalog.find(item=>item.id===action.item),quantity=action.quantity,side=action.side;if(!good||!Number.isInteger(quantity)||quantity<1||quantity>100||!["buy","sell"].includes(side))return fail(state,"Choose a valid item, quantity, and trade direction.");const market=s.world.livingLedger.kingdoms.vaeldorn;if(side==="sell"&&(p.inventory[good.id]||0)<quantity)return fail(state,"You do not have enough of that good to sell.");const trade=tradeGoods(market,good.id,quantity,side);if(!trade.ok)return fail(state,trade.message);if(side==="buy"){if(p.money<trade.total)return fail(state,"Not enough bronze for this market order.");p.money-=trade.total;p.inventory[good.id]=(p.inventory[good.id]||0)+quantity}else{p.inventory[good.id]-=quantity;p.money+=trade.total} s.world.livingLedger.kingdoms.vaeldorn=trade.market;log(s,trade.message+" Total: "+formatCurrency(trade.total)+".","economy");p.reputationAudiences=applyReputationEvidence(ensureReputationAudiences(p),{audience:"merchants",delta:side==="sell"?1:0,source:"market-trade",day:s.world.stats.days,note:"market activity"});break}
 case "event":{const ev=events.find(item=>item.id===s.world.pendingEvent),choice=ev?.choices.find(item=>item.label===action.choice);if(!choice)return fail(state,"Event choice not found.");for(const [key,value]of Object.entries(choice.effect)){if(key==="money")p.money=Math.max(0,p.money+value);else if(p.skills[key]!==undefined)skillUp(p,key,value);else if(p[key]!==undefined)p[key]=clamp(p[key]+value);else if(key==="relationship"){const n=s.world.npcs[0];n.relationship=clamp(n.relationship+value);p.relationships[n.id]=n.relationship}}log(s,choice.result,"event");s.world.pendingEvent=null;s.world.stats.events++;break}
 case "event-roll":{if(s.world.pendingEvent)return fail(state,"Resolve your current event first.");const pool=getEventsForLocation(p.location);if(!pool.length)return fail(state,"There are no local events available here yet.");s.world.pendingEvent=pool[randomIndex(s,pool.length)].id;log(s,"A new opportunity or challenge appeared nearby.","event");break}
 case "join":{ensureGuildState(p);const r=joinGuild(p, s.world.organizations, action.id);if(!r.ok)return fail(state,r.message);p.influence=clamp(p.influence+2);log(s,r.message,"social");break}
 case "contract-offer":{ensureGuildState(p);ensureDungeonState(s.world);const dungeon=s.world.dungeons.dungeons.find(item=>item.id===action.id);if(!dungeon)return fail(state,"Unknown dungeon.");const r=offerContract(p, dungeon);if(!r.ok)return fail(state,r.message);log(s,r.message,"social");break}
 case "contract-accept":{ensureGuildState(p);const r=acceptContract(p, action.id, s.world.livingLedger.monthsSimulated);if(!r.ok)return fail(state,r.message);log(s,r.message,"social");break}
 case "party-set":{ensureGuildState(p);const r=setParty(p, action.id, action.party||[]);if(!r.ok)return fail(state,r.message);log(s,r.message,"social");break}
 case "expedition-resolve":{ensureGuildState(p);const r=resolveExpedition(p, s.world, action.id, s.world.livingLedger.monthsSimulated);if(!r.ok)return fail(state,r.message);log(s,r.message,"discovery");break}
 case "exchange":{ensureCurrency(s.world);const r=exchange(s.world, s.world.livingLedger, action.from, action.to, action.amount);if(!r.ok)return fail(state,r.message);log(s,r.message,"economy");break}
 case "borrow":{ensureCurrency(s.world);const r=borrow(p, s.world, s.world.livingLedger, action.index, action.amount);if(!r.ok)return fail(state,r.message);log(s,r.message,"economy");break}
 case "repay":{const r=repay(p, s.world.livingLedger, action.id, action.amount);if(!r.ok)return fail(state,r.message);log(s,r.message,"economy");break}
 case "business":{
  if(p.businesses.length>=BUSINESS_LIMIT)return fail(state,"Your current portfolio is at its limit of "+BUSINESS_LIMIT+" businesses.");
  const type=getBusinessType(action.businessType||"merchant-stall");
  if(!type)return fail(state,"That business type is not available.");
  if(p.money<type.startupCost)return fail(state,"Starting a "+type.name+" costs "+formatCurrency(type.startupCost)+".");
  const sameType=p.businesses.filter(item=>item.businessType===type.id).length;
  const id=type.id==="merchant-stall"&&sameType===0?"traveling-goods":type.id+"-"+(sameType+1);
  const business=createBusiness(type.name,type.id,id);business.regionId="vaeldorn";
  p.money-=type.startupCost;p.businesses.push(business);p.business=clone(business);p.activeBusinessId=business.id;
  log(s,"Founded "+type.name+" in Vaeldorn. It now operates as part of your business portfolio.","economy");break;
 }
 case "business-select":{
  const selected=p.businesses.find(item=>item.id===action.id);
  if(!selected)return fail(state,"That business is not in your portfolio.");
  p.business=clone(selected);p.activeBusinessId=selected.id;log(s,"Switched management to "+selected.name+".","economy");break;
 }
 case "business-contract":{
  if(!p.business)return fail(state,"You do not own a business.");
  const regionId=p.business.regionId||"vaeldorn",market=s.world.livingLedger.kingdoms[regionId];
  const result=createBusinessSupplierContract(p.business,market,action.quantity??5);
  if(!result.ok)return fail(state,result.message);
  p.business=result.business;log(s,result.message+" Delivery begins next month.","economy");break;
 }
 case "business-contract-cancel":{
  if(!p.business)return fail(state,"You do not own a business.");
  const result=cancelBusinessSupplierContract(p.business,action.id);
  if(!result.ok)return fail(state,result.message);
  p.business=result.business;log(s,result.message,"economy");break;
 }
 case "business-invest":{if(!p.business)return fail(state,"You do not own a business.");const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.money)return fail(state,"Investment must be a whole-bronze amount within your available wallet.");const r=investBusiness(p.business,amount);if(!r.ok)return fail(state,r.message);p.money-=amount;p.business=r.business;log(s,r.message,"economy");break}
 case "business-restock":{if(!p.business)return fail(state,"You do not own a business.");const regionId=p.business.regionId||"vaeldorn";const market=s.world.livingLedger.kingdoms[regionId];if(!market)return fail(state,"Your business is not connected to a known regional market.");const r=purchaseBusinessInputs(p.business,market,action.quantity??5);if(!r.ok)return fail(state,r.message);p.business={...r.business,regionId};s.world.livingLedger.kingdoms[regionId]=r.market;log(s,r.message+" Inputs are ready for production.","economy");break}
 case "business-price":{if(!p.business)return fail(state,"You do not own a business.");const r=changeBusinessPrice(p.business,action.price);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-draw":{if(!p.business)return fail(state,"You do not own a business.");const amount=action.amount;const r=drawBusiness(p.business,amount);if(!r.ok)return fail(state,r.message);p.business=r.business;p.money+=amount;log(s,r.message,"economy");break}
 case "business-repay":{if(!p.business)return fail(state,"You do not own a business.");const r=repayBusinessDebt(p.business,action.amount);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-hire":{if(!p.business)return fail(state,"You do not own a business.");const r=hireBusinessWorker(p.business);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "business-fire":{if(!p.business)return fail(state,"You do not own a business.");const r=dismissBusinessWorker(p.business);if(!r.ok)return fail(state,r.message);p.business=r.business;log(s,r.message,"economy");break}
 case "deposit":{const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.money)return fail(state,"Deposit must be a whole-coin amount within your wallet.");p.money-=amount;p.finance.savings+=amount;log(s,"Deposited "+formatCurrency(amount)+" into personal savings.","economy");break}
 case "withdraw":{const amount=action.amount;if(!Number.isInteger(amount)||amount<1||amount>p.finance.savings)return fail(state,"Withdrawal must be within your savings balance.");p.finance.savings-=amount;p.money+=amount;log(s,"Withdrew "+formatCurrency(amount)+" from personal savings.","economy");break}
 case "property":{const result=purchaseProperty(p,action.id);if(!result.ok)return fail(state,result.message);p.mood=clamp(p.mood+4);log(s,result.message,"economy");break;}
 case "property-rent":{const result=rentHome(p);if(!result.ok)return fail(state,result.message);log(s,result.message+" Rent is settled daily.","economy");break;}
 case "property-home":{const result=setHome(p,action.id);if(!result.ok)return fail(state,result.message);log(s,result.message,"economy");break;}
 case "property-lease":{const result=leaseProperty(p,action.propertyId,action.tenantId,s.world.npcs);if(!result.ok)return fail(state,result.message);log(s,result.message,"economy");break;}
 case "property-unlease":{const result=cancelPropertyLease(p,action.id);if(!result.ok)return fail(state,result.message);log(s,result.message,"economy");break;}
 case "property-maintain":{const result=maintainProperty(p,action.id);if(!result.ok)return fail(state,result.message);log(s,result.message,"economy");break;}
 case "property-leave-rental":{const result=leaveRentalHome(p);if(!result.ok)return fail(state,result.message);log(s,result.message,"economy");break;}
 case "settle-estate":{const r=settleEstate(p);if(!r.ok)return fail(state,r.message);log(s,r.message,"milestone");break}
 case "set-will":{const r=setWill(p, action.id);if(!r.ok)return fail(state,r.message);log(s,r.message,"milestone");break}
 case "have-child":{const r=haveChild(p, p.year);if(!r.ok)return fail(state,r.message);log(s,r.message,"milestone");break}
 case "marry":{const n=s.world.npcs.find(item=>item.id===action.npc);const r=marryNpc(p, n);if(!r.ok)return fail(state,r.message);log(s,r.message,"social");break}
 case "advance-month":return advanceMonth(s);
 case "advance":return advanceTime(s,action.days||1);
 default:return fail(state,"Unknown action.");
 }
 p.health=clamp(p.health);p.energy=clamp(p.energy);p.focus=clamp(p.focus);p.mood=clamp(p.mood);p.reputation=clamp(p.reputation);syncActiveBusiness(p);validateState(s);return {state:s,ok:true,message:"Action completed."};
}
function dailyUpdate(state,{suppressEvents=false}={}){
 const p=state.player,w=state.world,nextDay=w.stats.days+1;
 ensureBusinessPortfolio(p);ensureHousingState(p);ensureMagicState(p);ensureLivelihoodState(p);
 regenMana(p.magicState, nextDay);
 if (p.conditions) p.conditions = p.conditions.filter(item => item.untilDay > nextDay);
 p.energy=clamp(p.energy+14);p.health=clamp(p.health+2);p.mood=clamp(p.mood-1);p.needs.rest=clamp(p.needs.rest+5);
 if(p.job){p.money+=p.job.salary;p.finance.lifetimeIncome+=p.job.salary;p.experience++;p.jobPerformance++;if(p.jobPerformance>=30){p.jobPerformance=0;p.reputation=clamp(p.reputation+2);log(state,"A monthly review at "+p.job.employer+" improved your reputation.","career")}}
 if(p.businesses.length){
  p.businesses=p.businesses.map(business=>{
   const regionId=business.regionId||"vaeldorn",market=w.livingLedger.kingdoms[regionId];
   if(!market)return business;
   const production=produceBusinessGoods(business,market);
   let updatedBusiness=production.business,activeMarket=production.market;
   const demandFactor=businessMarketDemandFactor(activeMarket,updatedBusiness.productGoodId);
   updatedBusiness=operateBusinessDay(updatedBusiness,p.reputation,demandFactor,businessMarketSettlementCapacity(activeMarket,updatedBusiness));
   activeMarket=settleBusinessSales(activeMarket,updatedBusiness,updatedBusiness.lastDay.unitsSold);
   w.livingLedger.kingdoms[regionId]=activeMarket;
   if(production.produced>0)log(state,updatedBusiness.name+" produced "+production.produced+" "+updatedBusiness.productGoodId+" for the local market.","economy");
   if(updatedBusiness.lastDay.unitsSold>0)log(state,updatedBusiness.name+" day: sold "+updatedBusiness.lastDay.unitsSold+" units, revenue "+formatCurrency(updatedBusiness.lastDay.revenue)+", costs "+formatCurrency(updatedBusiness.lastDay.costs)+", net "+formatCurrency(updatedBusiness.lastDay.profit)+".","economy");else if(updatedBusiness.debt>business.debt)log(state,updatedBusiness.name+" could not cover its operating costs and recorded additional debt.","economy");
   return updatedBusiness;
  });
  p.business=clone(p.businesses.find(item=>item.id===p.activeBusinessId)||p.businesses[0]);
  p.activeBusinessId=p.business.id;
 }
 const npcTick=simulateNpcDay(w.npcs,nextDay,p.location,buildNpcSchedule,locations);
 w.npcs=npcTick.npcs;
 const housingSettlement=settleHousingDay(p,w.npcs,w.livingLedger,nextDay);Object.assign(p,housingSettlement.player);w.npcs=housingSettlement.npcs;w.livingLedger=housingSettlement.ledger;
 w.npcOutcomes=[...(w.npcOutcomes||[]),...npcTick.outcomes].slice(-100);
 w.npcHouseholdRecords=[...(w.npcHouseholdRecords||[]),...housingSettlement.records,...npcTick.householdRecords].slice(-100);
 for(const outcome of npcTick.outcomes){
  if(outcome.type==="goal-completed")log(state,outcome.npcId+" completed a personal goal: "+outcome.goal+".","world");
  if(outcome.type==="employment-change")log(state,outcome.npcId+" advanced into "+outcome.job+".","career");
 }
 w.stats.days++;
 p.timeOfDay=DAY_START_MINUTES;
 p.day++;if(p.day>30){p.day=1;p.month++;for(const market of Object.values(w.livingLedger.kingdoms)){
 const updated=simulateMarketMonth(market);w.livingLedger.kingdoms[market.kingdomId]=updated;
 for(const event of updated.events||[]){
  if(!w.livingLedger.chronicle.some(entry=>entry.id===event.id)){w.livingLedger.chronicle.unshift(event);w.livingLedger.chronicle=w.livingLedger.chronicle.slice(0,200);}
  if(!w.chronicle.some(entry=>entry.eventId===event.id)){
   const description=event.type==="regional-shock"?(event.payload.shockType+" affected regional conditions"):(event.type==="shock-recovery"?(event.payload.shockType+" recovery was recorded"):"A regional market event was recorded");
   log(state,description+" in "+market.kingdomId+".","world-event");w.chronicle[0].eventId=event.id;
  }
 }
}
 for(let index=0;index<p.businesses.length;index++){
  const business=p.businesses[index],regionId=business.regionId||"vaeldorn",market=w.livingLedger.kingdoms[regionId];
  if(!market||!business.supplierContracts?.some(contract=>contract.active&&contract.nextDeliveryMonth<=market.month))continue;
  const result=processBusinessSupplierContracts(business,market);
  p.businesses[index]=result.business;w.livingLedger.kingdoms[regionId]=result.market;
  for(const delivery of result.deliveries)log(state,delivery.supplierName+" delivered "+delivery.quantity+" "+delivery.goodId+" to "+business.name+" for "+formatCurrency(delivery.total)+".","economy");
 }
 p.business=clone(p.businesses.find(item=>item.id===p.activeBusinessId)||p.businesses[0]||null);
const logisticsResult=simulateTradeLogistics(w.livingLedger, w.livingLedger.monthsSimulated);w.livingLedger=logisticsResult.ledger;if(logisticsResult.totalShipped>0||logisticsResult.totalLost>0)log(state,`Trade logistics moved ${logisticsResult.totalShipped} units and lost ${logisticsResult.totalLost} to risk.`,`world-event`);w.livingLedger.monthsSimulated++;const migration=simulatePopulationMigration(w.livingLedger);w.livingLedger=migration.ledger;if(migration.moved>0)log(state,migration.moved+" household(s) migrated between regions in response to safety, work, affordability, and regional conditions.","world-event");const dungeonTick=advanceDungeonMonth(w,w.livingLedger);for(const outbreak of dungeonTick.events){log(state,"Outbreak at "+outbreak.dungeonId+" in "+outbreak.kingdomId+" (severity "+outbreak.severity+"). Routes and markets are disrupted.","world-event");const seeded=seedRumor(ensureRumorState(p),{sourceEventId:"outbreak-"+outbreak.dungeonId+"-"+w.livingLedger.monthsSimulated,topic:"local-unrest",strength:4,originKingdomId:outbreak.kingdomId,audiences:["local-residents","city-watch"],startMonth:w.livingLedger.monthsSimulated,reliability:.8});if(seeded.ok)p.rumors=seeded.state;}expireContracts(p, w.livingLedger.monthsSimulated);const governanceTick=applyMonthlyGovernance(w, w.livingLedger);if(governanceTick.events.some(item=>item.spent>0))log(state,"Kingdom offices spent on public works or route relief.","world-event");const treasuryServices=applyMonthlyTreasuryServices(w.livingLedger);w.livingLedger=treasuryServices.ledger;if(treasuryServices.collected>0||treasuryServices.spent>0)log(state,"Treasury services: collected "+treasuryServices.collected+" in taxes and spent "+treasuryServices.spent+" on public services.","world-event");p.reputationAudiences=applyMonthlyReputationDecay(ensureReputationAudiences(p), w.livingLedger.monthsSimulated);const socialStandingTick=applyMonthlySocialStanding(ensureSocialStanding(p), w.livingLedger.monthsSimulated);if(socialStandingTick.overdue>0)log(state,socialStandingTick.overdue+" social obligation(s) became overdue.","social");const rumorTick=applyMonthlyRumorPropagation(ensureRumorState(p),w.livingLedger.monthsSimulated,CANONICAL_CORRIDORS.filter(route=>route.mode!=="sea").map(route=>[route.fromKingdom,route.toKingdom]));p.rumors=rumorTick.state;if(rumorTick.evidence.length)p.reputationAudiences=applyReputationEvidence(ensureReputationAudiences(p),rumorTick.evidence);if(rumorTick.expiredCount>0)log(state,rumorTick.expiredCount+" rumor(s) faded from public memory.","world-event");for(const market of Object.values(w.livingLedger.kingdoms||{}))boundConfidence(market);ensureCurrency(w);const livelihood=settleLivelihoodMonth(p);if(livelihood.notes.length)log(state,"Monthly livelihood: "+livelihood.notes.join(", ")+".","career");if(p.month>3){p.month=1;p.season=(p.season+1)%4;if(p.season===0){p.age++;p.year++;advanceChildhood(p);const familyNotes=advanceHouseholdYear(p);if(familyNotes.length)log(state,"Household: "+familyNotes.join(", ")+".","milestone");w.stats.years++;log(state,"A new year begins. You are now "+p.age+".","milestone")}}}
 if(!suppressEvents&&!w.pendingEvent&&randomUnit(state)<0.08){const pool=getEventsForLocation(p.location);if(pool.length){const ev=pool[randomIndex(state,pool.length)];w.pendingEvent=ev.id;log(state,"A local event is unfolding: "+ev.title+".","event")}}
}
export function advanceMonth(state){
 if(state.world.pendingEvent)return fail(state,"Resolve the active event before advancing the month.");
 const s=clone(state),start={month:s.player.month,season:s.player.season,year:s.player.year};
 let advancedDays=0;
 while(advancedDays<31&&s.player.month===start.month&&s.player.season===start.season&&s.player.year===start.year){
  dailyUpdate(s,{suppressEvents:true});advancedDays++;
 }
 if(s.player.month===start.month&&s.player.season===start.season&&s.player.year===start.year)return fail(state,"The calendar could not complete the current month.");
 log(s,"A new month begins. Your work, studies, relationships, and the wider realm have moved forward.","time");
 const pool=getEventsForLocation(s.player.location);
 if(pool.length&&randomUnit(s)<0.55){
  const event=pool[randomIndex(s,pool.length)];
  s.world.pendingEvent=event.id;
  log(s,"A new monthly event awaits your decision: "+event.title+".","event");
 }
 validateState(s);
 return {state:s,ok:true,message:s.world.pendingEvent?"A month has passed. A new event needs your attention.":"A month has passed. Your life and the world have progressed."};
}
export function advanceTime(state,days=1){if(!Number.isInteger(days)||days<1||days>360)return fail(state,"Advance between 1 and 360 days at a time.");if(state.world.pendingEvent)return fail(state,"Resolve the active event before advancing time.");const s=clone(state);let advancedDays=0;for(let day=0;day<days;day++){dailyUpdate(s);advancedDays++;if(s.world.pendingEvent)break;}log(s,`Time advanced by ${advancedDays} day(s).`,"time");validateState(s);return {state:s,ok:true,message:advancedDays<days?`Advanced ${advancedDays} day(s). A local event needs your attention.`:`Advanced ${advancedDays} day(s).`}}
export function saveGame(state){try{if(typeof localStorage==="undefined")return false;validateState(state);const backupKey=SAVE_KEY+"-backup";const current=localStorage.getItem(SAVE_KEY);let lastKnownGood=localStorage.getItem(backupKey);if(current){try{const parsed=JSON.parse(current);const previous=parsed?.format==="everrealm-save"?unwrapSave(parsed):parsed;const candidate=previous.version<SAVE_VERSION?migrateSave(previous):previous;ensureBusinessPortfolio(candidate.player);ensureHousingState(candidate.player);validateState(candidate);lastKnownGood=current}catch{}}const envelope=wrapSave(state,{tick:(state.world.stats.days*100000)+(state.world.stats.actions||0)});const payload=JSON.stringify(envelope);if(lastKnownGood)localStorage.setItem(backupKey,lastKnownGood);else if(!localStorage.getItem(backupKey))localStorage.setItem(backupKey,payload);localStorage.setItem(SAVE_KEY,payload);return true}catch{return false}}
export function loadGame(){if(typeof localStorage==="undefined")return null;const keys=[SAVE_KEY,SAVE_KEY+"-backup","everrealm-save-v10-backup","everrealm-save-v10","everrealm-save-v9-backup","everrealm-save-v9","everrealm-save-v8-backup","everrealm-save-v8","everrealm-save-v7-backup","everrealm-save-v7","everrealm-save-v6-backup","everrealm-save-v6","everrealm-save-v5-backup","everrealm-save-v5","everrealm-save-v4","everrealm-save-v3","everrealm-save-v2","everrealm-save-v1"];for(const key of keys){try{const raw=localStorage.getItem(key);if(!raw)continue;const parsed=JSON.parse(raw);const restored=parsed?.format==="everrealm-save"?unwrapSave(parsed):parsed;const candidate=restored.version<SAVE_VERSION?migrateSave(restored):hydrateLoadedState(restored);ensureBusinessPortfolio(candidate.player);ensureHousingState(candidate.player);validateState(candidate);return candidate}catch{continue}}return null}
function migrateBusinessRecord(oldBusiness){if(!oldBusiness)return null;const base=createBusiness(oldBusiness.name||"Traveling Goods");if(Number.isFinite(oldBusiness.cash)){const unitCost=Number.isFinite(oldBusiness.unitCost)?oldBusiness.unitCost:base.unitCost;return {...base,...oldBusiness,referencePrice:Number.isFinite(oldBusiness.referencePrice)?oldBusiness.referencePrice:unitCost*2,inventory:{...base.inventory,...oldBusiness.inventory,inputs:{...base.inventory.inputs,...(oldBusiness.inventory?.inputs||{})}},inputGoodId:oldBusiness.inputGoodId||base.inputGoodId,productGoodId:oldBusiness.productGoodId||base.productGoodId,productionTotal:oldBusiness.productionTotal??0,marketPurchasesTotal:oldBusiness.marketPurchasesTotal??0,employees:Array.isArray(oldBusiness.employees)?oldBusiness.employees:[],lastDay:{...base.lastDay,...(oldBusiness.lastDay||{})},inventoryPurchasesTotal:oldBusiness.inventoryPurchasesTotal??0,ownerDrawTotal:oldBusiness.ownerDrawTotal??0,debtRepaidTotal:oldBusiness.debtRepaidTotal??0}}return {...base,cash:Math.max(0,oldBusiness.capital??20),daysOpen:Math.max(0,oldBusiness.daysOpen||0),profitTotal:oldBusiness.profit||0}} 
export function migrateSave(old){if(!old||![1,2,3,4,5,6,7,8,9,10,11,12].includes(old.version))throw new Error("Unsupported legacy save");const s=freshGame(old.player||{});const named=resolveLocationId(old.player?.location);const fromId=resolveLocationId(old.player?.locationId);const hasLegacyName=typeof old.player?.location==="string"&&old.player.location.length>0;const resolved=named||(hasLegacyName?null:fromId);s.player={...s.player,...old.player,age:Number.isInteger(old.player?.age)?old.player.age:s.player.age,skills:{...s.player.skills,...old.player?.skills,swordsmanship:old.player?.skills?.swordsmanship||0},training:{magic:{...freshTraining().magic,...old.player?.training?.magic},swordsmanship:{...freshTraining().swordsmanship,...old.player?.training?.swordsmanship}},combat:old.player?.combat||{swordStyle:"balanced-form",weapon:{id:"practice-sword",condition:100},proficiency:{practiceSword:0}},location:old.player?.location||"Vaeldorn",locationId:resolved,locationUnresolved:!resolved,courseProgress:old.player?.courseProgress||{},jobPerformance:old.player?.jobPerformance||0,business:migrateBusinessRecord(old.player?.business),inventory:old.player?.inventory||{},finance:old.player?.finance||{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0},money:Number.isFinite(old.player?.money)?old.player.money:s.player.money};const previousWorld=old.world||{},previousDays=previousWorld.stats?.days||0;s.world={...s.world,chronicle:Array.isArray(previousWorld.chronicle)?previousWorld.chronicle:[],stats:previousWorld.stats||s.world.stats,market:previousWorld.market||s.world.market,livingLedger:previousWorld.livingLedger||s.world.livingLedger,events:Array.isArray(previousWorld.events)?previousWorld.events:[],pendingEvent:previousWorld.pendingEvent||null,rng:previousWorld.rng&&Number.isInteger(previousWorld.rng.seed)&&previousWorld.rng.seed>0&&previousWorld.rng.seed<=0xffffffff&&Number.isInteger(previousWorld.rng.draws)&&previousWorld.rng.draws>=0?previousWorld.rng:{seed:hashSeed(s.player.name+"|"+previousDays),draws:0},npcs:Array.isArray(previousWorld.npcs)?previousWorld.npcs.map(npc=>migrateNpcRecord(npc,previousDays)):s.world.npcs,npcOutcomes:Array.isArray(previousWorld.npcOutcomes)?previousWorld.npcOutcomes:[],npcHouseholdRecords:Array.isArray(previousWorld.npcHouseholdRecords)?previousWorld.npcHouseholdRecords:[]};s.version=SAVE_VERSION;ensureBusinessPortfolio(s.player);ensureHousingState(s.player);ensureLivelihoodState(s.player);ensureMagicState(s.player);ensureDungeonState(s.world);ensureGuildState(s.player);ensureGovernance(s.world);ensureCurrency(s.world);validateState(s);return s}
export function exportSave(state){return JSON.stringify(state,null,2)}
export function importSave(json){const parsed=JSON.parse(json);const restored=parsed?.format==="everrealm-save"?unwrapSave(parsed):parsed;if(!restored||typeof restored!=="object"||Array.isArray(restored))throw new Error("Invalid save file");const migrated=restored.version<SAVE_VERSION?migrateSave(restored):hydrateLoadedState(restored);ensureBusinessPortfolio(migrated.player);ensureHousingState(migrated.player);validateState(migrated);return migrated}
export function resetGame(){localStorage.removeItem(SAVE_KEY);localStorage.removeItem(SAVE_KEY+"-backup");localStorage.removeItem("everrealm-save-v10");localStorage.removeItem("everrealm-save-v10-backup");localStorage.removeItem("everrealm-save-v9");localStorage.removeItem("everrealm-save-v9-backup");localStorage.removeItem("everrealm-save-v8");localStorage.removeItem("everrealm-save-v8-backup");localStorage.removeItem("everrealm-save-v7");localStorage.removeItem("everrealm-save-v7-backup");localStorage.removeItem("everrealm-save-v6");localStorage.removeItem("everrealm-save-v6-backup");localStorage.removeItem("everrealm-save-v5");localStorage.removeItem("everrealm-save-v4");localStorage.removeItem("everrealm-save-v3");localStorage.removeItem("everrealm-save-v2");localStorage.removeItem(LEGACY_SAVE_KEY);return freshGame()}
export {courses,jobs,spells,locations,events,trainingInstructors,swordStyles,sparringOpponents};
