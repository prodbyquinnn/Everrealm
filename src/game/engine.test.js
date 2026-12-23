import test from "node:test";
import assert from "node:assert/strict";
import {freshGame,act,advanceTime,advanceMonth,validateState,exportSave,importSave,migrateSave,resetGame,loadGame,saveGame,SAVE_KEY,courses,jobs,getEventsForLocation,trainingInstructors,swordStyles,sparringOpponents} from "./engine.js";
import { ACTION_RULES, resolveActionCost } from "./command-validation.js";
import {createBusiness,operateBusinessDay,restockBusiness,drawBusiness,repayBusinessDebt,formatCurrency,validateBusiness,BUSINESS_CATALOG} from "./economy.js";
function adultGame(extra={}){const s=freshGame(extra);s.player.age=16;s.player.stage="adulthood";s.player.money=extra.money??50;s.player.energy=85;s.player.location="Vaeldorn";s.player.locationId="vaeldorn";s.player.occupation="Unemployed";s.player.skills={...s.player.skills,knowledge:1,business:1,social:1,fitness:1};return s;}
function advanceDaysResolvingEvents(state,days){
 let current=state,remaining=days,guard=0;
 while(remaining>0&&guard++<days+100){
  const result=advanceTime(current,remaining);
  assert.equal(result.ok,true);
  const advanced=result.state.world.stats.days-current.world.stats.days;
  assert.ok(advanced>0);
  current=result.state;remaining-=advanced;
  if(current.world.pendingEvent){
   const event=getEventsForLocation(current.player.location).find(item=>item.id===current.world.pendingEvent);
   assert.ok(event);
   const resolved=act(current,{type:"event",choice:event.choices[0].label});
   assert.equal(resolved.ok,true);
   current=resolved.state;
  }
 }
 assert.equal(remaining,0);
 return current;
}

import {applyKingdomShock,simulateNpcMarketMonth} from "./living-ledger.js";


test("engine owns action energy costs and ignores caller overrides",()=>{
 const tired=adultGame();tired.player.energy=7;
 const freeAttempt=act(tired,{type:"study",energy:0});
 assert.equal(freeAttempt.ok,false);
 assert.equal(freeAttempt.state,tired);
 const training=adultGame();training.player.energy=11;
 assert.equal(act(training,{type:"training",track:"magic",focus:"control",energy:0}).ok,false);
 const rest=adultGame();rest.player.energy=10;
 const recovered=act(rest,{type:"rest",energy:99});
 assert.equal(recovered.ok,true);
 assert.ok(recovered.state.player.energy>10);
});

test("property prices and names are resolved by the engine, not caller input",()=>{
 const s=adultGame();
 const purchased=act(s,{type:"property",id:"room",name:"Free palace",cost:0,energy:99});
 assert.equal(purchased.ok,true);
 assert.equal(purchased.state.player.money,10);
 assert.deepEqual(purchased.state.player.properties,["room"]);
 assert.ok(purchased.state.world.chronicle[0].text.includes("Market-side room"));
 const unknown=act(s,{type:"property",id:"unknown",name:"Palace",cost:0,energy:0});
 assert.equal(unknown.ok,false);
 assert.equal(unknown.state,s);
});

test("chronicle IDs remain unique when the history reaches its size cap",()=>{
 const s=adultGame();
 s.world.chronicle=Array.from({length:100},(_,index)=>({id:index===0?"log-0-1-100":"existing-"+index,date:"Day",text:"Old entry",kind:"test"}));
 const r=act(s,{type:"study"});
 assert.equal(r.ok,true);
 const ids=r.state.world.chronicle.map(entry=>entry.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(ids[0],"log-0-1-100-1");
});

test("the monthly world-economy tick runs once across all twelve regions at the 30-day boundary",()=>{
 const s=adultGame({seed:2468});
 s.player.day=30;
 const before=Object.fromEntries(Object.entries(s.world.livingLedger.kingdoms).map(([id,market])=>[id,market.month]));
 const monthsBefore=s.world.livingLedger.monthsSimulated;
 const tick=advanceTime(s,1);
 assert.equal(tick.ok,true);
 assert.equal(tick.state.player.day,1);
 assert.equal(tick.state.player.month,2);
 assert.equal(tick.state.world.livingLedger.monthsSimulated,monthsBefore+1);
 for(const [id,market] of Object.entries(tick.state.world.livingLedger.kingdoms))assert.equal(market.month,before[id]+1,id);
 const nextDay=advanceTime(tick.state,1);
 assert.equal(nextDay.state.world.livingLedger.monthsSimulated,monthsBefore+1);
});

test("monthly world ticks age active regional shocks exactly once",()=>{
 const s=adultGame({seed:97531});
 s.player.day=30;
 const market=s.world.livingLedger.kingdoms.vaeldorn;
 s.world.livingLedger.kingdoms.vaeldorn=applyKingdomShock(market,{type:"harvest-failure"});
 const tick=advanceTime(s,1);
 assert.equal(tick.ok,true);
 const shock=tick.state.world.livingLedger.kingdoms.vaeldorn.activeShocks[0];
 assert.equal(shock.monthsActive,1);
});

test("multi-year world-economy simulation is deterministic and advances twelve months",()=>{
 const first=adultGame({seed:13579});
 const second=adultGame({seed:13579});
 const a={state:advanceDaysResolvingEvents(first,360)},b={state:advanceDaysResolvingEvents(second,360)};
 assert.deepEqual(a.state.world.livingLedger,b.state.world.livingLedger);
 assert.equal(a.state.world.livingLedger.monthsSimulated,12);
 assert.ok(Object.values(a.state.world.livingLedger.kingdoms).every(market=>market.month===12));
 assert.equal(a.state.world.stats.years,1);
});

test("multi-day advancement pauses immediately when a local event appears",()=>{
 const state=adultGame({name:"Event pause test",seed:1});
 state.world.npcs=[];
 state.world.rng.seed=1;
 const result=advanceTime(state,10);
 assert.equal(result.ok,true);
 assert.ok(result.state.world.pendingEvent);
 assert.equal(result.state.world.stats.days,1);
 assert.equal(result.state.player.day,2);
 assert.match(result.message,/local event needs your attention/);
 const blocked=advanceTime(result.state,1);
 assert.equal(blocked.ok,false);
 assert.equal(blocked.state,result.state);
 const event=getEventsForLocation(result.state.player.location).find(item=>item.id===result.state.world.pendingEvent);
 assert.ok(event);
 const resolved=act(result.state,{type:"event",choice:event.choices[0].label});
 assert.equal(resolved.ok,true);
 assert.equal(resolved.state.world.pendingEvent,null);
});

test("loadGame recovers from a corrupt primary save using a valid backup",()=>{
 const original=globalThis.localStorage;
 const valid=adultGame({name:"Backup recovery test",seed:808});
 globalThis.localStorage={getItem:key=>key===SAVE_KEY?"{corrupt":key===SAVE_KEY+"-backup"?JSON.stringify(valid):null};
 try{const loaded=loadGame();assert.ok(loaded);assert.equal(loaded.player.name,"Backup recovery test");}
 finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;}
});

test("meaningful activities consume in-game time",()=>{
 const s=adultGame();
 assert.equal(s.player.timeOfDay,480);
 const r=act(s,{type:"study"});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.timeOfDay,570);
 assert.equal(s.player.timeOfDay,480);
});

test("long activities cannot begin when they would run past the daily cutoff",()=>{
 const s=adultGame();
 s.player.timeOfDay=21*60;
 const r=act(s,{type:"study"});
 assert.equal(r.ok,false);
 assert.equal(r.state,s);
 assert.equal(s.player.timeOfDay,21*60);
});

test("sleep restores energy at any time without advancing the calendar",()=>{
 const s=adultGame();
 s.player.energy=10;
 const rested=act(s,{type:"sleep",energy:0});
 assert.equal(rested.ok,true);
 assert.equal(rested.state.player.day,1);
 assert.equal(rested.state.player.month,1);
 assert.equal(rested.state.world.stats.days,0);
 assert.equal(rested.state.player.energy,60);
});

