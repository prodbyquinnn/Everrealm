import test from "node:test";
import assert from "node:assert/strict";
import {freshGame,act,advanceTime,migrateSave,validateState,SAVE_VERSION,getEventsForLocation} from "./engine.js";
import {kingdomCatalog,goodsCatalog} from "./living-ledger.js";
function advanceDaysResolvingEvents(state,days){
 let current=state,remaining=days,guard=0;
 while(remaining>0&&guard++<days+100){
  const result=advanceTime(current,remaining);
  assert.equal(result.ok,true);
  const advanced=result.state.world.stats.days-current.world.stats.days;
  assert.ok(advanced>0);
  current=result.state;remaining-=advanced;
  if(current.world.pendingEvent){
   const event=current.world.events.find(item=>item.id===current.world.pendingEvent)||getEventsForLocation(current.player.location).find(item=>item.id===current.world.pendingEvent);
   assert.ok(event);
   const resolved=act(current,{type:"event",choice:event.choices[0].label});
   assert.equal(resolved.ok,true);
   current=resolved.state;
  }
 }
 assert.equal(remaining,0);
 return current;
}


test("new Everrealm saves include a valid twelve-kingdom Living Ledger",()=>{
 const state=freshGame({name:"Ledger Tester",seed:123});
 assert.equal(state.version,13);assert.equal(SAVE_VERSION,13);
 assert.equal(Object.keys(state.world.livingLedger.kingdoms).length,12);
 assert.equal(Object.keys(state.world.livingLedger.kingdoms.vaeldorn.goods).length,27);
 assert.equal(validateState(state),true);
});
test("v10 save migration preserves player and world progress while adding ledger state",()=>{
 const old=freshGame({name:"Returning Player",seed:123});
 old.version=10;delete old.world.livingLedger;old.player.money=321;old.world.stats.days=44;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,13);assert.equal(migrated.player.name,"Returning Player");
 assert.equal(migrated.player.money,321);assert.equal(migrated.world.stats.days,44);
 assert.equal(migrated.world.livingLedger.monthsSimulated,0);assert.equal(validateState(migrated),true);
});
test("Living Ledger updates once per 30-day in-game month and leaves old market intact",()=>{
 const state=freshGame({seed:77}),oldMarket=structuredClone(state.world.market);
 const before=state.world.livingLedger.kingdoms.vaeldorn.goods.bread.price;
 const advanced=advanceDaysResolvingEvents(state,30);
 assert.equal(advanced.world.livingLedger.monthsSimulated,1);
 assert.deepEqual(advanced.world.market,oldMarket);
 assert.equal(advanced.world.livingLedger.kingdoms.vaeldorn.month,1);
 assert.ok(advanced.world.livingLedger.kingdoms.vaeldorn.goods.bread.price>=1);
 assert.equal(validateState(advanced),true);
 assert.equal(state.world.livingLedger.kingdoms.vaeldorn.goods.bread.price,before);
});
test("ledger validation rejects missing kingdom or malformed market supply",()=>{
 const state=freshGame();delete state.world.livingLedger.kingdoms.dravak;
 assert.throws(()=>validateState(state));
 const bad=freshGame();bad.world.livingLedger.kingdoms.vaeldorn.goods.bread.supply=0;
 assert.throws(()=>validateState(bad));
});

test("player can buy and sell regional goods with inventory and wallet updates",()=>{
 const state=freshGame({name:"Market Trader",seed:222});
 state.player.money=100;
 const bought=act(state,{type:"market-trade",item:"bread",quantity:2,side:"buy",energy:0});
 assert.equal(bought.ok,true);assert.equal(bought.state.player.inventory.bread,2);
 assert.ok(bought.state.player.money<state.player.money);
 const sold=act(bought.state,{type:"market-trade",item:"bread",quantity:1,side:"sell",energy:0});
 assert.equal(sold.ok,true);assert.equal(sold.state.player.inventory.bread,1);
 assert.ok(sold.state.player.money>bought.state.player.money);
 assert.equal(state.player.inventory.bread,undefined);
 assert.equal(validateState(sold.state),true);
});
test("player cannot sell goods they do not own or submit invalid market orders",()=>{
 const state=freshGame({seed:223});
 assert.equal(act(state,{type:"market-trade",item:"bread",quantity:1,side:"sell",energy:0}).ok,false);
 assert.equal(act(state,{type:"market-trade",item:"bread",quantity:101,side:"buy",energy:0}).ok,false);
 assert.equal(act(state,{type:"market-trade",item:"not-a-good",quantity:1,side:"buy",energy:0}).ok,false);
});
test("regional economy events reach the world chronicle exactly once",()=>{
 const state=createLedgerTestState();
 const market=state.world.livingLedger.kingdoms.vaeldorn;
 market.events=[{id:"event-vaeldorn-0-regional-shock-shock-test",type:"regional-shock",kingdomId:"vaeldorn",month:0,source:"living-ledger",sourceId:"shock-test",payload:{shockType:"harvest-failure"},createdAtMonth:0}];
 state.player.day=30;
 const first=advanceTime(state,1);
 assert.equal(first.ok,true);
 assert.equal(first.state.world.livingLedger.chronicle.filter(event=>event.id==="event-vaeldorn-0-regional-shock-shock-test").length,1);
 assert.equal(first.state.world.chronicle.filter(entry=>entry.eventId==="event-vaeldorn-0-regional-shock-shock-test").length,1);
 first.state.world.pendingEvent=null;
 first.state.player.day=30;
 const second=advanceTime(first.state,1);
 assert.equal(second.ok,true);
 assert.equal(second.state.world.livingLedger.chronicle.filter(event=>event.id==="event-vaeldorn-0-regional-shock-shock-test").length,1);
 assert.equal(second.state.world.chronicle.filter(entry=>entry.eventId==="event-vaeldorn-0-regional-shock-shock-test").length,1);
});

test("NPC merchants create deterministic monthly market activity",()=>{
 const a=createLedgerTestState(),b=createLedgerTestState();
 const first=advanceDaysResolvingEvents(a,30),second=advanceDaysResolvingEvents(b,30);
 const market=first.world.livingLedger.kingdoms.vaeldorn;
 assert.ok(market.npcMarket.lastTrades.length>0&&market.npcMarket.lastTrades.length<=6);
 assert.equal(new Set(market.npcMarket.lastTrades.map(trade=>trade.actorId)).size,market.npcMarket.lastTrades.length);
 assert.ok(market.npcMarket.actors.every(actor=>actor.cash>=0));
 assert.deepEqual(first.world.livingLedger,second.world.livingLedger);
 assert.ok(market.npcMarket.tradeVolume>0);
});
function createLedgerTestState(){return freshGame({name:"NPC market test",seed:224})}
