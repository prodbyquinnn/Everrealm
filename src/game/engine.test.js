import test from "node:test";
import assert from "node:assert/strict";
import {freshGame,act,advanceTime,validateState,exportSave,importSave,migrateSave,resetGame,courses,jobs,getEventsForLocation,trainingInstructors,swordStyles,sparringOpponents,weaponCatalog,calculateWeaponSparContribution,calculateSparScore,getWeaponMastery,getMagicDisciplineProgress,getMaxMana,getNpcHousehold,getRelationshipStage,getRelationshipDetails,getPlayerRegion,getOrganizationStanding,getLocationProgress,getLocationRoutes,locationDiscoveries,locationRoutes,saveGame} from "./engine.js";
import {createBusiness,operateBusinessDay,restockBusiness,drawBusiness,repayBusinessDebt,signSupplierContract,takeBusinessLoan,calculateBusinessValuation,getMarketCycle,formatCurrency,validateBusiness} from "./economy.js";


test("meaningful activities consume in-game time",()=>{
 const s=freshGame();
 assert.equal(s.player.timeOfDay,480);
 const r=act(s,{type:"study"});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.timeOfDay,570);
 assert.equal(s.player.timeOfDay,480);
});

test("long activities cannot begin when they would run past the daily cutoff",()=>{
 const s=freshGame();
 s.player.timeOfDay=21*60;
 const r=act(s,{type:"study"});
 assert.equal(r.ok,false);
 assert.equal(r.state,s);
 assert.equal(s.player.timeOfDay,21*60);
});

test("sleep is unavailable before evening unless the player is exhausted",()=>{
 const s=freshGame();
 const early=act(s,{type:"sleep",energy:0});
 assert.equal(early.ok,false);
 s.player.energy=10;
 const exhausted=act(s,{type:"sleep",energy:0});
 assert.equal(exhausted.ok,true);
 assert.equal(exhausted.state.player.day,2);
 assert.equal(exhausted.state.player.timeOfDay,420);
 assert.ok(exhausted.state.player.energy>10);
});

test("sleep advances one simulated day and restores energy",()=>{
 const s=freshGame();
 s.player.timeOfDay=19*60;
 s.player.energy=20;
 const r=act(s,{type:"sleep",energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.world.stats.days,1);
 assert.equal(r.state.player.day,2);
 assert.equal(r.state.player.timeOfDay,420);
 assert.ok(r.state.player.energy>20);
 assert.equal(validateState(r.state),true);
});

test("v6 saves migrate to v11 with a safe morning clock and practice fields",()=>{
 const old=freshGame();
 old.version=6;
 delete old.player.timeOfDay;
 delete old.player.training.magic.practiceXP;
 delete old.player.training.magic.dailySessions;
 delete old.player.training.magic.lastTrainingDay;
 delete old.player.training.swordsmanship.practiceXP;
 delete old.player.training.swordsmanship.dailySessions;
 delete old.player.training.swordsmanship.lastTrainingDay;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.equal(migrated.player.timeOfDay,480);
 assert.equal(migrated.player.training.magic.practiceXP,0);
 assert.equal(migrated.player.training.magic.lastTrainingDay,-1);
 assert.equal(validateState(migrated),true);
});


test("daily practice returns diminish and skill levels require accumulated mastery XP",()=>{
 let s=freshGame();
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
 let s=freshGame({seed:12345});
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
 const s=freshGame();
 const teacher=trainingInstructors.find(item=>item.id==="sera-lume");
 const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.training.magic.practiceXP,48);
 assert.equal(r.state.player.skills.magic,0);
 assert.equal(r.state.player.training.magic.control,teacher.quality);
});

test("v7 saves preserve their clock while receiving new mastery fields",()=>{
 const old=freshGame();
 old.version=7;
 old.player.timeOfDay=615;
 delete old.player.training.magic.practiceXP;
 delete old.player.training.magic.dailySessions;
 delete old.player.training.magic.lastTrainingDay;
 delete old.player.training.swordsmanship.practiceXP;
 delete old.player.training.swordsmanship.dailySessions;
 delete old.player.training.swordsmanship.lastTrainingDay;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.equal(migrated.player.timeOfDay,615);
 assert.equal(migrated.player.training.magic.practiceXP,0);
 assert.equal(validateState(migrated),true);
});


test("business cash flow separates inventory purchases from cost of goods sold",()=>{
 const base=createBusiness();
 const operated=operateBusinessDay(base,5);
 assert.equal(operated.lastDay.revenue,12);
 assert.equal(operated.lastDay.cogs,6);
 assert.equal(operated.lastDay.operatingCosts,1);
 assert.equal(operated.lastDay.costs,7);
 assert.equal(operated.lastDay.profit,5);
 assert.equal(operated.cash,31);
 const restocked=restockBusiness(base,5);
 assert.equal(restocked.ok,true);
 assert.equal(restocked.business.cash,10);
 assert.equal(restocked.business.inventory.goods,12);
 assert.equal(restocked.business.inventoryPurchasesTotal,10);
 assert.equal(restocked.business.costTotal,0);
});

test("profitable business operations pay a transparent five-percent operating tax",()=>{
 const business={...createBusiness(),cash:500,inventory:{goods:100},baseDemand:100};
 const result=operateBusinessDay(business,0,3);
 assert.equal(result.lastDay.tax,7);
 assert.equal(result.taxesPaidTotal,7);
 assert.equal(result.lastDay.profit,142);
 assert.equal(result.costTotal,158);
});

test("market cycles alter demand deterministically without changing base prices",()=>{
 const business=createBusiness();
 assert.deepEqual(getMarketCycle(1),{phase:"Steady",factor:1});
 assert.deepEqual(getMarketCycle(3),{phase:"Strong",factor:1.1});
 assert.deepEqual(getMarketCycle(7),{phase:"Recovering",factor:0.95});
 const steady=operateBusinessDay(business,0,1);
 const soft=operateBusinessDay({...business,inventory:{goods:20}},0,7);
 assert.equal(steady.lastDay.marketFactor,1);
 assert.equal(soft.lastDay.marketPhase,"Recovering");
 assert.ok(soft.lastDay.demand<=steady.lastDay.demand);
});

test("supplier agreements provide a capped discounted restock rate",()=>{
 let business=createBusiness();
 const signed=signSupplierContract(business);
 assert.equal(signed.ok,true);business=signed.business;
 assert.equal(business.cash,15);assert.equal(business.supplierContract.unitCost,1);
 const restocked=restockBusiness(business,5);
 assert.equal(restocked.ok,true);assert.equal(restocked.business.cash,10);
 assert.equal(restocked.business.inventory.goods,12);
 assert.equal(restocked.business.supplierContract.remainingUnits,45);
 const expired=operateBusinessDay({...restocked.business,supplierContract:{...restocked.business.supplierContract,daysRemaining:1}},0,1);
 assert.equal(expired.supplierContract,null);
});