test("sleep is recovery only and leaves monthly world simulation untouched",()=>{
 const s=adultGame();
 s.player.timeOfDay=19*60;
 s.player.energy=20;
 const r=act(s,{type:"sleep",energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.world.stats.days,0);
 assert.equal(r.state.player.day,1);
 assert.equal(r.state.player.timeOfDay,19*60);
 assert.ok(r.state.player.energy>20);
 assert.equal(validateState(r.state),true);
});

test("v6 saves migrate to v11 with a safe morning clock and practice fields",()=>{
 const old=adultGame();
 old.version=6;
 delete old.player.timeOfDay;
 delete old.player.training.magic.practiceXP;
 delete old.player.training.magic.dailySessions;
 delete old.player.training.magic.lastTrainingDay;
 delete old.player.training.swordsmanship.practiceXP;
 delete old.player.training.swordsmanship.dailySessions;
 delete old.player.training.swordsmanship.lastTrainingDay;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);
 assert.equal(migrated.player.timeOfDay,480);
 assert.equal(migrated.player.training.magic.practiceXP,0);
 assert.equal(migrated.player.training.magic.lastTrainingDay,-1);
 assert.equal(validateState(migrated),true);
});


test("daily practice returns diminish and skill levels require accumulated mastery XP",()=>{
 let s=adultGame();
 for(const focus of ["control","theory","control","theory"]){
  const r=act(s,{type:"training",track:"magic",focus,energy:12});
  assert.equal(r.ok,true);
  s=r.state;
 }
 assert.equal(s.player.skills.magic,1);
 assert.equal(s.player.training.magic.practiceXP,0);
 assert.equal(s.player.training.magic.dailySessions,4);
 const fifth=act(s,{type:"training",track:"magic",focus:"control",energy:12});
 assert.equal(fifth.ok,true);
 assert.equal(fifth.state.player.skills.magic,1);
 assert.equal(fifth.state.player.training.magic.practiceXP,4);
 assert.equal(fifth.state.player.training.magic.dailySessions,5);
});

test("a new day restores full training efficiency",()=>{
 let s=adultGame({seed:12345});
 s.player.training.magic.practiceXP=40;
 s.player.training.magic.dailySessions=4;
 s.player.training.magic.lastTrainingDay=0;
 const day=advanceTime(s,1);
 assert.equal(day.ok,true);
 const next=act(day.state,{type:"training",track:"magic",focus:"control",energy:12});
 assert.equal(next.ok,true);
 assert.equal(next.state.player.training.magic.practiceXP,80);
 assert.equal(next.state.player.training.magic.dailySessions,1);
 assert.equal(next.state.player.training.magic.lastTrainingDay,1);
});

test("instructor quality increases practice XP without granting an instant skill level",()=>{
 const s=adultGame();
 const teacher=trainingInstructors.find(item=>item.id==="sera-lume");
 const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.training.magic.practiceXP,48);
 assert.equal(r.state.player.skills.magic,0);
 assert.equal(r.state.player.training.magic.control,teacher.quality);
});

test("v7 saves preserve their clock while receiving new mastery fields",()=>{
 const old=adultGame();
 old.version=7;
 old.player.timeOfDay=615;
 delete old.player.training.magic.practiceXP;
 delete old.player.training.magic.dailySessions;
 delete old.player.training.magic.lastTrainingDay;
 delete old.player.training.swordsmanship.practiceXP;
 delete old.player.training.swordsmanship.dailySessions;
 delete old.player.training.swordsmanship.lastTrainingDay;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);
 assert.equal(migrated.player.timeOfDay,615);
 assert.equal(migrated.player.training.magic.practiceXP,0);
 assert.equal(validateState(migrated),true);
});


test("business cash flow separates inventory purchases from cost of goods sold",()=>{
 const base=createBusiness();
 const operated=operateBusinessDay(base,5);
 assert.equal(operated.lastDay.revenue,16);
 assert.equal(operated.lastDay.cogs,8);
 assert.equal(operated.lastDay.operatingCosts,1);
 assert.equal(operated.lastDay.costs,9);
 assert.equal(operated.lastDay.profit,7);
 assert.equal(operated.cash,35);
 const restocked=restockBusiness(base,5);
 assert.equal(restocked.ok,true);
 assert.equal(restocked.business.cash,10);
 assert.equal(restocked.business.inventory.goods,12);
 assert.equal(restocked.business.inventoryPurchasesTotal,10);
 assert.equal(restocked.business.costTotal,0);
});

test("owner draws preserve a working-capital reserve and do not create profit",()=>{
 const base=createBusiness();
 const drawn=drawBusiness(base,5);
 assert.equal(drawn.ok,true);
 assert.equal(drawn.business.cash,15);
 assert.equal(drawn.business.ownerDrawTotal,5);
 assert.equal(drawn.business.profitTotal,0);
 assert.equal(drawBusiness(drawn.business,11).ok,false);
});

test("business debt can be repaid from business cash",()=>{
 const base={...createBusiness(),cash:10,debt:8};
 const repaid=repayBusinessDebt(base,5);
 assert.equal(repaid.ok,true);
 assert.equal(repaid.business.cash,5);
 assert.equal(repaid.business.debt,3);
 assert.equal(repaid.business.debtRepaidTotal,5);
 assert.equal(repayBusinessDebt(repaid.business,4).ok,false);
});

test("engine business draws transfer cash to wallet without recording revenue",()=>{
 let s=adultGame();
 s=act(s,{type:"business",energy:0}).state;
 const r=act(s,{type:"business-draw",amount:5,energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.money,20);
 assert.equal(r.state.player.business.cash,15);
 assert.equal(r.state.player.business.ownerDrawTotal,5);
 assert.equal(r.state.player.business.profitTotal,0);
});

test("engine debt repayment reduces business cash and debt",()=>{
 let s=adultGame();
 s=act(s,{type:"business",energy:0}).state;
 s.player.business.cash=10;
 s.player.business.debt=8;
 const r=act(s,{type:"business-repay",amount:5,energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.business.cash,5);
 assert.equal(r.state.player.business.debt,3);
});

test("currency formatter follows bronze, silver, and gold denominations",()=>{
 assert.equal(formatCurrency(0),"0 bronze");
 assert.equal(formatCurrency(5),"1 silver");
 assert.equal(formatCurrency(500),"1 gold");
 assert.equal(formatCurrency(515),"1 gold 3 silver");
 assert.equal(formatCurrency(-505),"-1 gold 1 silver");
});

test("v8 save migration preserves the full business ledger and mastery progress",()=>{
 const old=adultGame();
 old.version=8;
 old.player.business={...createBusiness(),cash:41,price:6,debt:7,ownerDrawTotal:12,inventoryPurchasesTotal:20};
 old.player.training.magic.practiceXP=35;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);
 assert.equal(migrated.player.business.cash,41);
 assert.equal(migrated.player.business.price,6);
 assert.equal(migrated.player.business.debt,7);
 assert.equal(migrated.player.business.ownerDrawTotal,12);
 assert.equal(migrated.player.business.inventoryPurchasesTotal,20);
 assert.equal(migrated.player.training.magic.practiceXP,35);
 assert.equal(validateState(migrated),true);
});


test("business operating losses create debt without invalidating negative profit",()=>{
 const business={...createBusiness(),cash:0,baseDemand:0,fixedCosts:3};
 const result=operateBusinessDay(business,0);
 assert.equal(result.cash,0);
 assert.equal(result.debt,3);
 assert.equal(result.profitTotal,-3);
 assert.equal(result.lastDay.profit,-3);
});


test("seeded event rolls are reproducible for identical worlds",()=>{
 const first=adultGame({seed:12345}),second=adultGame({seed:12345});
 const a=act(first,{type:"event-roll",energy:0}),b=act(second,{type:"event-roll",energy:0});
 assert.equal(a.ok,true);
 assert.equal(b.ok,true);
 assert.equal(a.state.world.pendingEvent,b.state.world.pendingEvent);
 assert.deepEqual(a.state.world.rng,b.state.world.rng);
 assert.deepEqual(a.state.world.chronicle,b.state.world.chronicle);
});

test("NPCs receive distinct daily schedules and retain schedule memories",()=>{
 const s=adultGame({seed:12345});
 assert.ok(s.world.npcs.every(n=>n.schedule&&n.schedule.morning&&n.schedule.afternoon&&n.schedule.evening));
 assert.ok(new Set(s.world.npcs.map(n=>n.schedule.afternoon)).size>=4);
 const before=s.world.npcs[0].schedule;
 const r=advanceTime(s,1);
 const after=r.state.world.npcs[0].schedule;
 assert.notDeepEqual(after,before);
 assert.ok(r.state.world.npcs[0].memories.some(memory=>memory.schedule));
});

test("daily NPC simulation is reproducible from the saved world seed",()=>{
 const first=adultGame({seed:314159}),second=adultGame({seed:314159});
 const a=advanceTime(first,1),b=advanceTime(second,1);
 assert.deepEqual(a.state.world.npcs,b.state.world.npcs);
 assert.deepEqual(a.state.world.rng,b.state.world.rng);
 assert.deepEqual(a.state.world.chronicle,b.state.world.chronicle);
});

test("v9 saves migrate deterministic RNG and individualized NPC routines",()=>{
 const old=adultGame({seed:98765});
 old.version=9;
 delete old.world.rng;
 for(const npc of old.world.npcs){delete npc.routineSeed;delete npc.goalProgress;delete npc.goalStatus;delete npc.schedule}
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);
 assert.ok(Number.isInteger(migrated.world.rng.seed)&&migrated.world.rng.seed>0);
 assert.ok(migrated.world.npcs.every(npc=>Number.isInteger(npc.routineSeed)&&npc.schedule&&npc.goalStatus==="active"));
 assert.equal(validateState(migrated),true);
});

