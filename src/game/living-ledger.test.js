import test from "node:test";
import assert from "node:assert/strict";
import {calculateMarketPrice,createLivingLedger,createRegionalMarket,validateLivingLedger,simulateMarketMonth,simulateHouseholdDemand,simulateNpcMarketMonth,simulateMageLabor,runEconomyCalibration,HOUSEHOLD_DEMAND_MAX,tradeGoods,applyKingdomShock,addTreasuryStress,debasementEligible,goodsCatalog,kingdomCatalog,settleTreasury,assessTreasuryCrisis,applyFiscalRecovery,resolveKingdomShock} from "./living-ledger.js";

test("household demand is budget-limited and does not create or transfer money",()=>{
 const market=createRegionalMarket("vaeldorn",321);
 for(const row of Object.values(market.goods))row.price=1000;
 const beforeTreasury=market.treasury.balance;
 const beforeSupply=Object.fromEntries(Object.entries(market.goods).map(([id,row])=>[id,row.supply]));
 const modeled=simulateHouseholdDemand(market);
 const summary=modeled.householdDemand.lastSummary;
 assert.ok(summary.requestedValue>summary.budgetCeiling);
 assert.ok(summary.affordableValue<=summary.budgetCeiling);
 assert.ok(summary.affordableUnits<summary.requestedUnits);
 assert.equal(modeled.treasury.balance,beforeTreasury);
 assert.deepEqual(Object.fromEntries(Object.entries(modeled.goods).map(([id,row])=>[id,row.supply])),beforeSupply);
 assert.equal(modeled.npcMarket.cash,undefined);
 assert.equal(market.treasury.balance,beforeTreasury);
});

test("monthly markets incorporate bounded household demand into prices deterministically",()=>{
 const first=createRegionalMarket("dravak",654),second=createRegionalMarket("dravak",654);
 const a=simulateMarketMonth(first),b=simulateMarketMonth(second);
 assert.deepEqual(a,b);
 assert.equal(a.householdDemand.lastSimulatedMonth,1);
 assert.ok(a.householdDemand.lastSummary.budgetCeiling>0);
 assert.ok(a.householdDemand.lastSummary.byGood["mana-crystal"]>0);
 assert.ok(a.householdDemand.lastSummary.byGood["mana-ink"]>0);
 assert.ok(a.householdDemand.lastSummary.affordableValue<=a.householdDemand.lastSummary.budgetCeiling);
 for(const row of Object.values(a.goods))assert.ok(row.demand>=0&&row.demand<=HOUSEHOLD_DEMAND_MAX);
 assert.equal(first.householdDemand.lastSimulatedMonth,0);
});

test("household and market demand remain bounded over three simulated years",()=>{
 let market=createRegionalMarket("noxhaven",9876);
 for(let month=0;month<36;month++){
  market=simulateMarketMonth(market);
  assert.ok(Object.values(market.goods).every(row=>row.demand>=0&&row.demand<=HOUSEHOLD_DEMAND_MAX));
  assert.ok(market.householdDemand.lastSummary.affordableValue<=market.householdDemand.lastSummary.budgetCeiling);
 }
 assert.equal(market.month,36);
 assert.equal(market.householdDemand.lastSimulatedMonth,36);
});

test("NPC market actors have stable identities, budgets, preferences, and conserved cash",()=>{
 const market=createRegionalMarket("vaeldorn",2026);
 const initial=market.npcMarket.exchangePool+market.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 assert.equal(market.npcMarket.actors.length,6);
 assert.equal(new Set(market.npcMarket.actors.map(actor=>actor.id)).size,6);
 const a=simulateNpcMarketMonth(market),b=simulateNpcMarketMonth(market);
 assert.deepEqual(a,b);
 const final=a.npcMarket.exchangePool+a.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 assert.equal(final,initial);
 assert.ok(a.npcMarket.lastTrades.every(trade=>trade.id&&trade.actorId&&trade.total===trade.quantity*trade.unitPrice));
 assert.ok(a.npcMarket.actors.every(actor=>actor.cash>=0&&actor.budget>=0));
 assert.equal(market.npcMarket.tradeVolume,0);
});