test("business loans record principal and fixed interest separately",()=>{
 const loan=takeBusinessLoan(createBusiness(),100);
 assert.equal(loan.ok,true);assert.equal(loan.business.cash,120);
 assert.equal(loan.business.debt,110);assert.equal(loan.business.loanPrincipalTotal,100);
 assert.equal(loan.business.loanInterestTotal,10);assert.equal(loan.business.loansTaken,1);
 assert.equal(takeBusinessLoan(createBusiness(),1001).ok,false);
 assert.equal(calculateBusinessValuation(createBusiness()),34);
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
 let s=freshGame();
 s=act(s,{type:"business",energy:0}).state;
 const r=act(s,{type:"business-draw",amount:5,energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.money,20);
 assert.equal(r.state.player.business.cash,15);
 assert.equal(r.state.player.business.ownerDrawTotal,5);
 assert.equal(r.state.player.business.profitTotal,0);
});

test("personal debt can be repaid without changing lifetime expense records",()=>{
 let state=freshGame();state.player.money=10;state.player.finance.debt=8;state.player.finance.lifetimeExpenses=20;
 const result=act(state,{type:"personal-debt-repay",amount:5,energy:0});
 assert.equal(result.ok,true);assert.equal(result.state.player.money,5);
 assert.equal(result.state.player.finance.debt,3);
 assert.equal(result.state.player.finance.lifetimeExpenses,20);
 assert.equal(act(result.state,{type:"personal-debt-repay",amount:4,energy:0}).ok,false);
});

test("owned property charges daily upkeep and records shortfalls as personal debt",()=>{
 let state=freshGame();state.player.properties=["room","cottage"];state.player.money=1;
 const result=advanceTime(state,1);
 assert.equal(result.ok,true);assert.equal(result.state.player.money,0);
 assert.equal(result.state.player.finance.debt,2);
 assert.equal(result.state.player.finance.lifetimeExpenses,3);
});

test("engine debt repayment reduces business cash and debt",()=>{
 let s=freshGame();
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
 const old=freshGame();
 old.version=8;
 old.player.business={...createBusiness(),cash:41,price:6,debt:7,ownerDrawTotal:12,inventoryPurchasesTotal:20};
 old.player.training.magic.practiceXP=35;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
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
 const first=freshGame({seed:12345}),second=freshGame({seed:12345});
 const a=act(first,{type:"event-roll",energy:0}),b=act(second,{type:"event-roll",energy:0});
 assert.equal(a.ok,true);
 assert.equal(b.ok,true);
 assert.equal(a.state.world.pendingEvent,b.state.world.pendingEvent);
 assert.deepEqual(a.state.world.rng,b.state.world.rng);
 assert.deepEqual(a.state.world.chronicle,b.state.world.chronicle);
});


test("event relationship effects update their explicit NPC target, not the first NPC",()=>{
 const s=freshGame();s.player.location="Bellmarket";s.world.pendingEvent="lost-purse";
 const miraBefore=s.player.relationshipDetails["mira-thorne"].bond;
 const rowanBefore=s.player.relationshipDetails["rowan-vale"].bond;
 const r=act(s,{type:"event",choice:"Ask around and return it",energy:0});
 assert.equal(r.ok,true);
 assert.equal(r.state.player.relationshipDetails["rowan-vale"].bond,rowanBefore+1);
 assert.equal(r.state.player.relationshipDetails["mira-thorne"].bond,miraBefore);
 assert.ok(r.state.world.completedEvents.includes("lost-purse"));
});

test("unaffordable negative-money event choices are rejected without rewards",()=>{
 const s=freshGame();s.player.location="Westmere";s.player.money=0;s.world.pendingEvent="garden-volunteer";
 const reputation=s.player.reputation;
 const r=act(s,{type:"event",choice:"Donate a few coins",energy:0});
 assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.money,0);
 assert.equal(s.player.reputation,reputation);assert.equal(s.world.pendingEvent,"garden-volunteer");
});

test("resolved one-time authored events cannot be rolled again",()=>{
 const s=freshGame();s.player.location="Westmere";s.world.pendingEvent="garden-volunteer";
 const resolved=act(s,{type:"event",choice:"Help protect the seedlings",energy:0});
 assert.equal(resolved.ok,true);
 assert.ok(resolved.state.world.completedEvents.includes("garden-volunteer"));
 const reroll=act(resolved.state,{type:"event-roll",energy:0});
 assert.equal(reroll.ok,false);
 assert.equal(reroll.state,resolved.state);
});

test("event searching is limited to one roll per in-game day",()=>{
 const s=freshGame({seed:12345});
 const first=act(s,{type:"event-roll",energy:0});assert.equal(first.ok,true);
 const cleared=JSON.parse(JSON.stringify(first.state));cleared.world.pendingEvent=null;
 const second=act(cleared,{type:"event-roll",energy:0});
 assert.equal(second.ok,false);
 assert.match(second.message,/already searched/i);
});

test("NPC social actions require the NPC to be in the player's current location",()=>{
 const s=freshGame(),mira=s.world.npcs.find(n=>n.id==="mira-thorne");
 const away=act(s,{type:"social",npc:mira.id,approach:"talk"});
 assert.equal(away.ok,false);assert.equal(away.state,s);
 s.player.location=mira.location;
 const present=act(s,{type:"social",npc:mira.id,approach:"talk"});
 assert.equal(present.ok,true);
});