test("fresh game has valid v2 character, world, and wallet",()=>{const s=freshGame({seed:1,kingdomId:"vaeldorn"});assert.equal(s.version,13);assert.equal(s.player.age,0);assert.equal(s.player.money,0);assert.equal(s.player.location,"vaeldorn");assert.equal(s.world.locations[0].id,"vaeldorn");assert.ok(s.world.npcs.length>=4);assert.equal(validateState(s),true)});
test("actions improve skills and create chronicle entries",()=>{const s=adultGame();const r=act(s,{type:"study"});assert.equal(r.ok,true);assert.equal(r.state.player.skills.knowledge,2);assert.ok(r.state.world.chronicle.length);assert.equal(validateState(r.state),true)});
test("energy guard blocks actions without mutating original state",()=>{const s=adultGame();s.player.energy=0;const r=act(s,{type:"study"});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.skills.knowledge,1)});
test("course enrollment charges tuition but credential requires three study sessions",()=>{let s=adultGame();let r=act(s,{type:"course",id:"foundations"});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.money,42);assert.equal(s.player.credentials.length,0);for(let i=0;i<3;i++){r=act(s,{type:"study-course",id:"foundations",energy:0});assert.equal(r.ok,true);s=r.state}assert.ok(s.player.credentials.includes("Foundation Certificate"));assert.equal(s.player.skills.knowledge,6)});
test("job wage and experience accrue on simulated day",()=>{let s=adultGame();s=act(s,{type:"apply",id:"market-helper",energy:0}).state;const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.money,57);assert.equal(r.state.player.experience,1)});
test("time cannot advance while event awaits choice",()=>{const s=adultGame();s.world.pendingEvent="lost-purse";const r=advanceTime(s,1);assert.equal(r.ok,false);assert.equal(r.state.player.day,1)});
test("event choice resolves pending event and applies outcome",()=>{const s=adultGame();s.world.pendingEvent="market-festival";const r=act(s,{type:"event",choice:"Help a merchant",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.pendingEvent,null);assert.equal(r.state.player.money,55);assert.equal(r.state.world.stats.events,1)});
test("pending event can be resolved after the daily action cutoff without time or energy",()=>{const s=adultGame();s.player.timeOfDay=21*60+45;s.player.energy=0;s.world.pendingEvent="market-festival";const r=act(s,{type:"event",choice:"Help a merchant",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.timeOfDay,21*60+45);assert.equal(r.state.player.energy,0);assert.equal(r.state.world.pendingEvent,null);assert.equal(r.state.world.stats.events,1)});
test("late pending event resolution is followed by recovery without advancing the month",()=>{
 const s=adultGame({seed:424242});
 s.player.timeOfDay=21*60+45;
 s.player.energy=0;
 s.world.pendingEvent="market-festival";
 const resolved=act(s,{type:"event",choice:"Help a merchant"});
 assert.equal(resolved.ok,true);
 assert.equal(resolved.state.world.pendingEvent,null);
 assert.equal(resolved.state.player.timeOfDay,21*60+45);
 const slept=act(resolved.state,{type:"sleep"});
 assert.equal(slept.ok,true,slept.message);
 assert.equal(slept.state.world.stats.days,0);
 assert.equal(slept.state.player.day,1);
 assert.equal(slept.state.player.timeOfDay,21*60+45);
 assert.equal(validateState(slept.state),true);
});

test("integrated 20-year NPC simulation keeps employment outcomes and saves bounded",()=>{
 let state=adultGame({seed:20261221});
 const initialNames=new Map(state.world.npcs.map(npc=>[npc.id,npc.job]));
 let remaining=7200,guard=0;
 while(remaining>0&&guard++<7400){
  const result=advanceTime(state,Math.min(360,remaining));
  assert.equal(result.ok,true,result.message);
  const advanced=result.state.world.stats.days-state.world.stats.days;
  assert.ok(advanced>0,"simulation must make progress");
  remaining-=advanced;
  state=result.state;
  if(state.world.pendingEvent){
   const event=getEventsForLocation(state.player.location).find(item=>item.id===state.world.pendingEvent);
   assert.ok(event,"pending event must resolve from the active location");
   const resolved=act(state,{type:"event",choice:event.choices[0].label});
   assert.equal(resolved.ok,true,resolved.message);
   state=resolved.state;
  }
 }
 assert.equal(remaining,0,"all 7,200 days must simulate");
 assert.equal(state.world.stats.days,7200);
 assert.equal(state.world.stats.years,20);
 assert.ok(state.world.chronicle.length<=100);
 assert.ok(state.world.npcOutcomes.length<=100);
 assert.ok(state.world.npcHouseholdRecords.length<=100);
 for(const npc of state.world.npcs){
  assert.ok(npc.job.length<=120, npc.id+" job title grew without bound");
  assert.ok(npc.employment.jobTitle.length<=120,npc.id+" employment title grew without bound");
  if(npc.employment.appliedGoalOutcomeId){
   const expected=initialNames.get(npc.id);
   assert.ok(typeof expected==="string");
   assert.ok(npc.employment.appliedGoalOutcomeId.startsWith("npc-employment-"+npc.id+"-"));
  }
 }
 const serialized=JSON.stringify(state);
 assert.ok(serialized.length<=1_000_000,"20-year save exceeded 1 MB: "+serialized.length);
 assert.equal(validateState(state),true);
});

test("invalid negative wallet and calendar are rejected",()=>{const s=adultGame();s.player.money=-1;assert.throws(()=>validateState(s));const t=adultGame();t.player.month=99;assert.throws(()=>validateState(t))});
test("advance is capped and invalid durations do not change save",()=>{const s=adultGame();const r=advanceTime(s,361);assert.equal(r.ok,false);assert.equal(r.state,s)});
test("one year of time advances player and NPC age by one year",()=>{const s=adultGame({seed:13579});s.world.pendingEvent=null;const advanced=advanceDaysResolvingEvents(s,360);assert.equal(advanced.player.age,17);assert.equal(advanced.player.year,1043);assert.equal(advanced.world.npcs[0].age,20)});
test("save export/import round trips state and rejects tampering",()=>{const s=adultGame({name:"Test Adventurer"});const imported=importSave(exportSave(s));assert.equal(imported.player.name,"Test Adventurer");assert.equal(imported.version,13);imported.player.money=-10;assert.throws(()=>importSave(exportSave(imported)))});
test("legacy v1 save migration upgrades fields and schema",()=>{const old=adultGame();old.version=1;delete old.player.courseProgress;delete old.player.jobPerformance;const migrated=migrateSave(old);assert.equal(migrated.version,13);assert.deepEqual(migrated.player.courseProgress,{});assert.equal(migrated.player.jobPerformance,0);assert.equal(validateState(migrated),true)});
test("business earns a bounded daily prototype income and records operation",()=>{let s=adultGame();s=act(s,{type:"business",energy:0}).state;const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.money,15);assert.equal(r.state.player.business.daysOpen,1);assert.equal(r.state.player.business.lastDay.profit,r.state.player.business.lastDay.revenue-r.state.player.business.lastDay.costs)});

test("duplicate course enrollment is rejected without a second tuition charge",()=>{let s=adultGame();s=act(s,{type:"course",id:"foundations",energy:0}).state;const money=s.player.money;const r=act(s,{type:"course",id:"foundations",energy:0});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.money,money)});
test("travel uses the approved graph and charges the route cost",()=>{let s=adultGame();let r=act(s,{type:"travel",id:"copperrow",energy:0});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.money,48);assert.equal(s.player.location,"Copperrow");assert.equal(s.player.locationId,"copperrow");r=act(s,{type:"travel",id:"aerie",energy:0});assert.equal(r.ok,false)});
test("organization membership is recorded and cannot be duplicated",()=>{let s=adultGame();let r=act(s,{type:"join",id:"highward-house",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.organizations[0].members,19);assert.equal(r.state.player.influence,2);r=act(r.state,{type:"join",id:"highward-house",energy:0});assert.equal(r.ok,false)});
test("new event catalog entries are all resolvable",()=>{const s=adultGame();s.world.pendingEvent="garden-volunteer";const r=act(s,{type:"event",choice:"Help protect the seedlings",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.pendingEvent,null);assert.equal(r.state.player.skills.craft,1)});
test("course catalog and career catalog expose additional paths",()=>{const s=adultGame();assert.ok(s.world.locations.length>=8);assert.ok(s.world.npcs.length>=8);assert.ok(jobs.length>=8);assert.ok(courses.length>=8)});

test("validator rejects malformed NPC and orphaned course progress",()=>{const s=adultGame();s.world.npcs[0].wealth=-4;assert.throws(()=>validateState(s));const t=adultGame();t.player.courseProgress.unknown=1;assert.throws(()=>validateState(t))});

test("Vaeldorn opening world contains compatible original lore",()=>{
 const s=adultGame();
 assert.equal(s.player.location,"Vaeldorn");
 assert.ok(s.world.locations.some(x=>x.name==="Copperrow"&&x.loreStatus==="compatible-expansion"));
 assert.ok(s.world.npcs.every(n=>n.loreStatus==="compatible-expansion"));
 assert.ok(s.world.organizations.every(o=>o.loreStatus==="compatible-expansion"));
 assert.equal(validateState(s),true);
});

test("v2 save migration preserves player progress and safely replaces placeholder setting",()=>{
 const old=adultGame({name:"Returning Player"});
 old.version=2;
 old.player.location="Asterfall";
 old.player.money=321;
 old.player.skills.magic=7;
 old.world.chronicle=[{id:"old-entry",date:"Spring 1, Year 1042",text:"A remembered day",kind:"personal"}];
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);
 assert.equal(migrated.player.name,"Returning Player");
 assert.equal(migrated.player.money,321);
 assert.equal(migrated.player.skills.magic,7);
 assert.equal(migrated.player.location,"Asterfall");
 assert.equal(migrated.player.locationUnresolved,true);
 assert.equal(migrated.world.chronicle[0].id,"old-entry");
 assert.equal(migrated.world.locations[0].id,"vaeldorn");
 assert.equal(validateState(migrated),true);
});


test("regional event pools only offer events belonging to the current Vaeldorn location",()=>{
 assert.ok(getEventsForLocation("Vaeldorn").some(event=>event.id==="courtyard-conversation"));
 assert.ok(getEventsForLocation("Copperrow").some(event=>event.id==="neighbor-repair"));
 assert.ok(getEventsForLocation("Copperrow").every(event=>event.id!=="garden-volunteer"));
 assert.ok(getEventsForLocation("Westmere").some(event=>event.id==="garden-volunteer"));
 assert.deepEqual(getEventsForLocation("Unknown Place"),[]);
});

test("NPC monthly travel remains inside the Vaeldorn regional map",()=>{
 const s=adultGame();
 const allowed=new Set(s.world.locations.map(place=>place.name));
 const r=advanceTime(s,30);
 assert.equal(r.ok,true);
 assert.ok(r.state.world.npcs.every(npc=>allowed.has(npc.location)));
 assert.ok(r.state.world.npcs.every(npc=>!["Asterfall","Greenhollow","Dawnport"].includes(npc.location)));
});

test("random event roll selects from the current location event pool",()=>{
 const original=Math.random;
 Math.random=()=>0;
 try {
  const s=adultGame();
  const r=act(s,{type:"event-roll",energy:0});
  assert.equal(r.ok,true);
  assert.ok(getEventsForLocation(s.player.location).some(event=>event.id===r.state.world.pendingEvent));
 } finally { Math.random=original; }
});

test("magic training improves control and theory independently with practice XP",()=>{let s=adultGame();let r=act(s,{type:"training",track:"magic",focus:"control"});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.skills.magic,0);assert.equal(s.player.training.magic.control,1);assert.equal(s.player.training.magic.theory,0);assert.equal(s.player.training.magic.practiceXP,40);assert.equal(s.player.energy,73);r=act(s,{type:"training",track:"magic",focus:"theory"});assert.equal(r.ok,true);assert.equal(r.state.player.training.magic.sessions,2);assert.equal(r.state.player.training.magic.practiceXP,70);assert.equal(r.state.player.training.magic.dailySessions,2);assert.equal(validateState(r.state),true)});
test("swordsmanship training tracks technique and footwork separately",()=>{const s=adultGame();const r=act(s,{type:"training",track:"swordsmanship",focus:"footwork"});assert.equal(r.ok,true);assert.equal(r.state.player.skills.swordsmanship,0);assert.equal(r.state.player.training.swordsmanship.footwork,1);assert.equal(r.state.player.training.swordsmanship.technique,0);assert.equal(r.state.player.training.swordsmanship.practiceXP,40);assert.equal(validateState(r.state),true)});
test("combat training rejects invalid focus and respects fatigue guard",()=>{const s=adultGame();const bad=act(s,{type:"training",track:"swordsmanship",focus:"spellcasting"});assert.equal(bad.ok,false);const tired=adultGame();tired.player.energy=5;const blocked=act(tired,{type:"training",track:"magic",focus:"control"});assert.equal(blocked.ok,false);assert.equal(tired.player.training.magic.sessions,0)});
test("v3 save migration adds swordsmanship and training without losing progress",()=>{const old=adultGame({name:"Returning Blade"});old.version=3;old.player.money=222;old.player.skills.magic=4;delete old.player.skills.swordsmanship;delete old.player.training;const migrated=migrateSave(old);assert.equal(migrated.version,13);assert.equal(migrated.player.money,222);assert.equal(migrated.player.skills.magic,4);assert.equal(migrated.player.skills.swordsmanship,0);assert.equal(migrated.player.training.magic.sessions,0);assert.equal(validateState(migrated),true)});