test("legacy regional markets initialize NPC actor ledgers on the next monthly tick",()=>{
 const market=createRegionalMarket("vaeldorn",19);
 delete market.npcMarket.actors;delete market.npcMarket.exchangePool;delete market.npcMarket.openingExchangePool;delete market.npcMarket.totalTransferred;
 assert.equal(validateLivingLedger(createLivingLedger(19)),true);
 const upgraded=simulateMarketMonth(market);
 assert.equal(upgraded.npcMarket.actors.length,6);
 assert.ok(Number.isFinite(upgraded.npcMarket.exchangePool));
 assert.ok(upgraded.npcMarket.actors.every(actor=>actor.id&&actor.cash>=0));
});

test("NPC actor market simulation remains deterministic and auditable over 36 months",()=>{
 let market=createRegionalMarket("dravak",44);
 const initial=market.npcMarket.exchangePool+market.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 for(let month=0;month<36;month++)market=simulateMarketMonth(market);
 const final=market.npcMarket.exchangePool+market.npcMarket.actors.reduce((sum,actor)=>sum+actor.cash,0);
 assert.equal(final,initial);
 assert.equal(market.month,36);
 assert.ok(market.npcMarket.actors.every(actor=>Number.isInteger(actor.transactions)&&actor.transactions>=0));
 assert.ok(market.npcMarket.totalTransferred>=0);
});

test("mana scarcity adjusts generic mage labor openings and F-through-SS wage bands",()=>{
 const market=createRegionalMarket("noxhaven",77);
 const calm=simulateMageLabor(market);
 const scarce=structuredClone(market);
 for(const id of ["mana-crystal","mana-ink","ward-stone","enchanted-thread","spell-focus"]){scarce.goods[id].demand=300;scarce.goods[id].supply=10;}
 const strained=simulateMageLabor(scarce);
 assert.ok(strained.mageLabor.scarcityIndex>calm.mageLabor.scarcityIndex);
 assert.ok(strained.mageLabor.wageMultiplier>calm.mageLabor.wageMultiplier);
 assert.ok(strained.mageLabor.monthlyOpenings>=1&&strained.mageLabor.monthlyOpenings<=20);
 assert.deepEqual(Object.keys(strained.mageLabor.wageByRank),["F","E","D","C","B","A","S","SS"]);
 assert.ok(strained.mageLabor.wageByRank.SS>strained.mageLabor.wageByRank.F);
});

test("blockade route disruption persists until risk falls below the reopening threshold",()=>{
 let market=applyKingdomShock(createRegionalMarket("dravak",33),{type:"blockade"});
 assert.equal(market.routes.active,false);
 assert.ok(market.routes.risk>=75);
 market=simulateMarketMonth(market);
 assert.equal(market.routes.active,false);
 market=simulateMarketMonth(market);
 assert.equal(market.routes.active,false);
 market=simulateMarketMonth(market);
 assert.equal(market.routes.active,true);
 assert.ok(market.routes.risk<70);
});

test("blocked trade routes suspend caravan activity without disabling local market actors",()=>{
 const market=createRegionalMarket("vaeldorn",1234);
 const blocked=applyKingdomShock(market,{type:"blockade"});
 const result=simulateNpcMarketMonth(blocked);
 assert.equal(result.routes.active,false);
 assert.ok(!result.npcMarket.lastTrades.some(trade=>trade.role==="merchant-caravan"));
 assert.ok(result.npcMarket.actors.some(actor=>actor.transactions>0));
});
test("regional shock consequences are recorded once and update household demand",()=>{
 const market=createRegionalMarket("vaeldorn",81);
 const shocked=applyKingdomShock(market,{type:"harvest-failure"});
 const event=shocked.events.find(item=>item.type==="regional-shock");
 assert.ok(event);
 assert.equal(event.sourceId,shocked.activeShocks[0].id);
 assert.deepEqual(event.payload.affectedSystems,["regional-market","household-demand","treasury","trade-routes","npc-market-actors"]);
 assert.ok(shocked.householdDemand.lastSummary.requestedValue>0);
 const recovered=resolveKingdomShock(shocked,shocked.activeShocks[0].id,{recovery:"relief"}).market;
 assert.equal(recovered.events.filter(item=>item.type==="shock-recovery").length,1);
 assert.equal(recovered.events.filter(item=>item.type==="regional-shock").length,1);
});