test("save backup preserves the previous valid save instead of duplicating the new one",()=>{
 const original=globalThis.localStorage;
 const store=new Map();
 globalThis.localStorage={getItem:key=>store.has(key)?store.get(key):null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
 try{
  const first=freshGame();first.player.money=41;assert.equal(saveGame(first),true);
  const second=freshGame();second.player.money=27;assert.equal(saveGame(second),true);
  assert.equal(JSON.parse(store.get("everrealm-save-v17")).player.money,27);
  assert.equal(JSON.parse(store.get("everrealm-save-v17-backup")).player.money,41);
 }finally{
  if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original;
 }
});

test("NPCs receive distinct daily schedules and retain schedule memories",()=>{
 const s=freshGame({seed:12345});
 assert.ok(s.world.npcs.every(n=>n.schedule&&n.schedule.morning&&n.schedule.afternoon&&n.schedule.evening));
 assert.ok(new Set(s.world.npcs.map(n=>n.schedule.afternoon)).size>=4);
 const before=s.world.npcs[0].schedule;
 const r=advanceTime(s,1);
 const after=r.state.world.npcs[0].schedule;
 assert.notDeepEqual(after,before);
 assert.ok(r.state.world.npcs[0].memories.some(memory=>memory.schedule));
});

test("NPC households group only the residents assigned to a shared residence",()=>{
 const state=freshGame(),mira=getNpcHousehold("mira-thorne",state.world.npcs);
 assert.equal(mira.name,"Highward Collegiate Lodging");
 assert.deepEqual(mira.members,["Mira Thorne","Selene Arclight","Nella Fen"]);
 assert.equal(getNpcHousehold("rowan-vale",state.world.npcs),null);
});

test("NPC needs and work performance evolve from their daily routines",()=>{
 const state=freshGame({seed:12345}),first=state.world.npcs[0];
 assert.deepEqual(first.needs,{rest:70,social:50,learning:50});assert.equal(first.jobPerformance,0);
 const advanced=advanceTime(state,7);assert.equal(advanced.ok,true);
 const updated=advanced.state.world.npcs[0];
 assert.ok(updated.needs.rest>=0&&updated.needs.rest<=100);
 assert.ok(updated.needs.social>=0&&updated.needs.social<=100);
 assert.ok(updated.needs.learning>=0&&updated.needs.learning<=100);
 assert.ok(updated.jobPerformance>=0&&updated.jobPerformance<=100);
 assert.ok(updated.memories.length>0);
});

test("exploration discovers unique local landmarks and stops awarding repeat discovery gains",()=>{
 const first=freshGame({seed:7654}),second=freshGame({seed:7654});
 const a=act(first,{type:"explore"}),b=act(second,{type:"explore"});
 assert.equal(a.ok,true);assert.equal(b.ok,true);
 assert.equal(a.state.world.discoveries[0].id,b.state.world.discoveries[0].id);
 assert.equal(a.state.player.skills.exploration,1);
 assert.deepEqual(getLocationProgress(a.state,"vaeldorn"),{found:1,total:2,complete:false});
 const next=act(a.state,{type:"explore"});
 assert.equal(next.state.world.discoveries.length,2);
 assert.equal(getLocationProgress(next.state,"vaeldorn").complete,true);
 const skill=next.state.player.skills.exploration;
 const repeat=act(next.state,{type:"explore"});
 assert.equal(repeat.state.world.discoveries.length,2);
 assert.equal(repeat.state.player.skills.exploration,skill);
});

test("regional routes connect the local map and prevent unmapped direct travel",()=>{
 const state=freshGame();
 assert.equal(locationDiscoveries.length,16);assert.equal(locationRoutes.length,8);
 assert.equal(getLocationRoutes("vaeldorn").length,5);
 const blocked=act(state,{type:"travel",id:"stonewake",energy:0});
 assert.equal(blocked.ok,false);assert.equal(blocked.state,state);
 const first=act(state,{type:"travel",id:"bellmarket",energy:0});
 assert.equal(first.ok,true);assert.ok(first.state.world.visitedLocations.includes("bellmarket"));
 const second=act(first.state,{type:"travel",id:"stonewake",energy:0});
 assert.equal(second.ok,true);assert.equal(second.state.player.location,"Stonewake Crossing");
});

test("v13 migration adds P0 event-integrity defaults without losing world progress",()=>{
 const old=freshGame();old.version=13;
 delete old.world.completedEvents;delete old.world.eventCooldowns;delete old.world.eventRollDay;delete old.world.eventRollsToday;
 old.world.pendingEvent="lost-purse";
 old.world.discoveries=[{id:"vaeldorn-bell-tower",locationId:"vaeldorn",name:"Old Bell Tower Overlook",description:"A quiet overlook above the old civic bells.",day:0}];
 old.player.properties=["room"];
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.equal(migrated.world.pendingEvent,"lost-purse");
 assert.deepEqual(migrated.world.completedEvents,[]);
 assert.deepEqual(migrated.world.eventCooldowns,{});
 assert.equal(migrated.world.eventRollDay,-1);
 assert.equal(migrated.world.eventRollsToday,0);
 assert.deepEqual(migrated.world.discoveries,old.world.discoveries);
 assert.deepEqual(migrated.player.properties,["room"]);
 assert.equal(validateState(migrated),true);
});

test("v12 migration adds visited-location and discovery defaults without losing Phase 11 progress",()=>{
 const old=freshGame();old.version=12;delete old.world.visitedLocations;delete old.world.discoveries;
 old.player.relationshipDetails["mira-thorne"].trust=28;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.deepEqual(migrated.world.visitedLocations,["vaeldorn"]);
 assert.deepEqual(migrated.world.discoveries,[]);
 assert.equal(migrated.player.relationshipDetails["mira-thorne"].trust,28);
 assert.equal(validateState(migrated),true);
});

test("relationship approaches develop separate familiarity, trust, and respect",()=>{
 const state=freshGame(),npc=state.world.npcs.find(item=>item.id==="mira-thorne");state.player.location=npc.location;
 const talk=act(state,{type:"social",npc:npc.id,approach:"talk"});
 assert.equal(talk.ok,true);
 const afterTalk=getRelationshipDetails(talk.state.player,npc);
 assert.ok(afterTalk.familiarity>0);assert.equal(afterTalk.trust,3);assert.equal(afterTalk.respect,3);
 const listen=act(talk.state,{type:"social",npc:npc.id,approach:"listen"});
 const afterListen=getRelationshipDetails(listen.state.player,npc);
 assert.ok(afterListen.trust>afterTalk.trust);
 assert.equal(afterListen.interactionsToday,2);
 assert.ok(afterListen.bond-afterTalk.bond<4);
 const encourage=act(listen.state,{type:"social",npc:npc.id,approach:"encourage"});
 assert.ok(getRelationshipDetails(encourage.state.player,npc).respect>afterListen.respect);
});

test("relationship milestones create influence once and regional reputation is separate from money",()=>{
 const state=freshGame(),npc=state.world.npcs.find(item=>item.id==="mira-thorne");state.player.location=npc.location;
 state.player.relationshipDetails[npc.id].bond=24;
 state.player.relationshipDetails[npc.id].milestones=[];
 const region=getPlayerRegion(state),beforeRegion=state.player.regionalReputation[region]??5;
 const beforeMoney=state.player.money,beforeInfluence=state.player.influence;
 const result=act(state,{type:"social",npc:npc.id,approach:"talk"});
 assert.equal(result.ok,true);assert.equal(result.state.player.influence,beforeInfluence+1);
 assert.equal(result.state.player.money,beforeMoney);
 assert.equal(result.state.player.regionalReputation[region],beforeRegion+1);
 const again=act(result.state,{type:"social",npc:npc.id,approach:"talk"});
 assert.equal(again.state.player.influence,beforeInfluence+1);
});

test("relationship labels and organization standing remain distinct from global reputation",()=>{
 assert.equal(getRelationshipStage(0),"Stranger");assert.equal(getRelationshipStage(50),"Friend");
 const state=freshGame(),joined=act(state,{type:"join",id:"highward-house",energy:0});
 assert.equal(joined.ok,true);assert.equal(getOrganizationStanding(joined.state.player,"highward-house"),10);
 assert.equal(joined.state.player.reputation,5);assert.equal(joined.state.player.influence,2);
});

test("v11 migration preserves relationship details for legacy world residents",()=>{
 const old=freshGame();old.version=11;
 delete old.player.relationshipDetails;delete old.player.regionalReputation;delete old.player.regionalReputationDay;delete old.player.organizationStanding;
 const legacyNpc={...old.world.npcs[0],id:"legacy-resident",name:"Legacy Resident",relationship:31};
 old.world.npcs.push(legacyNpc);
 const migrated=migrateSave(old);
 assert.equal(migrated.player.relationshipDetails["legacy-resident"].bond,31);
 assert.equal(validateState(migrated),true);
});

test("v11 save migration preserves existing bonds and adds social defaults",()=>{
 const old=freshGame();old.version=11;
 delete old.player.relationshipDetails;delete old.player.regionalReputation;delete old.player.regionalReputationDay;delete old.player.organizationStanding;
 old.player.relationships["mira-thorne"]=42;old.player.relationships["highward-house"]=1;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.equal(getRelationshipDetails(migrated.player,migrated.world.npcs.find(n=>n.id==="mira-thorne")).bond,42);
 assert.equal(migrated.player.relationshipDetails["mira-thorne"].milestones.includes(25),true);
 assert.equal(getOrganizationStanding(migrated.player,"highward-house"),0);
 assert.equal(validateState(migrated),true);
});

test("social interactions adapt bond gains to familiarity and NPC traits",()=>{
 const state=freshGame(),npc=state.world.npcs.find(item=>item.id==="mira-thorne"),before=npc.relationship;state.player.location=npc.location;
 const result=act(state,{type:"social",npc:npc.id});assert.equal(result.ok,true);
 const after=result.state.world.npcs.find(item=>item.id===npc.id);
 assert.ok(after.relationship>before);assert.ok(after.needs.social>npc.needs.social);
 assert.ok(after.memories.at(-1).reaction);
});

test("daily NPC simulation is reproducible from the saved world seed",()=>{
 const first=freshGame({seed:314159}),second=freshGame({seed:314159});
 const a=advanceTime(first,1),b=advanceTime(second,1);
 assert.deepEqual(a.state.world.npcs,b.state.world.npcs);
 assert.deepEqual(a.state.world.rng,b.state.world.rng);
 assert.deepEqual(a.state.world.chronicle,b.state.world.chronicle);
});

test("genuine v10-shaped saves preserve RNG, NPC routines, and legacy sword condition/proficiency",()=>{
 const old=freshGame({seed:98765});
 old.version=10;
 old.player.combat={swordStyle:"duelist-line",weapon:{id:"practice-sword",condition:62},proficiency:{practiceSword:9}};
 old.world.rng={seed:246813579,draws:37};
 const npcBefore=old.world.npcs.map(npc=>({id:npc.id,routineSeed:npc.routineSeed,goalProgress:npc.goalProgress,goalStatus:npc.goalStatus,schedule:{...npc.schedule}}));
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.deepEqual(migrated.world.rng,{seed:246813579,draws:37});
 assert.deepEqual(migrated.world.npcs.map(npc=>({id:npc.id,routineSeed:npc.routineSeed,goalProgress:npc.goalProgress,goalStatus:npc.goalStatus,schedule:npc.schedule})),npcBefore);
 assert.deepEqual(migrated.player.combat.inventory,["practice-sword"]);
 assert.equal(migrated.player.combat.weapon.condition,62);
 assert.equal(migrated.player.combat.weaponConditions["practice-sword"],62);
 assert.equal(migrated.player.combat.proficiency.practiceSword,9);
 assert.equal(validateState(migrated),true);
});


test("new characters begin with a single practice sword and an expandable weapon inventory",()=>{
 const state=freshGame();
 assert.deepEqual(state.player.combat.inventory,["practice-sword"]);
 assert.equal(state.player.combat.weapon.id,"practice-sword");
 assert.equal(state.player.combat.weapon.weaponClass,"sword");
 assert.deepEqual(weaponCatalog.map(item=>item.weaponClass),["sword","spear","dagger","staff","greatsword"]);
 assert.ok(weaponCatalog.every(item=>item.loreStatus==="compatible-expansion"));
 assert.equal(validateState(state),true);
});

test("players can purchase and equip a weapon class without losing prior equipment",()=>{
 let state=freshGame();
 state.player.money=100;
 const bought=act(state,{type:"weapon-buy",id:"training-spear",energy:0});
 assert.equal(bought.ok,true);
 assert.equal(bought.state.player.money,100-85);
 assert.deepEqual(bought.state.player.combat.inventory,["practice-sword","training-spear"]);
 const equipped=act(bought.state,{type:"weapon-equip",id:"training-spear",energy:0});
 assert.equal(equipped.ok,true);
 assert.equal(equipped.state.player.combat.weapon.id,"training-spear");
 assert.equal(equipped.state.player.combat.weapon.weaponClass,"spear");
 assert.equal(equipped.state.player.combat.weapon.condition,95);
 assert.equal(validateState(equipped.state),true);
});


test("starting funds can unlock an alternate weapon class",()=>{
 const state=freshGame();
 const result=act(state,{type:"weapon-buy",id:"apprentice-dagger",energy:0});
 assert.equal(result.ok,true);
 assert.equal(result.state.player.money,5);
 assert.ok(result.state.player.combat.inventory.includes("apprentice-dagger"));
 assert.equal(result.state.player.combat.weapon.id,"practice-sword");
 assert.equal(validateState(result.state),true);
});
test("weapon purchases reject unknown, duplicate, and unaffordable items",()=>{
 const state=freshGame();
 const unknown=act(state,{type:"weapon-buy",id:"not-a-weapon",energy:0});
 assert.equal(unknown.ok,false);
 const duplicate=act(state,{type:"weapon-buy",id:"practice-sword",energy:0});
 assert.equal(duplicate.ok,false);
 state.player.money=10;
 const unaffordable=act(state,{type:"weapon-buy",id:"training-spear",energy:0});
 assert.equal(unaffordable.ok,false);
 assert.equal(state.player.combat.inventory.length,1);
});

test("weapon training increases class-specific proficiency and wears the equipped item",()=>{
 let state=freshGame();
 state.player.money=100;
 state=act(state,{type:"weapon-buy",id:"training-spear",energy:0}).state;
 state=act(state,{type:"weapon-equip",id:"training-spear",energy:0}).state;
 const trained=act(state,{type:"training",track:"swordsmanship",focus:"technique",energy:12});
 assert.equal(trained.ok,true);
 assert.equal(trained.state.player.combat.proficiency.spear,1);
 assert.equal(trained.state.player.combat.proficiency.practiceSword,0);
 assert.equal(trained.state.player.combat.weapon.condition,94);
 assert.equal(trained.state.player.combat.weaponConditions["training-spear"],94);
 assert.equal(validateState(trained.state),true);
});

test("learned spells can be cast only by spending mana and time",()=>{let s=freshGame();s.player.skills.magic=1;s=act(s,{type:"spell",id:"spark",energy:0}).state;const before=s.player.mana;const r=act(s,{type:"cast-spell",id:"spark"});assert.equal(r.ok,true);assert.equal(r.state.player.mana,before-2);assert.equal(r.state.player.lightUntilDay,1);assert.equal(r.state.player.timeOfDay,s.player.timeOfDay+15);assert.equal(validateState(r.state),true)});
test("spellcasting rejects unknown, unlearned, under-skilled, and unaffordable spells without mutation",()=>{let s=freshGame();s.player.skills.magic=5;const unknown=act(s,{type:"cast-spell",id:"not-a-spell"});assert.equal(unknown.ok,false);assert.equal(unknown.state,s);const unlearned=act(s,{type:"cast-spell",id:"ward"});assert.equal(unlearned.ok,false);s.player.spellbook=["ward"];s.player.mana=2;const poor=act(s,{type:"cast-spell",id:"ward"});assert.equal(poor.ok,false);assert.equal(poor.state,s)});
test("Mend restores health and energy while consuming its mana cost",()=>{let s=freshGame();s.player.skills.magic=2;s.player.spellbook=["mend"];s.player.health=50;s.player.energy=50;const r=act(s,{type:"cast-spell",id:"mend"});assert.equal(r.ok,true);assert.equal(r.state.player.mana,6);assert.equal(r.state.player.health,62);assert.equal(r.state.player.energy,52)});
test("Wind Whisper requires a nearby named NPC and records the interaction",()=>{let s=freshGame();s.player.skills.magic=3;s.player.spellbook=["whisper"];const n=s.world.npcs[0];n.location=s.player.location;const before=s.player.relationshipDetails[n.id].bond;const r=act(s,{type:"cast-spell",id:"whisper",targetNpcId:n.id});assert.equal(r.ok,true);assert.equal(r.state.player.relationshipDetails[n.id].bond,before+2);assert.ok(r.state.world.npcs[0].memories.some(memory=>memory.activity.includes("wind-carried message")));});
test("Traveler's Ward protects one journey and cannot stack beyond three charges",()=>{let s=freshGame();s.player.skills.magic=5;s.player.spellbook=["ward"];let r=act(s,{type:"cast-spell",id:"ward"});assert.equal(r.ok,true);assert.equal(r.state.player.wardCharges,1);const route=locationRoutes.find(item=>item.from==="vaeldorn"||item.to==="vaeldorn");const destination=route.from==="vaeldorn"?route.to:route.from;r=act(r.state,{type:"travel",id:destination});assert.equal(r.ok,true);assert.equal(r.state.player.wardCharges,0);assert.equal(r.state.player.energy,73);});
test("mana regenerates through rest and a new day and respects skill-based capacity",()=>{let s=freshGame();assert.equal(getMaxMana(s.player),10);s.player.skills.magic=5;assert.equal(getMaxMana(s.player),20);s.player.mana=0;let r=act(s,{type:"rest",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.mana,3);r=advanceTime(r.state,1);assert.equal(r.ok,true);assert.equal(r.state.player.mana,10)});
test("v16 saves migrate mana and spell effects into v17",()=>{let s=freshGame();s.version=16;s.player.skills.magic=3;delete s.player.mana;delete s.player.lightUntilDay;delete s.player.wardCharges;const migrated=migrateSave(s);assert.equal(migrated.version,17);assert.equal(migrated.player.mana,16);assert.equal(migrated.player.lightUntilDay,-1);assert.equal(migrated.player.wardCharges,0);assert.equal(validateState(migrated),true)});
test("magic disciplines report learned spells, available spells, and assessment readiness",()=>{
 const player=freshGame().player;
 let progress=getMagicDisciplineProgress(player);
 const light=progress.find(item=>item.discipline==="Light");
 assert.equal(light.learned,0);assert.equal(light.total,2);assert.equal(light.available,0);
 player.skills.magic=3;player.spellbook=["spark","glimmer"];
 progress=getMagicDisciplineProgress(player);
 assert.equal(progress.find(item=>item.discipline==="Light").learned,2);
 assert.equal(progress.find(item=>item.discipline==="Light").assessmentReady,true);
 assert.equal(progress.find(item=>item.discipline==="Wind").available,1);
});

test("weapon classes have balanced weighted spar contributions",()=>{
 const expected={sword:2,spear:3,dagger:2.5,staff:1.5,greatsword:4};
 for(const weapon of weaponCatalog){
  assert.equal(calculateWeaponSparContribution(weapon),expected[weapon.weaponClass]);
 }
});

test("spar score is pure, includes shared skill and class proficiency, and limits sword styles to swords",()=>{
 const state=freshGame();
 state.player.skills.swordsmanship=4;
 state.player.training.swordsmanship.technique=3;
 state.player.training.swordsmanship.footwork=2;
 state.player.combat.proficiency.practiceSword=5;
 state.player.combat.swordStyle="duelist-line";
 const sword=state.player.combat.weapon;
 assert.ok(Math.abs(calculateSparScore(state.player,sword)-(4*3+3*2+2+Math.sqrt(5)+0.5+2+2))<1e-9);
 const spear=weaponCatalog.find(item=>item.weaponClass==="spear");
 state.player.combat.proficiency.spear=5;
 assert.ok(Math.abs(calculateSparScore(state.player,spear)-(4*3+3*2+2+Math.sqrt(5)+0.5+3))<1e-9);
 const staff=weaponCatalog.find(item=>item.weaponClass==="staff");
 state.player.skills.magic=6;
 state.player.combat.proficiency.staff=5;
 assert.ok(Math.abs(calculateSparScore(state.player,staff)-(4*3+3*2+2+Math.sqrt(5)+0.5+2+1.5))<1e-9);
 assert.equal(state.player.combat.weapon.condition,100);
 state.player.skills.magic=100000;
 assert.ok(calculateSparScore(state.player,staff)<100);
 assert.deepEqual(getWeaponMastery(0).tier,"Untrained");
 assert.deepEqual(getWeaponMastery(5).tier,"Novice");
 assert.deepEqual(getWeaponMastery(15).tier,"Adept");
 assert.deepEqual(getWeaponMastery(35).tier,"Expert");
 assert.deepEqual(getWeaponMastery(70).tier,"Master");
});

test("sparring uses the equipped weapon class proficiency and abstract weapon attributes",()=>{
 let state=freshGame();
 state.player.money=100;
 state=act(state,{type:"weapon-buy",id:"training-spear",energy:0}).state;
 state=act(state,{type:"weapon-equip",id:"training-spear",energy:0}).state;
 state.player.skills.swordsmanship=4;
 state.player.training.swordsmanship.technique=3;
 state.player.training.swordsmanship.footwork=2;
 state.player.combat.proficiency.spear=2;
 const result=act(state,{type:"spar",opponentId:"academy-initiate"});
 assert.equal(result.ok,true);
 assert.equal(result.state.player.combat.weapon.condition,90);
 assert.equal(result.state.player.combat.proficiency.spear,4);
 assert.equal(result.state.player.combat.proficiency.practiceSword,0);
 assert.equal(validateState(result.state),true);
});

test("repair restores the equipped weapon using its own repair rate",()=>{
 let state=freshGame();
 state.player.money=100;
 state=act(state,{type:"weapon-buy",id:"training-spear",energy:0}).state;
 state=act(state,{type:"weapon-equip",id:"training-spear",energy:0}).state;
 state.player.combat.weapon.condition=80;state.player.combat.weaponConditions["training-spear"]=80;
 const result=act(state,{type:"repair-weapon",energy:0});
 assert.equal(result.ok,true);
 assert.equal(result.state.player.combat.weapon.condition,95);
 assert.equal(result.state.player.money,100-85-4);
 assert.equal(result.state.player.combat.weaponConditions["training-spear"],95);
 assert.equal(validateState(result.state),true);
});

test("v10 saves migrate combat inventory while preserving equipped weapon condition and proficiency",()=>{
 const old=freshGame();
 old.version=10;
 old.player.combat={swordStyle:"duelist-line",weapon:{id:"practice-sword",condition:62},proficiency:{practiceSword:9}};
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.deepEqual(migrated.player.combat.inventory,["practice-sword"]);
 assert.equal(migrated.player.combat.weapon.id,"practice-sword");
 assert.equal(migrated.player.combat.weapon.condition,62);
 assert.equal(migrated.player.combat.proficiency.practiceSword,9);
 assert.equal(migrated.player.combat.proficiency.spear,0);
 assert.equal(validateState(migrated),true);
});

test("weapon technique chronicle names the equipped non-sword class",()=>{
 for(const weapon of weaponCatalog.filter(item=>item.weaponClass!=="sword")){
  let state=freshGame();
  state.player.money=500;
  state=act(state,{type:"weapon-buy",id:weapon.id,energy:0}).state;
  state=act(state,{type:"weapon-equip",id:weapon.id,energy:0}).state;
  const result=act(state,{type:"training",track:"swordsmanship",focus:"technique",energy:12});
  assert.equal(result.ok,true);
  assert.match(result.state.world.chronicle[0].text,new RegExp(weapon.weaponClass+" technique"));
  assert.doesNotMatch(result.state.world.chronicle[0].text,/Practiced sword forms/);
 }
});

test("repairing a full-condition weapon fails without charging or changing state",()=>{
 const state=freshGame();
 const result=act(state,{type:"repair-weapon",energy:0});
 assert.equal(result.ok,false);
 assert.match(result.message,/already in good condition/);
 assert.equal(result.state.player.money,state.player.money);
 assert.equal(result.state.player.combat.weapon.condition,100);
 assert.equal(result.state.player.combat.weaponConditions["practice-sword"],100);
});

test("repair rejects insufficient funds without changing either condition record",()=>{
 let state=freshGame();
 state.player.money=0;
 state.player.combat.weapon.condition=50;
 state.player.combat.weaponConditions["practice-sword"]=50;
 const result=act(state,{type:"repair-weapon",energy:0});
 assert.equal(result.ok,false);
 assert.equal(result.state.player.combat.weapon.condition,50);
 assert.equal(result.state.player.combat.weaponConditions["practice-sword"],50);
 assert.equal(result.state.player.money,0);
});

test("fresh game has valid v2 character, world, and wallet",()=>{const s=freshGame();assert.equal(s.version,17);assert.equal(s.player.age,16);assert.equal(s.player.money,50);assert.equal(s.player.location,"Vaeldorn");assert.equal(s.world.locations[0].id,"vaeldorn");assert.ok(s.world.npcs.length>=4);assert.equal(validateState(s),true)});
test("actions improve skills and create chronicle entries",()=>{const s=freshGame();const r=act(s,{type:"study"});assert.equal(r.ok,true);assert.equal(r.state.player.skills.knowledge,2);assert.ok(r.state.world.chronicle.length);assert.equal(validateState(r.state),true)});
test("energy guard blocks actions without mutating original state",()=>{const s=freshGame();s.player.energy=0;const r=act(s,{type:"study"});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.skills.knowledge,1)});
test("course enrollment charges tuition but credential requires three study sessions",()=>{let s=freshGame();let r=act(s,{type:"course",id:"foundations"});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.money,42);assert.equal(s.player.credentials.length,0);for(let i=0;i<3;i++){r=act(s,{type:"study-course",id:"foundations",energy:0});assert.equal(r.ok,true);s=r.state}assert.ok(s.player.credentials.includes("Foundation Certificate"));assert.equal(s.player.skills.knowledge,6)});
test("employment pays only after a valid completed shift",()=>{let s=freshGame();s.player.location="Bellmarket";s=act(s,{type:"apply",id:"market-helper",energy:0}).state;const r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,true,r.message);assert.equal(r.state.player.money,57);assert.equal(r.state.player.experience,1);assert.equal(r.state.player.job.completedShifts,1);assert.equal(r.state.player.job.lastShiftDay,0);assert.equal(validateState(r.state),true)});
test("advancing days without working never pays passive wages",()=>{let s=freshGame();s.player.location="Bellmarket";s=act(s,{type:"apply",id:"market-helper",energy:0}).state;const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.money,50);assert.equal(r.state.player.experience,0);assert.equal(r.state.player.job.missedShifts,1)});
test("employment shift enforces workplace, workday, time, and energy",()=>{let s=freshGame();s=act(s,{type:"apply",id:"market-helper",energy:0}).state;let r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,false);s.player.location="Bellmarket";s.player.timeOfDay=11*60;r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,false);s.player.timeOfDay=9*60;s.player.energy=10;r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,false);s.player.energy=85;s.world.stats.days=5;r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,false)});
test("employment cannot complete two shifts on one day",()=>{let s=freshGame();s.player.location="Bellmarket";s=act(s,{type:"apply",id:"market-helper",energy:0}).state;s.player.timeOfDay=9*60;let r=act(s,{type:"work-shift",energy:18});assert.equal(r.ok,true,r.message);r=act(r.state,{type:"work-shift",energy:18});assert.equal(r.ok,false)});
test("v14 employment records migrate into v16 shift tracking",()=>{let s=freshGame();s.version=14;s.player.job={...jobs.find(job=>job.id==="market-helper")};s.player.occupation="Market Assistant";const migrated=migrateSave(s);assert.equal(migrated.version,17);assert.equal(migrated.player.job.completedShifts,0);assert.equal(migrated.player.job.missedShifts,0);assert.equal(migrated.player.job.lastShiftDay,-1);assert.equal(migrated.player.job.workplace,"Bellmarket");assert.equal(validateState(migrated),true)});
test("v15 business saves migrate workers to productive staff without losing payroll or cash",()=>{let s=freshGame();s.version=15;s.player.business=createBusiness();s.player.business.cash=24;s.player.business.employees=[{id:"legacy-worker",role:"Shop assistant",dailyWage:3}];s.player.business.dailyWages=3;const migrated=migrateSave(s);assert.equal(migrated.version,17);assert.equal(migrated.player.business.cash,24);assert.equal(migrated.player.business.employees.length,1);assert.equal(migrated.player.business.employees[0].id,"worker-1");assert.equal(migrated.player.business.employees[0].productivity,1);assert.equal(migrated.player.business.dailyWages,3);assert.equal(validateState(migrated),true)});
test("v16 saves migrate mana defaults into v17 without losing magic skill",()=>{let s=freshGame();s.version=16;s.player.skills.magic=3;delete s.player.mana;delete s.player.lightUntilDay;delete s.player.wardCharges;const migrated=migrateSave(s);assert.equal(migrated.version,17);assert.equal(migrated.player.mana,16);assert.equal(migrated.player.lightUntilDay,-1);assert.equal(migrated.player.wardCharges,0);assert.equal(validateState(migrated),true)});
test("time cannot advance while event awaits choice",()=>{const s=freshGame();s.world.pendingEvent="lost-purse";const r=advanceTime(s,1);assert.equal(r.ok,false);assert.equal(r.state.player.day,1)});
test("event choice resolves pending event and applies outcome",()=>{const s=freshGame();s.world.pendingEvent="market-festival";const r=act(s,{type:"event",choice:"Help a merchant",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.pendingEvent,null);assert.equal(r.state.player.money,55);assert.equal(r.state.world.stats.events,1)});
test("invalid negative wallet and calendar are rejected",()=>{const s=freshGame();s.player.money=-1;assert.throws(()=>validateState(s));const t=freshGame();t.player.month=99;assert.throws(()=>validateState(t))});
test("advance is capped and invalid durations do not change save",()=>{const s=freshGame();const r=advanceTime(s,361);assert.equal(r.ok,false);assert.equal(r.state,s)});
test("one year of time advances player and NPC age by one year",()=>{const s=freshGame();s.world.pendingEvent=null;const r=advanceTime(s,360);assert.equal(r.ok,true);assert.equal(r.state.player.age,17);assert.equal(r.state.player.year,1043);assert.equal(r.state.world.npcs[0].age,20)});
test("save export/import round trips state and rejects tampering",()=>{const s=freshGame({name:"Test Adventurer"});const imported=importSave(exportSave(s));assert.equal(imported.player.name,"Test Adventurer");assert.equal(imported.version,17);imported.player.money=-10;assert.throws(()=>importSave(exportSave(imported)))});
test("legacy v1 save migration upgrades fields and schema",()=>{const old=freshGame();old.version=1;delete old.player.courseProgress;delete old.player.jobPerformance;const migrated=migrateSave(old);assert.equal(migrated.version,17);assert.deepEqual(migrated.player.courseProgress,{});assert.equal(migrated.player.jobPerformance,0);assert.equal(validateState(migrated),true)});
test("business earns a bounded daily prototype income and records operation",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.money,15);assert.equal(r.state.player.business.daysOpen,1);assert.equal(r.state.player.business.lastDay.profit,5)});