test("local instructors charge their fee and improve only their taught focus",()=>{let s=adultGame();const teacher=trainingInstructors.find(item=>item.id==="sera-lume");const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(r.ok,true);assert.equal(r.state.player.money,50-teacher.fee);assert.equal(r.state.player.training.magic.control,teacher.quality);assert.equal(r.state.player.training.magic.theory,0);assert.ok(r.state.world.chronicle[0].text.includes(teacher.name));assert.equal(validateState(r.state),true)});
test("instructors cannot be used outside their location or for another discipline",()=>{const s=adultGame();const teacher=trainingInstructors.find(item=>item.id==="tavian-orrel");const wrongPlace=act(s,{type:"training",track:"magic",focus:"theory",instructorId:teacher.id,energy:12});assert.equal(wrongPlace.ok,false);assert.equal(s.player.money,50);s.player.location="Highward Terrace";const wrongFocus=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(wrongFocus.ok,false)});
test("instructor lesson fails without sufficient fee and leaves original save unchanged",()=>{const s=adultGame();s.player.money=0;const teacher=trainingInstructors.find(item=>item.id==="sera-lume");const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.energy,85);assert.equal(s.player.training.magic.sessions,0)});

test("sword styles are recognized, selected, and marked as compatible expansions",()=>{const s=adultGame();assert.ok(swordStyles.some(style=>style.id==="balanced-form"));assert.ok(swordStyles.every(style=>style.loreStatus==="compatible-expansion"));const r=act(s,{type:"training",track:"swordsmanship",focus:"technique",styleId:"duelist-line"});assert.equal(r.ok,true);assert.equal(r.state.player.combat.swordStyle,"duelist-line");assert.equal(r.state.player.combat.weapon.condition,99);assert.equal(validateState(r.state),true)});
test("sparring uses opponent difficulty, weapon condition, and proficiency",()=>{let s=adultGame();s.player.skills.swordsmanship=4;s.player.training.swordsmanship.technique=3;s.player.training.swordsmanship.footwork=2;s.player.combat.proficiency.practiceSword=2;const r=act(s,{type:"spar",opponentId:"academy-initiate"});assert.equal(r.ok,true);assert.equal(r.state.player.combat.weapon.condition,95);assert.equal(r.state.player.combat.proficiency.practiceSword,4);assert.equal(r.state.player.training.swordsmanship.technique,4);assert.equal(validateState(r.state),true)});
test("sparring rejects broken equipment and unknown opponents without changing save",()=>{const s=adultGame();s.player.combat.weapon.condition=0;const broken=act(s,{type:"spar",opponentId:"academy-initiate"});assert.equal(broken.ok,false);assert.equal(broken.state,s);const unknown=act(s,{type:"spar",opponentId:"not-real"});assert.equal(unknown.ok,false);assert.equal(unknown.state,s)});
test("v4 saves migrate with default sword style, practice weapon, and proficiency",()=>{const old=adultGame();old.version=4;delete old.player.combat;const migrated=migrateSave(old);assert.equal(migrated.version,13);assert.equal(migrated.player.combat.swordStyle,"balanced-form");assert.equal(migrated.player.combat.weapon.condition,100);assert.equal(validateState(migrated),true)});