test("36-month twelve-kingdom calibration preserves actor money and all market bounds",()=>{
 const a=runEconomyCalibration({seed:20261220,months:36});
 const b=runEconomyCalibration({seed:20261220,months:36});
 assert.deepEqual(a,b);
 assert.equal(a.kingdoms,12);
 assert.equal(a.goodsPerKingdom,27);
 assert.equal(a.moneyConserved,true);
 assert.equal(a.allPricesValid,true);
 assert.equal(a.allPricesWithinCatalogBounds,true);
 assert.equal(a.allMonthlyPriceMovesBounded,true);
 assert.equal(a.allDemandBounded,true);
 assert.equal(a.allSupplyPositive,true);
 assert.equal(a.allHouseholdsAffordable,true);
 assert.equal(a.allActorWalletsValid,true);
 assert.equal(a.months,36);
});

test("Living Ledger creates twelve kingdom markets and twenty-five regional goods",()=>{
 const ledger=createLivingLedger(42);
 assert.equal(kingdomCatalog.length,12);assert.equal(goodsCatalog.length,27);
 assert.equal(Object.keys(ledger.kingdoms).length,12);
 assert.ok(kingdomCatalog.every(k=>Object.keys(ledger.kingdoms[k.id].goods).length===27));
 assert.equal(validateLivingLedger(ledger),true);
});
test("market pricing follows demand/supply power and clamps extreme prices",()=>{
 const good=goodsCatalog.find(g=>g.id==="bread");
 assert.equal(calculateMarketPrice(good,100,100),2);
 assert.equal(calculateMarketPrice(good,1,100000),8);
 assert.equal(calculateMarketPrice(good,100000,1),1);
 assert.throws(()=>calculateMarketPrice(good,0,2));
});
test("monthly market movement stays within ten percent and simulation is reproducible",()=>{
 const a=createRegionalMarket("vaeldorn",99),b=createRegionalMarket("vaeldorn",99);
 const first=simulateMarketMonth(a),second=simulateMarketMonth(b);
 assert.deepEqual(first,second);
 for(const good of goodsCatalog){const old=a.goods[good.id].price,next=first.goods[good.id].price;assert.ok(next<=old*1.1+1&&next>=old*0.9-1)}
 assert.equal(first.month,a.month+1);assert.equal(first.treasury.stress,7.9);
});
test("trade spread and market depth prevent fixed-price infinite flip",()=>{
 const market=createRegionalMarket("vaeldorn",11);
 const buy=tradeGoods(market,"bread",10,"buy");assert.equal(buy.ok,true);assert.ok(buy.unitPrice>market.goods.bread.price);
 const sell=tradeGoods(buy.market,"bread",10,"sell");assert.equal(sell.ok,true);assert.ok(sell.unitPrice<buy.unitPrice);
 assert.equal(tradeGoods(market,"bread",0,"buy").ok,false);
});
test("harvest, blockade, war, and dungeon shocks change regional supply, routes, and stress",()=>{
 const market=createRegionalMarket("dravak",7);
 const harvest=applyKingdomShock(market,{type:"harvest-failure"});assert.ok(harvest.goods.grain.supply<market.goods.grain.supply);assert.ok(harvest.treasury.stress>market.treasury.stress);
 const blockade=applyKingdomShock(market,{type:"blockade"});assert.equal(blockade.routes.active,false);assert.ok(blockade.routes.risk>0);
 const war=applyKingdomShock(market,{type:"war"});assert.ok(war.goods.grain.demand>market.goods.grain.demand);
 const dungeon=applyKingdomShock(market,{type:"dungeon-break"});assert.ok(dungeon.goods["mana-crystal"].supply>market.goods["mana-crystal"].supply);
});
test("Treasury stress requires all crisis conditions before debasement",()=>{
 let market=createRegionalMarket("noxhaven",3);
 market=addTreasuryStress(market,90,"war");
 assert.equal(debasementEligible(market),false);
 market.treasury.balance=500;assert.equal(debasementEligible(market),false);
 market.treasury.recoveryOptionsExhausted=true;assert.equal(debasementEligible(market),true);
 assert.ok(market.treasury.stress<=100);
});
test("treasury settlement accounts for income and expenses and validates inputs",()=>{
 const market=createRegionalMarket("vaeldorn",4);
 const settled=settleTreasury(market,{income:5000,expenses:2000});
 assert.equal(settled.treasury.balance,market.treasury.balance+3000);
 const deficit=settleTreasury(market,{income:0,expenses:25000});
 assert.ok(deficit.treasury.stress>market.treasury.stress);
 assert.throws(()=>settleTreasury(market,{income:-1,expenses:0}));
});