test("duplicate course enrollment is rejected without a second tuition charge",()=>{let s=freshGame();s=act(s,{type:"course",id:"foundations",energy:0}).state;const money=s.player.money;const r=act(s,{type:"course",id:"foundations",energy:0});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.money,money)});
test("travel unlock charges once and updates current location",()=>{let s=freshGame();let r=act(s,{type:"travel",id:"copperrow",energy:0});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.money,46);assert.equal(s.player.location,"Copperrow");r=act(s,{type:"travel",id:"copperrow",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money,46)});
test("organization membership is recorded and cannot be duplicated",()=>{let s=freshGame();let r=act(s,{type:"join",id:"highward-house",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.organizations[0].members,19);assert.equal(r.state.player.influence,2);r=act(r.state,{type:"join",id:"highward-house",energy:0});assert.equal(r.ok,false)});
test("new event catalog entries are all resolvable",()=>{const s=freshGame();s.world.pendingEvent="garden-volunteer";const r=act(s,{type:"event",choice:"Help protect the seedlings",energy:0});assert.equal(r.ok,true);assert.equal(r.state.world.pendingEvent,null);assert.equal(r.state.player.skills.craft,1)});
test("course catalog and career catalog expose additional paths",()=>{const s=freshGame();assert.ok(s.world.locations.length>=8);assert.ok(s.world.npcs.length>=8);assert.ok(jobs.length>=8);assert.ok(courses.length>=8)});

test("validator rejects malformed NPC and orphaned course progress",()=>{const s=freshGame();s.world.npcs[0].wealth=-4;assert.throws(()=>validateState(s));const t=freshGame();t.player.courseProgress.unknown=1;assert.throws(()=>validateState(t))});

test("Vaeldorn opening world contains compatible original lore",()=>{
 const s=freshGame();
 assert.equal(s.player.location,"Vaeldorn");
 assert.ok(s.world.locations.some(x=>x.name==="Copperrow"&&x.loreStatus==="compatible-expansion"));
 assert.ok(s.world.npcs.every(n=>n.loreStatus==="compatible-expansion"));
 assert.ok(s.world.organizations.every(o=>o.loreStatus==="compatible-expansion"));
 assert.equal(validateState(s),true);
});

test("v2 save migration preserves player progress and safely replaces placeholder setting",()=>{
 const old=freshGame({name:"Returning Player"});
 old.version=2;
 old.player.location="Asterfall";
 old.player.money=321;
 old.player.skills.magic=7;
 old.world.chronicle=[{id:"old-entry",date:"Spring 1, Year 1042",text:"A remembered day",kind:"personal"}];
 const migrated=migrateSave(old);
 assert.equal(migrated.version,17);
 assert.equal(migrated.player.name,"Returning Player");
 assert.equal(migrated.player.money,321);
 assert.equal(migrated.player.skills.magic,7);
 assert.equal(migrated.player.location,"Vaeldorn");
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
 const s=freshGame();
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
  const s=freshGame();
  const r=act(s,{type:"event-roll",energy:0});
  assert.equal(r.ok,true);
  assert.ok(getEventsForLocation(s.player.location).some(event=>event.id===r.state.world.pendingEvent));
 } finally { Math.random=original; }
});