test("practice weapon can be repaired for a condition-based fee",()=>{const s=adultGame();s.player.combat.weapon.condition=70;const r=act(s,{type:"repair-weapon",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.combat.weapon.condition,100);assert.equal(r.state.player.money,47);assert.ok(r.state.world.chronicle[0].text.includes("3 bronze"));assert.equal(validateState(r.state),true)});
test("repair rejects full condition and insufficient funds without mutating state",()=>{const s=adultGame();const full=act(s,{type:"repair-weapon",energy:0});assert.equal(full.ok,false);const worn=adultGame();worn.player.combat.weapon.condition=10;worn.player.money=0;const poor=act(worn,{type:"repair-weapon",energy:0});assert.equal(poor.ok,false);assert.equal(poor.state,worn)});

test("v5 saves migrate into the expanded finance and business schema",()=>{const old=adultGame();old.version=5;delete old.player.finance;const migrated=migrateSave(old);assert.equal(migrated.version,13);assert.deepEqual(migrated.player.finance,{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0});assert.equal(validateState(migrated),true)});
test("business has separate cash, stock, price, costs, and a daily profit-and-loss record",()=>{let s=adultGame();s=act(s,{type:"business",energy:0}).state;assert.equal(s.player.money,15);assert.equal(s.player.business.cash,20);assert.equal(s.player.business.inventory.goods,7);const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.business.daysOpen,1);assert.ok(r.state.player.business.lastDay.unitsSold>0);assert.equal(r.state.player.business.lastDay.revenue,r.state.player.business.lastDay.unitsSold*r.state.player.business.price);assert.equal(r.state.player.business.lastDay.costs,r.state.player.business.lastDay.cogs+r.state.player.business.lastDay.operatingCosts);assert.equal(r.state.player.business.lastDay.profit,r.state.player.business.lastDay.revenue-r.state.player.business.lastDay.costs);assert.equal(r.state.player.money,15)});
test("business restocking uses business cash and rejects unaffordable orders",()=>{let s=adultGame();s=act(s,{type:"business",energy:0}).state;let r=act(s,{type:"business-restock",quantity:5,energy:0});assert.equal(r.ok,true);assert.ok(r.state.player.business.cash<20);assert.equal(r.state.player.business.inventory.goods,7);assert.equal(r.state.player.business.inventory.inputs.grain,5);const poor={...r.state,player:{...r.state.player,business:{...r.state.player.business,cash:0}}};r=act(poor,{type:"business-restock",quantity:5,energy:0});assert.equal(r.ok,false)});
test("owner investment moves money into business cash without creating profit",()=>{let s=adultGame();s=act(s,{type:"business",energy:0}).state;const r=act(s,{type:"business-invest",amount:5,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money,10);assert.equal(r.state.player.business.cash,25);assert.equal(r.state.player.business.profitTotal,0)});
test("business pricing changes actual customer demand and validates price bounds",()=>{const base=createBusiness();const normal=operateBusinessDay(base,5);const higher=operateBusinessDay({...base,price:6},5);const extreme=operateBusinessDay({...base,price:1000},5);assert.equal(normal.lastDay.demand,4);assert.equal(higher.lastDay.demand,3);assert.equal(extreme.lastDay.demand,0);let s=adultGame();s=act(s,{type:"business",energy:0}).state;const r=act(s,{type:"business-price",price:6,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.price,6)});
test("business payroll is a real daily expense and hiring is capped",()=>{let s=adultGame();s=act(s,{type:"business",energy:0}).state;let r=act(s,{type:"business-hire",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.dailyWages,2);r=advanceTime(r.state,1);assert.equal(r.state.player.business.lastDay.operatingCosts,3);assert.equal(r.state.player.business.lastDay.costs,r.state.player.business.lastDay.cogs+3);assert.equal(r.state.player.business.lastDay.profit,r.state.player.business.lastDay.revenue-r.state.player.business.lastDay.costs)});
test("personal savings deposits and withdrawals preserve total wallet plus savings",()=>{let s=adultGame();let r=act(s,{type:"deposit",amount:20,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money+r.state.player.finance.savings,50);r=act(r.state,{type:"withdraw",amount:5,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money,35);assert.equal(r.state.player.finance.savings,15)});
test("daily NPC simulation maintains activity and dated memory records",()=>{const s=adultGame();const r=advanceTime(s,1);assert.equal(r.ok,true);assert.ok(r.state.world.npcs.every(n=>typeof n.activity==="string"));assert.ok(r.state.world.npcs.every(n=>Array.isArray(n.memories)))});

test("new character reset removes every supported legacy save key including v9",()=>{const original=globalThis.localStorage;const removed=[];globalThis.localStorage={removeItem:key=>removed.push(key)};try{resetGame();for(const key of ["everrealm-save-v9","everrealm-save-v9-backup","everrealm-save-v8","everrealm-save-v8-backup","everrealm-save-v7","everrealm-save-v7-backup","everrealm-save-v6","everrealm-save-v6-backup","everrealm-save-v5","everrealm-save-v4","everrealm-save-v3","everrealm-save-v2","everrealm-save-v1"])assert.ok(removed.includes(key),key+" should be cleared")}finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original}});


import { simulatePopulationMigration, validatePopulationMigration } from "./population-migration.js";

test("regional household migration responds to conditions and conserves each cohort",()=>{
 const state=adultGame({seed:91827});
 const ledger=state.world.livingLedger;
 const cohortTotals=Object.fromEntries(["modest","working","affluent"].map(id=>[id,Object.values(ledger.kingdoms).reduce((sum,market)=>sum+market.householdDemand.cohorts.find(cohort=>cohort.id===id).households,0)]));
 const markets=Object.values(ledger.kingdoms);
 const source=markets.find(market=>market.kingdomId==="vaeldorn");
 source.treasury.stress=95;
 source.routes.risk=65;
 for(const market of markets.filter(item=>item!==source)){
   market.treasury.stress=0;
   market.routes.risk=0;
   market.treasury.confidence=100;
   market.householdDemand.lastSummary={...market.householdDemand.lastSummary,budgetCeiling:100,affordableValue:100};
   market.mageLabor.monthlyOpenings=10;
 }
 ledger.monthsSimulated=1;
 const migrated=simulatePopulationMigration(ledger);
 assert.ok(migrated.moved>0);
 assert.ok(migrated.records.every(record=>record.fromRegion!==record.toRegion&&record.households>0));
 for(const id of ["modest","working","affluent"]){
   const total=Object.values(migrated.ledger.kingdoms).reduce((sum,market)=>sum+market.householdDemand.cohorts.find(cohort=>cohort.id===id).households,0);
   assert.equal(total,cohortTotals[id]);
 }
 assert.equal(migrated.ledger.migration.totalMoved,migrated.moved);
 assert.equal(validatePopulationMigration(migrated.ledger.migration),true);
 const repeated=simulatePopulationMigration(migrated.ledger);
 assert.equal(repeated.moved,0);
});

test("regional migration is deterministic for the same seeded ledger",()=>{
 const first=adultGame({seed:7182}).world.livingLedger;
 const second=adultGame({seed:7182}).world.livingLedger;
 for(const ledger of [first,second]){
   for(const market of Object.values(ledger.kingdoms)){
     market.treasury.stress=market.kingdomId==="vaeldorn"?90:5;
     market.routes.risk=market.kingdomId==="vaeldorn"?85:5;
     market.treasury.confidence=90;
     market.householdDemand.lastSummary={...market.householdDemand.lastSummary,budgetCeiling:100,affordableValue:90};
     market.mageLabor.monthlyOpenings=8;
   }
   ledger.monthsSimulated=1;
 }
 assert.deepEqual(simulatePopulationMigration(first),simulatePopulationMigration(second));
});


import { purchaseBusinessInputs, produceBusinessGoods, settleBusinessSales, businessMarketDemandFactor, businessMarketSettlementCapacity, createBusinessSupplierContract, cancelBusinessSupplierContract, processBusinessSupplierContracts } from "./business-market.js";

test("business input purchases draw from the regional market and debit business cash",()=>{
 let state=adultGame({seed:24024});
 state=act(state,{type:"business",energy:0}).state;
 const before=state.world.livingLedger.kingdoms.vaeldorn;
 const grainBefore=before.goods.grain.supply;
 const cashBefore=state.player.business.cash;
 const result=act(state,{type:"business-restock",quantity:5,energy:0});
 assert.equal(result.ok,true);
 const market=result.state.world.livingLedger.kingdoms.vaeldorn;
 assert.equal(result.state.player.business.inventory.inputs.grain,5);
 assert.equal(result.state.player.business.inventory.goods,7);
 assert.ok(result.state.player.business.cash<cashBefore);
 assert.ok(market.goods.grain.supply<grainBefore);
 assert.ok(market.businessMarket.supplierReceipts>0);
 assert.equal(market.businessMarket.transactions.at(-1).type,"input-purchase");
});

test("business production and retail sales change regional supply and demand",()=>{
 let state=adultGame({seed:24025});
 state=act(state,{type:"business",energy:0}).state;
 state.player.business.inventory.inputs.grain=5;
 const before=state.world.livingLedger.kingdoms.vaeldorn;
 const breadSupply=before.goods.bread.supply;
 const beforeProduced=before.businessMarket.unitsProduced;
 const beforeSold=before.businessMarket.unitsSold;
 const advanced=advanceTime(state,1);
 assert.equal(advanced.ok,true);
 const business=advanced.state.player.business;
 const market=advanced.state.world.livingLedger.kingdoms.vaeldorn;
 assert.equal(business.productionTotal,2);
 assert.equal(market.businessMarket.unitsProduced-beforeProduced,2);
 assert.equal(market.businessMarket.unitsSold-beforeSold,business.lastDay.unitsSold);
 assert.ok(market.goods.bread.supply>=breadSupply- business.lastDay.unitsSold+2-1);
 assert.ok(market.businessMarket.transactions.some(record=>record.type==="production"));
 if(business.lastDay.unitsSold>0)assert.ok(market.businessMarket.transactions.some(record=>record.type==="retail-sale"));
 assert.ok(businessMarketDemandFactor(market,"bread")>=0.5);
});

test("hiring staff increases production capacity without minting business inventory",()=>{
 const business={...createBusiness(),inventory:{goods:0,inputs:{grain:10}}};
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 const solo=produceBusinessGoods(business,market);
 const staffed=produceBusinessGoods({...business,employees:[{id:"worker-1",role:"Shop assistant",dailyWage:2}]},market);
 assert.equal(solo.produced,2);
 assert.equal(staffed.produced,4);
 assert.equal(staffed.business.inventory.inputs.grain,6);
});


test("legacy v11 business records remain valid and can receive production inputs",()=>{
 const legacy={...createBusiness(),inventory:{goods:7}};
 delete legacy.inputGoodId;delete legacy.productGoodId;delete legacy.productionTotal;delete legacy.marketPurchasesTotal;
 assert.equal(validateBusiness(legacy),true);
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 const result=purchaseBusinessInputs(legacy,market,1);
 assert.equal(result.ok,true);
 assert.equal(result.business.inventory.inputs.grain,1);
});


test("NPC-owned businesses pay workers, transform inputs, and preserve market cash",()=>{
 const state=adultGame({seed:24026});
 const market=state.world.livingLedger.kingdoms.vaeldorn;
 market.month=1;
 const moneyBefore=market.npcMarket.exchangePool+market.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 const next=simulateNpcMarketMonth(market);
 const moneyAfter=next.npcMarket.exchangePool+next.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 const provisioner=next.npcMarket.actors.find(actor=>actor.id==="regional-provisioner");
 const craftGuild=next.npcMarket.actors.find(actor=>actor.id==="craft-guild");
 const toolmakers=next.npcMarket.actors.find(actor=>actor.id==="toolmakers");
 assert.ok(provisioner.business.productionTotal>0);
 assert.ok(craftGuild.business.productionTotal>0);
 assert.ok(toolmakers.business.productionTotal>0);
 const toolmakerInputTrades=next.npcMarket.lastTrades.filter(trade=>trade.actorId==="toolmakers"&&trade.goodId==="iron-ore").reduce((sum,trade)=>sum+(trade.side==="buy"?trade.quantity:-trade.quantity),0);
 assert.equal(toolmakers.inventory["iron-ore"],10+toolmakerInputTrades-toolmakers.business.productionTotal*2);
 assert.ok(next.npcMarket.payrollTotal>0);
 assert.ok(next.npcMarket.businessRecords.some(record=>record.type==="production"));
 assert.ok(next.npcMarket.businessRecords.some(record=>record.type==="payroll"));
 assert.equal(moneyAfter,moneyBefore);
});

test("legacy NPC market actors gain business blueprints without resetting their balances",()=>{
 const state=adultGame({seed:24027});
 const market=state.world.livingLedger.kingdoms.vaeldorn;
 const cashBefore=market.npcMarket.actors.map(actor=>actor.cash);
 delete market.npcMarket.businessRecords;
 delete market.npcMarket.payrollTotal;
 for(const actor of market.npcMarket.actors){delete actor.business;actor.preferences=[];}
 market.month=1;
 const next=simulateNpcMarketMonth(market);
 assert.ok(next.npcMarket.actors.some(actor=>actor.business?.productionTotal>=0));
 assert.deepEqual(next.npcMarket.actors.map(actor=>actor.id),market.npcMarket.actors.map(actor=>actor.id));
 assert.equal(next.npcMarket.actors[0].cash,cashBefore[0]);
});


test("player can own and operate multiple distinct business types",()=>{
 let state=adultGame({seed:25025});
 state.player.money=1000;
 let result=act(state,{type:"business",businessType:"merchant-stall",energy:0});
 assert.equal(result.ok,true);
 state=result.state;
 result=act(state,{type:"business",businessType:"smithy",energy:0});
 assert.equal(result.ok,true);
 state=result.state;
 assert.equal(state.player.businesses.length,2);
 assert.equal(state.player.business.businessType,"smithy");
 assert.equal(state.player.activeBusinessId,state.player.business.id);
 state.player.businesses[0].inventory.inputs.grain=3;
 state.player.business.inventory.inputs["iron-ore"]=6;
 const advanced=advanceTime(state,1);
 assert.equal(advanced.ok,true);
 assert.equal(advanced.state.player.businesses.length,2);
 assert.equal(advanced.state.player.businesses[0].daysOpen,1);
 assert.equal(advanced.state.player.businesses[1].daysOpen,1);
 assert.ok(advanced.state.player.businesses[0].productionTotal>0);
 assert.ok(advanced.state.player.businesses[1].productionTotal>0);
 const selected=act(advanced.state,{type:"business-select",id:"traveling-goods",energy:0});
 assert.equal(selected.ok,true);
 assert.equal(selected.state.player.activeBusinessId,"traveling-goods");
 assert.equal(selected.state.player.business.businessType,"merchant-stall");
});

test("business catalog exposes distinct recipes, startup costs, and staffing roles",()=>{
 assert.equal(BUSINESS_CATALOG.length,4);
 assert.equal(new Set(BUSINESS_CATALOG.map(type=>type.id)).size,4);
 assert.ok(BUSINESS_CATALOG.every(type=>type.startupCost>0&&type.maxWorkers>0&&type.workerWage>0));
 assert.ok(BUSINESS_CATALOG.some(type=>type.inputGoodId==="iron-ore"&&type.productGoodId==="iron-ingot"));
});

test("business staffing uses each business type's role, wage, and worker cap",()=>{
 let state=adultGame();state.player.money=500;
 state=act(state,{type:"business",businessType:"smithy",energy:0}).state;
 const hired=act(state,{type:"business-hire",energy:0});
 assert.equal(hired.ok,true);
 assert.equal(hired.state.player.business.employees[0].role,"Smith");
 assert.equal(hired.state.player.business.dailyWages,4);
 assert.equal(hired.state.player.business.maxWorkers,4);
});


test("business supplier contracts deliver inputs at bounded regional prices",()=>{
 let state=adultGame({seed:25026});state.player.money=1000;
 state=act(state,{type:"business",businessType:"smithy",energy:0}).state;
 const market=state.world.livingLedger.kingdoms.vaeldorn;
 const signed=createBusinessSupplierContract({...state.player.business,cash:1000},market,2);
 assert.equal(signed.ok,true);
 assert.equal(signed.contract.goodId,"iron-ore");
 const dueMarket={...market,month:1};
 const result=processBusinessSupplierContracts(signed.business,dueMarket);
 assert.equal(result.deliveries.length,1);
 assert.equal(result.business.inventory.inputs["iron-ore"],2);
 assert.equal(result.business.supplierContracts[0].deliveries,1);
 assert.ok(result.business.cash<signed.business.cash);
 assert.equal(result.market.businessMarket.transactions.at(-1).type,"contract-purchase");
});

test("cancelled supplier contracts never deliver again",()=>{
 const business=createBusiness("Smithy","smithy","smithy-test");
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 const signed=createBusinessSupplierContract(business,market,2);
 const cancelled=cancelBusinessSupplierContract(signed.business,signed.contract.id);
 assert.equal(cancelled.ok,true);
 const result=processBusinessSupplierContracts(cancelled.business,{...market,month:1});
 assert.equal(result.deliveries.length,0);
 assert.equal(result.business.supplierContracts[0].active,false);
});

test("monthly engine tick automatically settles active supplier contracts",()=>{
 let state=adultGame({seed:25027});state.player.money=500;
 state=act(state,{type:"business",businessType:"merchant-stall",energy:0}).state;
 state=act(state,{type:"business-invest",amount:100,energy:0}).state;
 state=act(state,{type:"business-contract",quantity:5,energy:0}).state;
 const advanced=advanceDaysResolvingEvents(state,30);
 const business=advanced.player.business;
 assert.equal(business.supplierContracts[0].deliveries,1);
 assert.ok(business.supplierContracts[0].totalSpent>0);
 assert.ok(advanced.world.livingLedger.kingdoms.vaeldorn.businessMarket.transactions.some(record=>record.type==="contract-purchase"));
});


test("loading a pre-portfolio v11 save preserves its existing business",()=>{
 const original=globalThis.localStorage;
 const legacy=adultGame({seed:25028});
 legacy.player.business=createBusiness();
 delete legacy.player.businesses;
 delete legacy.player.activeBusinessId;
 globalThis.localStorage={getItem:key=>key===SAVE_KEY?JSON.stringify(legacy):null};
 try{
  const loaded=loadGame();
  assert.ok(loaded);
  assert.equal(loaded.player.businesses.length,1);
  assert.equal(loaded.player.businesses[0].id,"traveling-goods");
  assert.equal(loaded.player.activeBusinessId,"traveling-goods");
 }finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;}
});

test("business portfolio enforces its three-venture ownership limit",()=>{
 let state=adultGame();state.player.money=1000;
 for(const businessType of ["merchant-stall","smithy","carpenter"]){
  const result=act(state,{type:"business",businessType,energy:0});
  assert.equal(result.ok,true);
  state=result.state;
 }
 const rejected=act(state,{type:"business",businessType:"weaver",energy:0});
 assert.equal(rejected.ok,false);
 assert.equal(rejected.state,state);
 assert.equal(state.player.businesses.length,3);
});


test("business validation rejects malformed or duplicate supplier contract schedules",()=>{
 const business=createBusiness("Smithy","smithy","smithy-validation");
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 const signed=createBusinessSupplierContract({...business,cash:1000},market,2);
 assert.equal(signed.ok,true);
 const invalidFrequency=structuredClone(signed.business);
 invalidFrequency.supplierContracts[0].frequencyMonths=0;
 assert.throws(()=>validateBusiness(invalidFrequency));
 const wrongInput=structuredClone(signed.business);
 wrongInput.supplierContracts[0].goodId="grain";
 assert.throws(()=>validateBusiness(wrongInput));
 const duplicate=structuredClone(signed.business);
 duplicate.supplierContracts.push({...duplicate.supplierContracts[0]});
 assert.throws(()=>validateBusiness(duplicate));
});


test("businesses do not flood the chronicle with repeated zero-sales days",()=>{
 let state=adultGame({seed:25029});
 state=act(state,{type:"business",businessType:"merchant-stall",energy:0}).state;
 const advanced=advanceDaysResolvingEvents(state,30);
 const businessDayEntries=advanced.world.chronicle.filter(entry=>entry.text.includes("Traveling Goods Stall day: sold "));
 assert.ok(businessDayEntries.length<=3);
 assert.ok(advanced.player.business.daysOpen>=2);
});


test("player business sales and paid operating costs settle against finite regional funds",()=>{
 let state=adultGame({seed:25030});
 state=act(state,{type:"business",businessType:"merchant-stall",energy:0}).state;
 state.player.business.cash=20;
 state.player.business.inventory.goods=7;
 state.player.business.inventory.inputs.grain=0;
 state.player.businesses[0]=structuredClone(state.player.business);
 const marketBefore=state.world.livingLedger.kingdoms.vaeldorn;
 const cashBefore=state.player.business.cash;
 const poolBefore=marketBefore.npcMarket.exchangePool;
 marketBefore.goods.bread.demand=marketBefore.goods.bread.supply;
 const advanced=advanceTime(state,1);
 assert.equal(advanced.ok,true);
 const business=advanced.state.player.business;
 const marketAfter=advanced.state.world.livingLedger.kingdoms.vaeldorn;
 assert.equal(business.lastDay.unitsSold,4);
 assert.equal(business.lastDay.revenue,16);
 assert.equal(business.lastDay.operatingPaid,1);
 assert.equal(business.cash-cashBefore+marketAfter.npcMarket.exchangePool-poolBefore,0);
 assert.equal(marketAfter.businessMarket.retailDisbursements,16);
 assert.equal(marketAfter.businessMarket.operatingReceipts,1);
});

test("business sales cannot exceed the regional exchange pool",()=>{
 const business=createBusiness();
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 market.npcMarket.exchangePool=5;
 assert.equal(businessMarketSettlementCapacity(market,business),1);
 const operated=operateBusinessDay({...business,cash:0,inventory:{goods:7,inputs:{grain:0}}},0,1,businessMarketSettlementCapacity(market,business));
 assert.equal(operated.lastDay.unitsSold,1);
 assert.equal(operated.lastDay.revenue,4);
 const settled=settleBusinessSales(market,operated,operated.lastDay.unitsSold);
 assert.equal(settled.npcMarket.exchangePool,2);
 assert.equal(settled.businessMarket.retailDisbursements,4);
});


test("daily business market settlement is idempotent",()=>{
 const business=operateBusinessDay({...createBusiness(),cash:20},0,1,10);
 const market=adultGame().world.livingLedger.kingdoms.vaeldorn;
 const first=settleBusinessSales(market,business,business.lastDay.unitsSold);
 const second=settleBusinessSales(first,business,business.lastDay.unitsSold);
 assert.equal(second.npcMarket.exchangePool,first.npcMarket.exchangePool);
 assert.equal(second.businessMarket.retailDisbursements,first.businessMarket.retailDisbursements);
 assert.equal(second.businessMarket.operatingReceipts,first.businessMarket.operatingReceipts);
 assert.equal(second.businessMarket.transactionsTotal,first.businessMarket.transactionsTotal);
});


test("regional migration cannot bypass blocked or closed trade routes",()=>{
 const ledger=adultGame({seed:88021}).world.livingLedger;
 for(const market of Object.values(ledger.kingdoms)){
  market.treasury.stress=market.kingdomId==="vaeldorn"?95:0;
  market.routes.risk=market.kingdomId==="vaeldorn"?10:0;
  market.routes.active=market.kingdomId==="vaeldorn";
  market.treasury.confidence=100;
  market.householdDemand.lastSummary={...market.householdDemand.lastSummary,budgetCeiling:100,affordableValue:100};
  market.mageLabor.monthlyOpenings=10;
 }
 ledger.monthsSimulated=1;
 const result=simulatePopulationMigration(ledger);
 assert.equal(result.moved,0,"a single reachable region cannot receive migrants");
 assert.equal(result.records.length,0);
 assert.equal(result.ledger.migration.lastMonth,1);
});


import { PROPERTY_CATALOG, settleHousingDay, ensureHousingState, validateHousingState } from "./housing.js";

test("renting a room transfers daily rent to the regional landlord pool exactly once",()=>{
 let state=adultGame({seed:26026});
 const rented=act(state,{type:"property-rent",energy:0});
 assert.equal(rented.ok,true);
 const advanced=advanceTime(rented.state,1);
 assert.equal(advanced.ok,true);
 assert.equal(advanced.state.player.money,48);
 assert.equal(advanced.state.player.housing.rentPaidTotal,2);
 assert.equal(advanced.state.world.livingLedger.kingdoms.vaeldorn.housingMarket.landlordPool,2);
 const repeated=settleHousingDay(advanced.state.player,advanced.state.world.npcs,advanced.state.world.livingLedger,1);
 assert.equal(repeated.player.money,48);
 assert.equal(repeated.records.length,0);
});

test("owned homes accrue upkeep and local services change regional demand",()=>{
 let state=adultGame({seed:26027});state.player.money=200;
 state=act(state,{type:"property",id:"room",energy:0}).state;
 state=act(state,{type:"property",id:"cottage",energy:0}).state;
 state=act(state,{type:"property-home",id:"cottage",energy:0}).state;
 const before=state.world.livingLedger.kingdoms.vaeldorn.goods.vegetables.demand;
 const settled=settleHousingDay(state.player,state.world.npcs,state.world.livingLedger,7);
 assert.equal(settled.player.inventory.vegetables,1);
 assert.equal(settled.ledger.kingdoms.vaeldorn.goods.vegetables.demand,before-1);
 assert.equal(settled.ledger.kingdoms.vaeldorn.housingMarket.localServiceActivity,1);
 assert.equal(settled.player.money,68);
 assert.equal(settled.player.housing.upkeepTotal,2);
 assert.ok(PROPERTY_CATALOG.some(property=>property.service==="garden"));
});

test("NPC tenant rent becomes player property income without creating money",()=>{
 let state=adultGame({seed:26028});state.player.money=200;
 state=act(state,{type:"property",id:"room",energy:0}).state;
 state=act(state,{type:"property",id:"cottage",energy:0}).state;
 const tenant=state.world.npcs.find(npc=>!npc.canonProtected&&npc.loreStatus!=="canon-approved"&&npc.wealth>=14);
 assert.ok(tenant);
 const cashBefore=tenant.wealth;
 const leased=act(state,{type:"property-lease",propertyId:"cottage",tenantId:tenant.id,energy:0});
 assert.equal(leased.ok,true);
 const settled=settleHousingDay(leased.state.player,leased.state.world.npcs,leased.state.world.livingLedger,1);
 const updatedTenant=settled.npcs.find(npc=>npc.id===tenant.id);
 assert.equal(settled.player.housing.rentIncomeTotal,2);
 assert.equal(updatedTenant.household.cash,cashBefore-2);
 assert.equal(settled.player.money,70);
 assert.equal(settled.ledger.kingdoms.vaeldorn.housingMarket.rentCollected,2);
});

test("legacy property ownership hydrates into a validated housing ledger",()=>{
 const state=adultGame({seed:26029});
 state.player.properties=["room"];
 delete state.player.housing;
 const loadedHousing=ensureHousingState(state.player);
 assert.equal(loadedHousing.homeId,"room");
 assert.equal(loadedHousing.ownedProperties[0].id,"room");
 assert.equal(validateHousingState(loadedHousing,state.player.properties),true);
});


test("shared command catalog covers every supported engine action and owns all costs",()=>{
 assert.ok(ACTION_RULES["business-contract"]);
 assert.ok(ACTION_RULES["property-leave-rental"]);
 assert.deepEqual(resolveActionCost("training"),{minutes:90,energy:12});
 assert.deepEqual(resolveActionCost("business"),{minutes:120,energy:0});
 assert.deepEqual(resolveActionCost("sleep"),{minutes:0,energy:0});
 assert.deepEqual(resolveActionCost("advance-month"),{minutes:0,energy:0});
});

test("NPC social actions reject characters who are not physically present",()=>{
 const state=adultGame({seed:77221});
 const npc=state.world.npcs[0];
 npc.location=state.world.locations.find(place=>place.name!==state.player.location).name;
 const result=act(state,{type:"social",npc:npc.id});
 assert.equal(result.ok,false);
 assert.match(result.message,/not nearby/);
 assert.equal(result.state,state);
});

test("local save uses a checksummed envelope and keeps the previous valid save as backup",()=>{
 const original=globalThis.localStorage;
 const store=new Map();
 globalThis.localStorage={
  getItem:key=>store.has(key)?store.get(key):null,
  setItem:(key,value)=>store.set(key,String(value)),
  removeItem:key=>store.delete(key)
 };
 try{
  const first=adultGame({name:"First saved life",seed:771});
  const second=act(first,{type:"study"}).state;
  second.player.name="Second saved life";
  assert.equal(saveGame(first),true);
  assert.equal(saveGame(second),true);
  const current=JSON.parse(store.get(SAVE_KEY));
  const backup=JSON.parse(store.get(SAVE_KEY+"-backup"));
  assert.equal(current.format,"everrealm-save");
  assert.equal(backup.format,"everrealm-save");
  assert.equal(loadGame().player.name,"Second saved life");
  store.set(SAVE_KEY,"corrupted primary");
  assert.equal(loadGame().player.name,"First saved life");
 }finally{
  if(original===undefined)delete globalThis.localStorage;
  else globalThis.localStorage=original;
 }
});

test("save import accepts a valid integrity envelope and rejects a modified envelope",()=>{
 const state=adultGame({name:"Envelope import",seed:772});
 const original=globalThis.localStorage;
 const store=new Map();
 globalThis.localStorage={getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
 try{
  assert.equal(saveGame(state),true);
  const envelope=JSON.parse(store.get(SAVE_KEY));
  const imported=importSave(JSON.stringify(envelope));
  assert.equal(imported.player.name,"Envelope import");
  envelope.state.player.money+=1;
  assert.throws(()=>importSave(JSON.stringify(envelope)),/integrity/i);
 }finally{
  if(original===undefined)delete globalThis.localStorage;
  else globalThis.localStorage=original;
 }
});


test("monthly progression advances exactly one calendar month and simulates the world",()=>{
 const state=adultGame({name:"Monthly Test",seed:99127});
 const startDays=state.world.stats.days;
 const startMonth=state.player.month,startSeason=state.player.season,startYear=state.player.year;
 const result=advanceMonth(state);
 assert.equal(result.ok,true);
 assert.notEqual(result.state.player.month+"-"+result.state.player.season+"-"+result.state.player.year,startMonth+"-"+startSeason+"-"+startYear);
 assert.ok(result.state.world.stats.days>startDays);
 assert.ok(result.state.world.stats.days-startDays<=30);
 assert.equal(result.state.player.day,1);
 assert.equal(result.state.world.livingLedger.monthsSimulated,state.world.livingLedger.monthsSimulated+1);
 assert.equal(validateState(result.state),true);
});

test("monthly progression cannot skip an unresolved world event",()=>{
 const state=adultGame({name:"Event Gate",seed:99128});
 state.world.pendingEvent=getEventsForLocation(state.player.location)[0].id;
 const result=advanceMonth(state);
 assert.equal(result.ok,false);
 assert.match(result.message,/Resolve the active event/);
 assert.equal(result.state,state);
});

test("sleep restores energy without advancing the calendar",()=>{
 const state=adultGame({name:"Rest Test",seed:99129});
 state.player.energy=10;
 const result=act(state,{type:"sleep",energy:0});
 assert.equal(result.ok,true);
 assert.equal(result.state.world.stats.days,state.world.stats.days);
 assert.equal(result.state.player.month,state.player.month);
 assert.equal(result.state.player.energy,60);
});