test("Treasury crisis assessment separates stress, low reserves, and exhausted recovery options",()=>{
 const market=createRegionalMarket("vaeldorn",81);
 market.treasury.stress=82;market.treasury.balance=500;
 const assessment=assessTreasuryCrisis(market);
 assert.equal(assessment.stressBand,"critical");assert.equal(assessment.fundsCritical,true);
 assert.equal(assessment.recoveryOptionsExhausted,false);assert.equal(assessment.debasementEligible,false);
 assert.equal(assessment.warnings.length,2);
 market.treasury.recoveryOptionsExhausted=true;
 assert.equal(assessTreasuryCrisis(market).debasementEligible,true);
});

test("fiscal recovery restores reserves, lowers stress, and records a bounded history entry",()=>{
 const market=createRegionalMarket("dravak",91);market.treasury.stress=45;market.treasury.balance=200;
 const recovered=applyFiscalRecovery(market,{amount:1200,method:"trade-reopening"});
 assert.equal(recovered.treasury.balance,1400);assert.equal(recovered.treasury.stress,37);
 assert.equal(recovered.treasury.recoveryOptionsExhausted,false);
 assert.equal(recovered.shocks.at(-1).type,"fiscal-recovery");assert.equal(market.treasury.balance,200);
 assert.throws(()=>applyFiscalRecovery(market,{amount:-1}));
 assert.throws(()=>applyFiscalRecovery(market,{amount:5,method:"magic-money"}));
});

test("treasury settlement records a ledger snapshot and stable years reduce pressure",()=>{
 const market=createRegionalMarket("noxhaven",27);market.treasury.stress=40;
 const settled=settleTreasury(market,{income:10000,expenses:2000,stableYear:true,recoveryOptionsExhausted:false});
 assert.equal(settled.treasury.lastSettlement.net,8000);
 assert.equal(settled.treasury.lastSettlement.balanceBefore,market.treasury.balance);
 assert.equal(settled.treasury.lastSettlement.balanceAfter,market.treasury.balance+8000);
 assert.equal(settled.treasury.stress,35.2);
 assert.equal(settled.treasury.recoveryOptionsExhausted,false);
});


test("regional shocks receive deterministic IDs, persist active status, and age by simulated month",()=>{
 const market=createRegionalMarket("vaeldorn",15),shocked=applyKingdomShock(market,{type:"blockade"});
 const id=shocked.activeShocks[0].id;
 assert.equal(id,"shock-vaeldorn-0-blockade-1");assert.equal(shocked.activeShocks[0].status,"active");
 const month=simulateMarketMonth(shocked);
 assert.equal(month.activeShocks[0].monthsActive,1);
 assert.equal(month.activeShocks[0].status,"active");
 assert.deepEqual(market.activeShocks,[]);
});

test("regional shock recovery is explicit, auditable, and cannot resolve twice",()=>{
 const market=createRegionalMarket("dravak",16),shocked=applyKingdomShock(market,{type:"harvest-failure"});
 const id=shocked.activeShocks[0].id,stress=shocked.treasury.stress,supply=shocked.goods.grain.supply;
 const recovered=resolveKingdomShock(shocked,id,{recovery:"relief"});
 assert.equal(recovered.ok,true);assert.equal(recovered.market.activeShocks[0].status,"recovered");
 assert.ok(recovered.market.treasury.stress<stress);assert.ok(recovered.market.goods.grain.supply>supply);
 assert.equal(recovered.market.shocks.find(item=>item.id===id).status,"recovered");
 assert.equal(resolveKingdomShock(recovered.market,id).ok,false);
 assert.throws(()=>resolveKingdomShock(shocked,id,{recovery:"invented"}));
});