test("magic training improves control and theory independently with practice XP",()=>{let s=freshGame();let r=act(s,{type:"training",track:"magic",focus:"control"});assert.equal(r.ok,true);s=r.state;assert.equal(s.player.skills.magic,0);assert.equal(s.player.training.magic.control,1);assert.equal(s.player.training.magic.theory,0);assert.equal(s.player.training.magic.practiceXP,40);assert.equal(s.player.energy,73);r=act(s,{type:"training",track:"magic",focus:"theory"});assert.equal(r.ok,true);assert.equal(r.state.player.training.magic.sessions,2);assert.equal(r.state.player.training.magic.practiceXP,70);assert.equal(r.state.player.training.magic.dailySessions,2);assert.equal(validateState(r.state),true)});
test("swordsmanship training tracks technique and footwork separately",()=>{const s=freshGame();const r=act(s,{type:"training",track:"swordsmanship",focus:"footwork"});assert.equal(r.ok,true);assert.equal(r.state.player.skills.swordsmanship,0);assert.equal(r.state.player.training.swordsmanship.footwork,1);assert.equal(r.state.player.training.swordsmanship.technique,0);assert.equal(r.state.player.training.swordsmanship.practiceXP,40);assert.equal(validateState(r.state),true)});
test("combat training rejects invalid focus and respects fatigue guard",()=>{const s=freshGame();const bad=act(s,{type:"training",track:"swordsmanship",focus:"spellcasting"});assert.equal(bad.ok,false);const tired=freshGame();tired.player.energy=5;const blocked=act(tired,{type:"training",track:"magic",focus:"control"});assert.equal(blocked.ok,false);assert.equal(tired.player.training.magic.sessions,0)});
test("v3 save migration adds swordsmanship and training without losing progress",()=>{const old=freshGame({name:"Returning Blade"});old.version=3;old.player.money=222;old.player.skills.magic=4;delete old.player.skills.swordsmanship;delete old.player.training;const migrated=migrateSave(old);assert.equal(migrated.version,17);assert.equal(migrated.player.money,222);assert.equal(migrated.player.skills.magic,4);assert.equal(migrated.player.skills.swordsmanship,0);assert.equal(migrated.player.training.magic.sessions,0);assert.equal(validateState(migrated),true)});

