import test from "node:test";
import assert from "node:assert/strict";
import {calculateMarketPrice,createLivingLedger,createRegionalMarket,validateLivingLedger,simulateMarketMonth,tradeGoods,applyKingdomShock,addTreasuryStress,debasementEligible,goodsCatalog,kingdomCatalog,settleTreasury} from "./living-ledger.js";

test("Living Ledger creates twelve kingdom markets and twenty-five regional goods",()=>{
 const ledger=createLivingLedger(42);
 assert.equal(kingdomCatalog.length,12);assert.equal(goodsCatalog.length,25);
 assert.equal(Object.keys(ledger.kingdoms).length,12);
 assert.ok(kingdomCatalog.every(k=>Object.keys(ledger.kingdoms[k.id].goods).length===25));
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
