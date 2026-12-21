import test from "node:test";
import assert from "node:assert/strict";
import {
 createHousingState,ensureHousingState,validateHousingState,purchaseProperty,rentHome,
 setHome,leaseProperty,cancelPropertyLease,maintainProperty,leaveRentalHome,settleHousingDay
} from "./housing.js";
import {createLivingLedger} from "./living-ledger.js";

function player(overrides={}){
 return {money:500,properties:[],housing:createHousingState(),inventory:{vegetables:0},finance:{lifetimeIncome:0,lifetimeExpenses:0},...overrides};
}
function npc(id="tenant-1",overrides={}){
 return {id,name:"Test Tenant",wealth:100,household:{cash:100,income:10,expenses:5,savings:100,arrears:0},...overrides};
}

test("housing purchases update money, lifetime expenses, ownership index and home",()=>{
 const p=player();
 const result=purchaseProperty(p,"cottage");
 assert.equal(result.ok,true);
 assert.equal(p.money,410);
 assert.equal(p.finance.lifetimeExpenses,90);
 assert.deepEqual(p.properties,["cottage"]);
 assert.equal(p.housing.homeId,"cottage");
 assert.equal(validateHousingState(p.housing,p.properties),true);
});

test("housing rejects unknown, duplicate and unaffordable purchases without charging",()=>{
 const p=player({money:20});
 assert.equal(purchaseProperty(p,"castle").ok,false);
 assert.equal(purchaseProperty(p,"cottage").ok,false);
 assert.equal(p.money,20);
 assert.deepEqual(p.properties,[]);
});

test("daily room rent is charged once and arrears are tracked without negative cash",()=>{
 const p=player({money:1});
 assert.equal(rentHome(p).ok,true);
 const ledger=createLivingLedger(19);
 const first=settleHousingDay(p,[],ledger,1);
 assert.equal(first.player.money,0);
 assert.equal(first.player.housing.rentPaidTotal,1);
 assert.equal(first.player.housing.rentalHome.arrears,1);
 assert.equal(first.player.housing.arrears,1);
 const repeated=settleHousingDay(first.player,first.npcs,first.ledger,1);
 assert.equal(repeated.player.housing.rentPaidTotal,1);
 assert.equal(repeated.player.housing.rentalHome.arrears,1);
});

test("leaving a rented room stops future daily rent",()=>{
 const p=player();
 rentHome(p);
 assert.equal(leaveRentalHome(p).ok,true);
 assert.equal(p.housing.homeId,null);
 assert.equal(p.housing.rentalHome,null);
 const result=settleHousingDay(p,[],createLivingLedger(20),1);
 assert.equal(result.player.money,500);
});

test("owned property upkeep, maintenance and home switching work",()=>{
 const p=player();
 purchaseProperty(p,"room");
 const before=p.money;
 const settled=settleHousingDay(p,[],createLivingLedger(21),1);
 assert.equal(settled.player.money,before-1);
 assert.equal(settled.player.housing.ownedProperties[0].upkeepPaid,1);
 const property=settled.player.housing.ownedProperties[0];
 property.condition=50;
 assert.equal(maintainProperty(settled.player,"room").ok,true);
 assert.equal(property.condition,75);
 assert.equal(setHome(settled.player,"room").ok,true);
});

test("leases target the selected vacant non-home property and collect rent",()=>{
 const p=player();
 purchaseProperty(p,"room");
 purchaseProperty(p,"cottage");
 const tenants=[npc()];
 assert.equal(leaseProperty(p,"cottage","tenant-1",tenants).ok,true);
 const settled=settleHousingDay(p,tenants,createLivingLedger(22),1);
 assert.equal(settled.player.money,500-40-90-1+2);
 assert.equal(settled.player.housing.rentIncomeTotal,2);
 assert.equal(settled.npcs[0].household.cash,98);
 assert.equal(settled.player.housing.ownedProperties.find(x=>x.id==="cottage").occupantId,"tenant-1");
});

test("canon-protected tenants and unaffordable tenants cannot be leased",()=>{
 const p=player();
 purchaseProperty(p,"room");
 purchaseProperty(p,"cottage");
 assert.equal(leaseProperty(p,"cottage","protected",[npc("protected",{canonProtected:true})]).ok,false);
 assert.equal(leaseProperty(p,"cottage","poor",[npc("poor",{household:{cash:0,income:0,expenses:1,savings:0,arrears:0}})]).ok,false);
 assert.equal(p.housing.ownedProperties.find(x=>x.id==="cottage").occupantId,null);
});

test("ending a lease releases the property and housing state rejects inconsistent ownership",()=>{
 const p=player();
 purchaseProperty(p,"room");
 purchaseProperty(p,"cottage");
 const tenants=[npc()];
 assert.equal(leaseProperty(p,"cottage","tenant-1",tenants).ok,true);
 assert.equal(cancelPropertyLease(p,"cottage").ok,true);
 assert.equal(p.housing.ownedProperties.find(x=>x.id==="cottage").occupantId,null);
 assert.throws(()=>validateHousingState(p.housing,[]),/ownership index/);
});