test("local instructors charge their fee and improve only their taught focus",()=>{let s=freshGame();const teacher=trainingInstructors.find(item=>item.id==="sera-lume");const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(r.ok,true);assert.equal(r.state.player.money,50-teacher.fee);assert.equal(r.state.player.training.magic.control,teacher.quality);assert.equal(r.state.player.training.magic.theory,0);assert.ok(r.state.world.chronicle[0].text.includes(teacher.name));assert.equal(validateState(r.state),true)});
test("instructors cannot be used outside their location or for another discipline",()=>{const s=freshGame();const teacher=trainingInstructors.find(item=>item.id==="tavian-orrel");const wrongPlace=act(s,{type:"training",track:"magic",focus:"theory",instructorId:teacher.id,energy:12});assert.equal(wrongPlace.ok,false);assert.equal(s.player.money,50);s.player.location="Highward Terrace";const wrongFocus=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(wrongFocus.ok,false)});
test("instructor lesson fails without sufficient fee and leaves original save unchanged",()=>{const s=freshGame();s.player.money=0;const teacher=trainingInstructors.find(item=>item.id==="sera-lume");const r=act(s,{type:"training",track:"magic",focus:"control",instructorId:teacher.id,energy:12});assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(s.player.energy,85);assert.equal(s.player.training.magic.sessions,0)});

