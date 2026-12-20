import test from "node:test";
import assert from "node:assert/strict";
import {freshGame,advanceTime,migrateSave,validateState,SAVE_VERSION} from "./engine.js";
import {kingdomCatalog,goodsCatalog} from "./living-ledger.js";

test("new Everrealm saves include a valid twelve-kingdom Living Ledger",()=>{
 const state=freshGame({name:"Ledger Tester",seed:123});
 assert.equal(state.version,11);assert.equal(SAVE_VERSION,11);
 assert.equal(Object.keys(state.world.livingLedger.kingdoms).length,12);
 assert.equal(Object.keys(state.world.livingLedger.kingdoms.vaeldorn.goods).length,25);
 assert.equal(validateState(state),true);
});
test("v10 save migration preserves player and world progress while adding ledger state",()=>{
 const old=freshGame({name:"Returning Player",seed:123});
 old.version=10;delete old.world.livingLedger;old.player.money=321;old.world.stats.days=44;
 const migrated=migrateSave(old);
 assert.equal(migrated.version,11);assert.equal(migrated.player.name,"Returning Player");
 assert.equal(migrated.player.money,321);assert.equal(migrated.world.stats.days,44);
 assert.equal(migrated.world.livingLedger.monthsSimulated,0);assert.equal(validateState(migrated),true);
});
test("Living Ledger updates once per 30-day in-game month and leaves old market intact",()=>{
 const state=freshGame({seed:77}),oldMarket=structuredClone(state.world.market);
 const before=state.world.livingLedger.kingdoms.vaeldorn.goods.bread.price;
 const result=advanceTime(state,30);
 assert.equal(result.ok,true);assert.equal(result.state.world.livingLedger.monthsSimulated,1);
 assert.deepEqual(result.state.world.market,oldMarket);
 assert.equal(result.state.world.livingLedger.kingdoms.vaeldorn.month,1);
 assert.ok(result.state.world.livingLedger.kingdoms.vaeldorn.goods.bread.price>=1);
 assert.equal(validateState(result.state),true);
 assert.equal(state.world.livingLedger.kingdoms.vaeldorn.goods.bread.price,before);
});
test("ledger validation rejects missing kingdom or malformed market supply",()=>{
 const state=freshGame();delete state.world.livingLedger.kingdoms.dravak;
 assert.throws(()=>validateState(state));
 const bad=freshGame();bad.world.livingLedger.kingdoms.vaeldorn.goods.bread.supply=0;
 assert.throws(()=>validateState(bad));
});