test("sword styles are recognized, selected, and marked as compatible expansions",()=>{const s=freshGame();assert.ok(swordStyles.some(style=>style.id==="balanced-form"));assert.ok(swordStyles.every(style=>style.loreStatus==="compatible-expansion"));const r=act(s,{type:"training",track:"swordsmanship",focus:"technique",styleId:"duelist-line"});assert.equal(r.ok,true);assert.equal(r.state.player.combat.swordStyle,"duelist-line");assert.equal(r.state.player.combat.weapon.condition,99);assert.equal(validateState(r.state),true)});
test("sparring uses opponent difficulty, weapon condition, and proficiency",()=>{let s=freshGame();s.player.skills.swordsmanship=4;s.player.training.swordsmanship.technique=3;s.player.training.swordsmanship.footwork=2;s.player.combat.proficiency.practiceSword=2;const r=act(s,{type:"spar",opponentId:"academy-initiate"});assert.equal(r.ok,true);assert.equal(r.state.player.combat.weapon.condition,95);assert.equal(r.state.player.combat.proficiency.practiceSword,4);assert.equal(r.state.player.training.swordsmanship.technique,4);assert.equal(validateState(r.state),true)});
test("sparring rejects broken equipment and unknown opponents without changing save",()=>{const s=freshGame();s.player.combat.weapon.condition=0;const broken=act(s,{type:"spar",opponentId:"academy-initiate"});assert.equal(broken.ok,false);assert.equal(broken.state,s);const unknown=act(s,{type:"spar",opponentId:"not-real"});assert.equal(unknown.ok,false);assert.equal(unknown.state,s)});
test("v4 saves migrate with default sword style, practice weapon, and proficiency",()=>{const old=freshGame();old.version=4;delete old.player.combat;const migrated=migrateSave(old);assert.equal(migrated.version,17);assert.equal(migrated.player.combat.swordStyle,"balanced-form");assert.equal(migrated.player.combat.weapon.condition,100);assert.equal(validateState(migrated),true)});

test("practice weapon can be repaired for a condition-based fee",()=>{const s=freshGame();s.player.combat.weapon.condition=70;s.player.combat.weaponConditions["practice-sword"]=70;const r=act(s,{type:"repair-weapon",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.combat.weapon.condition,100);assert.equal(r.state.player.money,47);assert.ok(r.state.world.chronicle[0].text.includes("3 bronze"));assert.equal(validateState(r.state),true)});
test("repair rejects full condition and insufficient funds without mutating state",()=>{const s=freshGame();const full=act(s,{type:"repair-weapon",energy:0});assert.equal(full.ok,false);const worn=freshGame();worn.player.combat.weapon.condition=10;worn.player.money=0;const poor=act(worn,{type:"repair-weapon",energy:0});assert.equal(poor.ok,false);assert.equal(poor.state,worn)});

test("v5 saves migrate into the expanded finance and business schema",()=>{const old=freshGame();old.version=5;delete old.player.finance;const migrated=migrateSave(old);assert.equal(migrated.version,17);assert.deepEqual(migrated.player.finance,{savings:0,debt:0,lifetimeIncome:0,lifetimeExpenses:0});assert.equal(validateState(migrated),true)});
test("business has separate cash, stock, price, costs, and a daily profit-and-loss record",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;assert.equal(s.player.money,15);assert.equal(s.player.business.cash,20);assert.equal(s.player.business.inventory.goods,7);const r=advanceTime(s,1);assert.equal(r.ok,true);assert.equal(r.state.player.business.daysOpen,1);assert.equal(r.state.player.business.lastDay.unitsSold,3);assert.equal(r.state.player.business.lastDay.revenue,12);assert.equal(r.state.player.business.lastDay.costs,7);assert.equal(r.state.player.business.lastDay.profit,5);assert.equal(r.state.player.money,15)});
test("business restocking uses business cash and rejects unaffordable orders",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;let r=act(s,{type:"business-restock",quantity:5,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.cash,10);assert.equal(r.state.player.business.inventory.goods,12);const poor={...r.state,player:{...r.state.player,business:{...r.state.player.business,cash:0}}};r=act(poor,{type:"business-restock",quantity:5,energy:0});assert.equal(r.ok,false)});
test("owner investment moves money into business cash without creating profit",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;const r=act(s,{type:"business-invest",amount:5,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money,10);assert.equal(r.state.player.business.cash,25);assert.equal(r.state.player.business.profitTotal,0)});
test("business pricing changes actual customer demand and validates price bounds",()=>{const base=createBusiness();const normal=operateBusinessDay(base,5);const higher=operateBusinessDay({...base,price:6},5);const extreme=operateBusinessDay({...base,price:1000},5);assert.equal(normal.lastDay.demand,4);assert.equal(higher.lastDay.demand,3);assert.equal(extreme.lastDay.demand,0);let s=freshGame();s=act(s,{type:"business",energy:0}).state;const r=act(s,{type:"business-price",price:6,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.price,6)});
test("business pricing action accepts the full supported range and rejects invalid values",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;let r=act(s,{type:"business-price",price:1,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.price,1);r=act(r.state,{type:"business-price",price:1000,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.price,1000);r=act(r.state,{type:"business-price",price:1001,energy:0});assert.equal(r.ok,false);assert.equal(r.state.player.business.price,1000)});
test("business payroll is a real daily expense and hiring is capped",()=>{let s=freshGame();s=act(s,{type:"business",energy:0}).state;let r=act(s,{type:"business-hire",energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.business.dailyWages,2);r=advanceTime(r.state,1);assert.equal(r.state.player.business.lastDay.costs,11);assert.equal(r.state.player.business.lastDay.profit,5)});
test("hiring a worker increases actual next-day business service capacity",()=>{let owner=freshGame();owner.player.money=100;owner=act(owner,{type:"business",energy:0}).state;const staffed=act(owner,{type:"business-hire",energy:0});assert.equal(staffed.ok,true);const ownerDay=advanceTime(owner,1);const staffedDay=advanceTime(staffed.state,1);assert.equal(ownerDay.ok,true);assert.equal(staffedDay.ok,true);assert.equal(staffedDay.state.player.business.lastDay.serviceCapacity,ownerDay.state.player.business.lastDay.serviceCapacity+1);assert.equal(staffedDay.state.player.business.lastDay.workerProductivity,1);assert.equal(staffedDay.state.player.business.lastDay.operatingCosts,ownerDay.state.player.business.lastDay.operatingCosts+2);assert.equal(validateState(staffedDay.state),true)});
test("business workers add real service capacity and increase fulfilled sales",()=>{const base=createBusiness();const ownerOnly=operateBusinessDay(base,0,1);const staffed=operateBusinessDay({...base,employees:[{id:"worker-1",role:"Shop assistant",dailyWage:2,productivity:1}],dailyWages:2},0,1);assert.equal(ownerOnly.lastDay.demand,4);assert.equal(ownerOnly.lastDay.serviceCapacity,3);assert.equal(ownerOnly.lastDay.unitsSold,3);assert.equal(staffed.lastDay.serviceCapacity,4);assert.equal(staffed.lastDay.workerProductivity,1);assert.equal(staffed.lastDay.unitsSold,4);assert.equal(staffed.lastDay.unservedDemand,0);assert.equal(staffed.lastDay.operatingCosts,3);assert.equal(validateBusiness(staffed),true)});
test("business worker records reject invalid productivity and cap staff count",()=>{const b=createBusiness();assert.throws(()=>validateBusiness({...b,employees:[{id:"worker-1",role:"Shop assistant",dailyWage:2,productivity:0}]}));assert.throws(()=>validateBusiness({...b,employees:[1,2,3,4].map(n=>({id:"worker-"+n,role:"Shop assistant",dailyWage:2,productivity:1})),dailyWages:8}))});
test("personal savings deposits and withdrawals preserve total wallet plus savings",()=>{let s=freshGame();let r=act(s,{type:"deposit",amount:20,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money+r.state.player.finance.savings,50);r=act(r.state,{type:"withdraw",amount:5,energy:0});assert.equal(r.ok,true);assert.equal(r.state.player.money,35);assert.equal(r.state.player.finance.savings,15)});
test("daily NPC simulation maintains activity and dated memory records",()=>{const s=freshGame();const r=advanceTime(s,1);assert.equal(r.ok,true);assert.ok(r.state.world.npcs.every(n=>typeof n.activity==="string"));assert.ok(r.state.world.npcs.every(n=>Array.isArray(n.memories)))});

test("new character reset removes every supported legacy save key including v10",()=>{const original=globalThis.localStorage;const removed=[];globalThis.localStorage={removeItem:key=>removed.push(key)};try{resetGame();for(const key of ["everrealm-save-v15","everrealm-save-v15-backup","everrealm-save-v10","everrealm-save-v10-backup","everrealm-save-v9","everrealm-save-v9-backup","everrealm-save-v8","everrealm-save-v8-backup","everrealm-save-v7","everrealm-save-v7-backup","everrealm-save-v6","everrealm-save-v6-backup","everrealm-save-v5","everrealm-save-v4","everrealm-save-v3","everrealm-save-v2","everrealm-save-v1"])assert.ok(removed.includes(key),key+" should be cleared")}finally{if(original===undefined)delete globalThis.localStorage;else globalThis.localStorage=original}});


test("caller-supplied energy cannot reduce the engine cost of progression actions",()=>{
 const tired=freshGame();tired.player.energy=11;
 const blocked=act(tired,{type:"training",track:"magic",focus:"control",energy:0});
 assert.equal(blocked.ok,false);
 assert.equal(tired.player.energy,11);
 const ready=freshGame();ready.player.energy=20;
 const trained=act(ready,{type:"training",track:"magic",focus:"control",energy:0});
 assert.equal(trained.ok,true);
 assert.equal(trained.state.player.energy,8);
 const social=freshGame();social.player.energy=7;
 const npc=social.world.npcs[0];social.player.location=npc.location;
 assert.equal(act(social,{type:"social",npc:npc.id,energy:0}).ok,false);
});

test("partial legacy NPC schedules are completed from generated defaults",()=>{
 const old=freshGame({seed:123});old.version=16;
 old.world.npcs[0].schedule={morning:"Working at the workshop"};
 const migrated=migrateSave(old);
 assert.equal(migrated.world.npcs[0].schedule.morning,"Working at the workshop");
 assert.equal(typeof migrated.world.npcs[0].schedule.afternoon,"string");
 assert.equal(typeof migrated.world.npcs[0].schedule.evening,"string");
 assert.equal(validateState(migrated),true);
});

test("save validation rejects unknown weapon conditions and malformed relationship entries",()=>{
 const extraWeapon=freshGame();
 extraWeapon.player.combat.weaponConditions["ghost-sword"]=50;
 assert.throws(()=>validateState(extraWeapon),/combat equipment/);
 const badRelationship=freshGame();
 badRelationship.player.relationships["mira-thorne"]=200;
 assert.throws(()=>validateState(badRelationship),/relationship records/);
 const badKey=freshGame();
 badKey.player.relationships["unknown-person"]=10;
 assert.throws(()=>validateState(badKey),/relationship records/);
 const member=freshGame();
 member.player.relationships[member.world.organizations[0].id]=1;
 assert.equal(validateState(member),true);
});

test("save validation requires catalog salary for an owned job",()=>{
 const state=freshGame(),catalogJob=jobs[0];
 state.player.job={...catalogJob,completedShifts:0,missedShifts:0,lastShiftDay:-1};
 assert.equal(validateState(state),true);
 state.player.job.salary+=1;
 assert.throws(()=>validateState(state),/employment record/);
});


test("supplier contracts cannot charge a fee when no discount is possible",()=>{
 const business=createBusiness();
 business.unitCost=1;
 const result=signSupplierContract(business);
 assert.equal(result.ok,false);
 assert.equal(result.business.cash,business.cash);
 assert.equal(result.business.supplierContract,null);
 assert.match(result.message,/minimum|discount/i);
});
