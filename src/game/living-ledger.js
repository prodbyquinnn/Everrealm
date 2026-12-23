import { ensureRoutesState, recoverCorridor } from "./trade-routes.js";
import { validatePopulationMigration } from "./population-migration.js";
// The Living Ledger: deterministic regional economy foundation.
// Compatible expansion data only; unconfirmed kingdom names remain deliberately unnamed.
// This is a local simulation module, not a secure server-authoritative ledger.
export const BRONZE_PER_SILVER = 5;
export const SILVER_PER_GOLD = 100;
export const BRONZE_PER_GOLD = BRONZE_PER_SILVER * SILVER_PER_GOLD;
export const PRICE_POWER = 0.6;
export const PRICE_MIN_MULTIPLIER = 0.25;
export const PRICE_MAX_MULTIPLIER = 4;
export const MONTHLY_PRICE_MOVE_CAP = 0.10;
export const HOUSEHOLD_DEMAND_MAX = 10000;

// Aggregate simulation cohorts are balancing defaults, not named or canonized populations.
const HOUSEHOLD_COHORT_DEFAULTS = [
 {id:"modest",households:60,monthlyBudgetPerHousehold:1.25,serviceNeedPerHousehold:0.15,needs:{grain:0.30,bread:0.20,vegetables:0.25,fish:0.05,meat:0.03,cloth:0.01,timber:0.01}},
 {id:"working",households:30,monthlyBudgetPerHousehold:2.25,serviceNeedPerHousehold:0.25,needs:{grain:0.30,bread:0.25,vegetables:0.30,fish:0.10,meat:0.08,cloth:0.03,timber:0.02,books:0.02,tea:0.01,"mana-ink":0.01}},
 {id:"affluent",households:10,monthlyBudgetPerHousehold:5,serviceNeedPerHousehold:0.5,needs:{grain:0.30,bread:0.20,vegetables:0.30,fish:0.20,meat:0.20,cloth:0.10,timber:0.03,books:0.10,tea:0.10,jewelry:0.02,"mana-crystal":0.03,"mana-ink":0.02,"ward-stone":0.01}}
];
const NPC_ACTOR_DEFAULTS = [
 {id:"vaeldorn-farmers",role:"farmers",cash:900,budget:80,maxOrder:4,preferences:["grain","vegetables","meat"],inventory:{"grain":12,"vegetables":8}},
 {id:"regional-provisioner",role:"provisioner",cash:1100,budget:100,maxOrder:4,preferences:["grain","bread","fish","vegetables"],inventory:{grain:8,bread:10,fish:6},business:{inputGoodId:"grain",outputGoodId:"bread",inputPerOutput:1,workers:2,dailyWage:1,priceMultiplier:1.15,maxMonthlyOutput:20,productionTotal:0,wagesPaid:0,lastProcessedMonth:-1}},
 {id:"craft-guild",role:"craft-guild",cash:1500,budget:120,maxOrder:3,preferences:["iron-ingot","basic-tools","repair-kit"],inventory:{"iron-ingot":12,"basic-tools":3},business:{inputGoodId:"iron-ingot",outputGoodId:"basic-tools",inputPerOutput:1,workers:2,dailyWage:2,priceMultiplier:1.2,maxMonthlyOutput:18,productionTotal:0,wagesPaid:0,lastProcessedMonth:-1}},
 {id:"merchant-caravan",role:"merchant-caravan",cash:1800,budget:150,maxOrder:4,preferences:["cloth","tea","books"],inventory:{cloth:8,tea:4}},
 {id:"mana-broker",role:"mana-broker",cash:2200,budget:180,maxOrder:3,preferences:["mana-crystal","mana-ink","ward-stone"],inventory:{"mana-crystal":4,"mana-ink":5}},
 {id:"toolmakers",role:"toolmakers",cash:1300,budget:110,maxOrder:3,preferences:["timber","iron-ore","iron-ingot","workshop-tools"],inventory:{timber:8,"iron-ore":10},business:{inputGoodId:"iron-ore",outputGoodId:"iron-ingot",inputPerOutput:2,workers:2,dailyWage:2,priceMultiplier:1.2,maxMonthlyOutput:16,productionTotal:0,wagesPaid:0,lastProcessedMonth:-1}}
];
const MAGE_RANK_BASE_WAGES = {F:1,E:2,D:3,C:5,B:8,A:13,S:21,SS:34};

export const DEBASEMENT_STRESS_THRESHOLD = 80;

export const kingdomCatalog = [
  {id:"vaeldorn",name:"Vaeldorn",loreStatus:"canon-anchor"},
  {id:"dravak",name:"Dravak",loreStatus:"canon-anchor"},
  {id:"noxhaven",name:"Noxhaven",loreStatus:"canon-anchor"},
  ...Array.from({length:9},(_,index)=>({id:"kingdom-"+String(index+4).padStart(2,"0"),name:"Uncharted Kingdom "+String(index+4).padStart(2,"0"),loreStatus:"name-pending-approval"}))
];

export const goodsCatalog = [
  {id:"bread",name:"Bread",category:"food",basePrice:2},
  {id:"grain",name:"Grain",category:"food",basePrice:1},
  {id:"fish",name:"Fish",category:"food",basePrice:3},
  {id:"meat",name:"Meat",category:"food",basePrice:5},
  {id:"vegetables",name:"Vegetables",category:"food",basePrice:2},
  {id:"timber",name:"Timber",category:"materials",basePrice:4},
  {id:"stone",name:"Stone",category:"materials",basePrice:5},
  {id:"iron-ore",name:"Iron Ore",category:"materials",basePrice:8},
  {id:"iron-ingot",name:"Iron Ingot",category:"materials",basePrice:14},
  {id:"cloth",name:"Cloth",category:"materials",basePrice:6},
  {id:"basic-tools",name:"Basic Tools",category:"tools",basePrice:12},
  {id:"repair-kit",name:"Repair Kit",category:"tools",basePrice:10},
  {id:"cooking-pot",name:"Cooking Pot",category:"tools",basePrice:16},
  {id:"handcart",name:"Handcart",category:"tools",basePrice:35},
  {id:"workshop-tools",name:"Workshop Tools",category:"tools",basePrice:45},
  {id:"tea",name:"Tea",category:"luxuries",basePrice:8},
  {id:"fine-cloth",name:"Fine Cloth",category:"luxuries",basePrice:20},
  {id:"jewelry",name:"Jewelry",category:"luxuries",basePrice:60},
  {id:"books",name:"Books",category:"luxuries",basePrice:18},
  {id:"perfume",name:"Perfume",category:"luxuries",basePrice:25},
  {id:"mana-crystal",name:"Mana Crystal",category:"mana-goods",basePrice:30},
  {id:"mana-ink",name:"Mana Ink",category:"mana-goods",basePrice:22},
  {id:"ward-stone",name:"Ward Stone",category:"mana-goods",basePrice:50},
  {id:"enchanted-thread",name:"Enchanted Thread",category:"mana-goods",basePrice:40},
  {id:"spell-focus",name:"Spell Focus",category:"mana-goods",basePrice:75},
  {id:"focus-ink",name:"Focus Ink",category:"mana-goods",basePrice:18},
  {id:"school-essence",name:"School Essence",category:"mana-goods",basePrice:45}
];

function clamp(value,min,max){return Math.max(min,Math.min(max,value))}
function stableSeed(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)||1}
function nextRandom(seed){let x=seed>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)||1}
function roundBronze(value){return Math.max(1,Math.round(value))}
export function calculateMarketPrice(good,supply,demand){
 if(!good||!Number.isFinite(supply)||supply<=0||!Number.isFinite(demand)||demand<0)throw new Error("Market supply and demand must be valid.");
 const multiplier=clamp(Math.pow(Math.max(0.01,demand/supply),PRICE_POWER),PRICE_MIN_MULTIPLIER,PRICE_MAX_MULTIPLIER);
 return roundBronze(good.basePrice*multiplier);
}
export function createHouseholdDemandState(){return {version:1,lastSimulatedMonth:0,cohorts:structuredClone(HOUSEHOLD_COHORT_DEFAULTS),lastSummary:{requestedValue:0,budgetCeiling:0,affordableValue:0,requestedUnits:0,affordableUnits:0,unmetNeedUnits:0,serviceDemand:0,byGood:{}}};}

export function createNpcMarketState(){return {merchantCount:NPC_ACTOR_DEFAULTS.length,tradeVolume:0,lastTrades:[],businessRecords:[],payrollTotal:0,exchangePool:25000,openingExchangePool:25000,totalTransferred:0,actors:structuredClone(NPC_ACTOR_DEFAULTS).map(actor=>({...actor,transactions:0,totalBought:0,totalSold:0}))};}
export function createMageLaborState(){return {version:1,workers:12,serviceDemand:0,scarcityIndex:1,monthlyOpenings:2,wageMultiplier:1,wageByRank:{...MAGE_RANK_BASE_WAGES},lastSettlement:{month:0,openings:2,scarcityIndex:1,wageMultiplier:1}};}
export function createRegionalMarket(kingdomId,seed=1){
 if(!kingdomCatalog.some(k=>k.id===kingdomId))throw new Error("Unknown kingdom market.");
 let state=stableSeed(seed+"|"+kingdomId);
 const goods={};
 for(const good of goodsCatalog){
  state=nextRandom(state);
  const supply=35+(state%66);
  state=nextRandom(state);
  const demand=35+(state%66);
  goods[good.id]={supply,demand,price:calculateMarketPrice(good,supply,demand),lastPrice:good.basePrice,monthlyTrades:0};
 }
 return {kingdomId,month:0,seed:state,goods,npcMarket:createNpcMarketState(),mageLabor:createMageLaborState(),businessMarket:{version:1,supplierReceipts:0,retailDisbursements:0,operatingReceipts:0,unitsProduced:0,unitsSold:0,transactionsTotal:0,transactions:[]},housingMarket:{version:1,landlordPool:0,propertySalesPool:0,maintenancePool:0,rentCollected:0,upkeepPaid:0,localServiceActivity:0,occupiedUnits:0,transactions:[]},events:[],treasury:{balance:250000,stress:8,confidence:100,debasementCount:0},routes:{risk:0,active:true},shocks:[],activeShocks:[],householdDemand:createHouseholdDemandState()};
}
export function createLivingLedger(seed=1042){
 return {version:1,seed:stableSeed(seed),monthsSimulated:0,kingdoms:Object.fromEntries(kingdomCatalog.map(k=>[k.id,createRegionalMarket(k.id,seed)])),chronicle:[],migration:{version:1,lastMonth:0,totalMoved:0,records:[]}};
}
export function validateLivingLedger(ledger){
 if(!ledger||ledger.version!==1||!Number.isInteger(ledger.seed)||ledger.seed<1||!Number.isInteger(ledger.monthsSimulated)||ledger.monthsSimulated<0||!ledger.kingdoms)throw new Error("Invalid Living Ledger state.");
 if(ledger.migration)validatePopulationMigration(ledger.migration);
 for(const kingdom of kingdomCatalog){
  const market=ledger.kingdoms[kingdom.id];
  if(!market||market.kingdomId!==kingdom.id||!Number.isInteger(market.month)||market.month<0||!market.goods||!market.npcMarket||!Number.isInteger(market.npcMarket.merchantCount)||market.npcMarket.merchantCount<1||!Number.isFinite(market.npcMarket.tradeVolume)||market.npcMarket.tradeVolume<0||!Array.isArray(market.npcMarket.lastTrades)||!Number.isFinite(market.npcMarket.exchangePool??25000)||(market.npcMarket.exchangePool??25000)<0||!market.treasury||!Number.isFinite(market.treasury.balance)||market.treasury.balance<0||!Number.isFinite(market.treasury.stress)||market.treasury.stress<0||market.treasury.stress>100||!Number.isFinite(market.treasury.confidence)||market.treasury.confidence<0||market.treasury.confidence>100)throw new Error("Invalid kingdom ledger: "+kingdom.id);
  if(!Array.isArray(market.npcMarket.businessRecords??[])||(market.npcMarket.businessRecords??[]).length>100||!Number.isFinite(market.npcMarket.payrollTotal??0)||(market.npcMarket.payrollTotal??0)<0)throw new Error("Invalid NPC business history.");
  if(market.npcMarket.actors){if(!Array.isArray(market.npcMarket.actors))throw new Error("Invalid NPC market actors.");for(const actor of market.npcMarket.actors){if(typeof actor.id!=="string"||!Number.isFinite(actor.cash)||actor.cash<0||!Number.isFinite(actor.budget)||actor.budget<0||!Number.isInteger(actor.maxOrder)||actor.maxOrder<1||!Array.isArray(actor.preferences)||!actor.inventory||Object.values(actor.inventory).some(value=>!Number.isFinite(value)||value<0))throw new Error("Invalid NPC market actor.");if(actor.business&&(!goodsCatalog.some(good=>good.id===actor.business.inputGoodId)||!goodsCatalog.some(good=>good.id===actor.business.outputGoodId)||!Number.isInteger(actor.business.workers)||actor.business.workers<1||!Number.isInteger(actor.business.inputPerOutput)||actor.business.inputPerOutput<1||!Number.isFinite(actor.business.dailyWage)||actor.business.dailyWage<0||!Number.isFinite(actor.business.priceMultiplier)||actor.business.priceMultiplier<0.5||actor.business.priceMultiplier>2||!Number.isInteger(actor.business.lastProcessedMonth)||!Number.isFinite(actor.business.productionTotal)||actor.business.productionTotal<0||!Number.isFinite(actor.business.wagesPaid)||actor.business.wagesPaid<0))throw new Error("Invalid NPC business record.");}}
  if((market.npcMarket.businessRecords??[]).some(record=>!record||typeof record.id!=="string"||!["production","payroll"].includes(record.type)||typeof record.actorId!=="string"||!Number.isInteger(record.month)||record.month<0))throw new Error("Invalid NPC business history.");
  if(market.mageLabor&&(!Number.isFinite(market.mageLabor.workers)||market.mageLabor.workers<0||!Number.isFinite(market.mageLabor.monthlyOpenings)||market.mageLabor.monthlyOpenings<0||!market.mageLabor.wageByRank||Object.values(market.mageLabor.wageByRank).some(value=>!Number.isFinite(value)||value<0)))throw new Error("Invalid mage labor market.");
  if(market.events&&!Array.isArray(market.events))throw new Error("Invalid regional event history.");
  if(market.businessMarket){const book=market.businessMarket;if(book.version!==1||![book.supplierReceipts,book.retailDisbursements??0,book.operatingReceipts??0,book.unitsProduced,book.unitsSold].every(value=>Number.isFinite(value)&&value>=0)||!Number.isInteger(book.transactionsTotal)||book.transactionsTotal<0||!Array.isArray(book.transactions)||book.transactions.length>100||book.transactionsTotal<book.transactions.length||book.transactions.some(record=>!record||typeof record.id!=="string"||!["input-purchase","contract-purchase","production","retail-sale","operating-expense"].includes(record.type)||typeof record.businessId!=="string"||!Number.isInteger(record.quantity)||record.quantity<1||(record.value!==undefined&&(!Number.isFinite(record.value)||record.value<0))))throw new Error("Invalid business market history.");}
  if(market.housingMarket&&(market.housingMarket.version!==1||![market.housingMarket.landlordPool,market.housingMarket.propertySalesPool??0,market.housingMarket.maintenancePool??0,market.housingMarket.rentCollected,market.housingMarket.upkeepPaid,market.housingMarket.localServiceActivity,market.housingMarket.occupiedUnits].every(value=>Number.isFinite(value)&&value>=0)||!Array.isArray(market.housingMarket.transactions)||market.housingMarket.transactions.length>100||market.housingMarket.transactions.some(record=>!record||typeof record.id!=="string"||!["tenant-rent","upkeep","lease-income","garden-output","market-access"].includes(record.type)||!Number.isInteger(record.day)||record.day<0||!Number.isFinite(record.amount)||record.amount<0)))throw new Error("Invalid housing market ledger.");
  if(market.householdDemand){const h=market.householdDemand;if(h.version!==1||!Number.isInteger(h.lastSimulatedMonth)||h.lastSimulatedMonth<0||!Array.isArray(h.cohorts)||!h.lastSummary||!Number.isFinite(h.lastSummary.budgetCeiling)||h.lastSummary.budgetCeiling<0||!Number.isFinite(h.lastSummary.affordableValue)||h.lastSummary.affordableValue<0)throw new Error("Invalid household demand state.");for(const cohort of h.cohorts){if(typeof cohort.id!=="string"||!Number.isFinite(cohort.households)||cohort.households<0||!Number.isFinite(cohort.monthlyBudgetPerHousehold)||cohort.monthlyBudgetPerHousehold<0||!cohort.needs||Object.values(cohort.needs).some(value=>!Number.isFinite(value)||value<0))throw new Error("Invalid household demand cohort.");}}
  for(const good of goodsCatalog){const row=market.goods[good.id];if(!row||!Number.isFinite(row.supply)||row.supply<=0||!Number.isFinite(row.demand)||row.demand<0||!Number.isFinite(row.price)||row.price<1||!Number.isFinite(row.lastPrice)||row.lastPrice<1)throw new Error("Invalid regional good: "+good.id)}
 }
 return true;
}
export function addTreasuryStress(market,amount,reason="fiscal shock"){
 if(!Number.isFinite(amount)||amount<0)throw new Error("Stress increase must be non-negative.");
 const next=structuredClone(market);next.treasury.stress=clamp(next.treasury.stress+amount,0,100);
 next.shocks.push({type:"treasury-stress",amount,reason,month:next.month});next.shocks=next.shocks.slice(-24);
 return next;
}
export function debasementEligible(market){
 return market.treasury.stress>=DEBASEMENT_STRESS_THRESHOLD&&market.treasury.balance<=1000&&market.treasury.recoveryOptionsExhausted===true;
}
function appendRegionalEvent(market,type,payload,sourceId){
 const events=market.events||[];
 const id="event-"+market.kingdomId+"-"+market.month+"-"+type+"-"+(sourceId||String(events.length+1));
 if(events.some(event=>event.id===id))return market;
 market.events=[...events,{id,type,kingdomId:market.kingdomId,month:market.month,source:"living-ledger",sourceId:sourceId||null,payload:structuredClone(payload),createdAtMonth:market.month}].slice(-100);
 return market;
}
function nextShockId(market,type){
 let suffix=1,id;
 do{id="shock-"+market.kingdomId+"-"+market.month+"-"+type+"-"+suffix++;}while((market.shocks||[]).some(item=>item.id===id)||(market.activeShocks||[]).some(item=>item.id===id));
 return id;
}
export function applyKingdomShock(market,shock){
 let next=structuredClone(market);
 if(shock.type==="harvest-failure"){for(const id of ["grain","bread","vegetables"]){next.goods[id].supply=Math.max(1,next.goods[id].supply*0.65)}next.treasury.stress=clamp(next.treasury.stress+12,0,100)}
 else if(shock.type==="blockade"){next.routes.risk=clamp(Math.max(next.routes.risk+30,75),0,100);next.routes.active=false;for(const row of Object.values(next.goods))row.supply=Math.max(1,row.supply*0.8);next.treasury.stress=clamp(next.treasury.stress+15,0,100)}
 else if(shock.type==="dungeon-break"){for(const id of ["mana-crystal","iron-ore","iron-ingot"]){next.goods[id].supply*=3}next.routes.risk=clamp(next.routes.risk+20,0,100);next.routes.active=next.routes.risk<70;next.treasury.stress=clamp(next.treasury.stress+8,0,100)}
 else if(shock.type==="war"){next.routes.risk=clamp(next.routes.risk+25,0,100);next.routes.active=next.routes.risk<70;next.treasury.stress=clamp(next.treasury.stress+20,0,100);for(const id of ["iron-ore","iron-ingot","grain","timber"]){next.goods[id].demand=clamp(next.goods[id].demand*1.6,0,HOUSEHOLD_DEMAND_MAX)}}
 else throw new Error("Unknown kingdom shock.");
 const shockId=nextShockId(next,shock.type);
 next.shocks.push({id:shockId,type:shock.type,month:next.month,status:"active"});next.shocks=next.shocks.slice(-24);
 next.activeShocks.push({id:shockId,type:shock.type,startedMonth:next.month,monthsActive:0,status:"active"});next.activeShocks=next.activeShocks.slice(-12);
 appendRegionalEvent(next,"regional-shock",{shockType:shock.type,affectedSystems:["regional-market","household-demand","treasury","trade-routes","npc-market-actors"],routeRisk:next.routes.risk,treasuryStress:next.treasury.stress},shockId);
 next=simulateHouseholdDemand(next);
 return next;
}
export function simulateHouseholdDemand(market){
 const next=structuredClone(market);
 const state=next.householdDemand||createHouseholdDemandState();
 const byGood=Object.fromEntries(goodsCatalog.map(good=>[good.id,0]));
 let budgetCeiling=0,requestedValue=0,affordableValue=0,requestedUnits=0,affordableUnits=0,serviceDemand=0;
 for(const cohort of state.cohorts){
  const budget=cohort.households*cohort.monthlyBudgetPerHousehold;
  budgetCeiling+=budget;
  const requests=[];
  let cohortValue=0;
  for(const [goodId,perHousehold] of Object.entries(cohort.needs)){
   const good=goodsCatalog.find(item=>item.id===goodId),row=next.goods[goodId];
   if(!good||!row)continue;
   const quantity=cohort.households*perHousehold;
   const value=quantity*row.price;
   requests.push({goodId,quantity,value});
   cohortValue+=value;
   requestedUnits+=quantity;
  }
  const affordability=cohortValue>0?Math.min(1,budget/cohortValue):1;
  for(const request of requests){
   const affordable=request.quantity*affordability;
   byGood[request.goodId]+=affordable;
   affordableUnits+=affordable;
   requestedValue+=request.value;
   affordableValue+=request.value*affordability;
  }
  serviceDemand+=cohort.households*cohort.serviceNeedPerHousehold;
 }
 for(const good of goodsCatalog){
  const row=next.goods[good.id];
  row.demand=clamp(row.demand*0.7+byGood[good.id]*0.3,0,HOUSEHOLD_DEMAND_MAX);
 }
 next.householdDemand={...state,lastSimulatedMonth:next.month,lastSummary:{requestedValue,budgetCeiling,affordableValue:Math.min(affordableValue,budgetCeiling),requestedUnits,affordableUnits,unmetNeedUnits:Math.max(0,requestedUnits-affordableUnits),serviceDemand,byGood}};
 return next;
}

export function simulateNpcMarketMonth(market){
 const next=structuredClone(market);
 if(!next.npcMarket.actors)next.npcMarket=createNpcMarketState();
 next.npcMarket.businessRecords ||= [];
 next.npcMarket.payrollTotal ||= 0;
 for(const actor of next.npcMarket.actors){
  const blueprint=NPC_ACTOR_DEFAULTS.find(item=>item.id===actor.id);
  if(blueprint?.business&&!actor.business){
   actor.business=structuredClone(blueprint.business);
   actor.preferences=[...new Set([...(actor.preferences||[]),actor.business.inputGoodId,actor.business.outputGoodId])];
  }
 }
 const trades=[];
 for(const actor of next.npcMarket.actors){
  next.seed=nextRandom(next.seed);
  const goodId=actor.preferences[next.seed%actor.preferences.length];
  const row=next.goods[goodId],good=goodsCatalog.find(item=>item.id===goodId);
  if(!row||!good)continue;
  if(actor.role==="merchant-caravan"&&next.routes.active===false)continue;
  next.seed=nextRandom(next.seed);
  const wantsToBuy=(next.seed%2)===0;
  next.seed=nextRandom(next.seed);
  const requested=Math.min(actor.maxOrder,1+(next.seed%actor.maxOrder));
  if(wantsToBuy){
   const unitPrice=roundBronze(row.price*1.1);
   const quantity=Math.min(requested,Math.floor(Math.min(actor.cash,actor.budget)/unitPrice),Math.max(0,Math.floor(row.supply-1)));
   if(quantity<1)continue;
   const total=quantity*unitPrice;
   actor.cash-=total;next.npcMarket.exchangePool+=total;actor.inventory[goodId]=(actor.inventory[goodId]||0)+quantity;
   row.supply=Math.max(1,row.supply-quantity);row.demand=clamp(row.demand+quantity,0,HOUSEHOLD_DEMAND_MAX);
   actor.totalBought+=total;actor.transactions++;
   trades.push({id:"trade-"+next.kingdomId+"-"+next.month+"-"+actor.id+"-"+trades.length,actorId:actor.id,role:actor.role,goodId,side:"buy",quantity,unitPrice,total,cashAfter:actor.cash});
  }else{
   const stock=Math.floor(actor.inventory[goodId]||0);
   const unitPrice=Math.max(1,roundBronze(row.price*(actor.business?.priceMultiplier??0.9)));
   const quantity=Math.min(requested,stock,Math.floor(next.npcMarket.exchangePool/unitPrice));
   if(quantity<1)continue;
   const total=quantity*unitPrice;
   actor.cash+=total;next.npcMarket.exchangePool-=total;actor.inventory[goodId]-=quantity;
   row.supply+=quantity;row.demand=clamp(row.demand-quantity,0,HOUSEHOLD_DEMAND_MAX);
   actor.totalSold+=total;actor.transactions++;
   trades.push({id:"trade-"+next.kingdomId+"-"+next.month+"-"+actor.id+"-"+trades.length,actorId:actor.id,role:actor.role,goodId,side:"sell",quantity,unitPrice,total,cashAfter:actor.cash});
  }
 }
 // NPC-owned producers pay workers, transform purchased inputs, and retain output stock for later sales.
 const businessRecords=[...(next.npcMarket.businessRecords||[])];
 for(const actor of next.npcMarket.actors){
  const business=actor.business;
  if(!business||business.lastProcessedMonth>=next.month)continue;
  const available=Math.floor(actor.inventory[business.inputGoodId]||0);
  const inputPerOutput=business.inputPerOutput||1;
  const produced=Math.min(Math.floor(available/inputPerOutput),business.workers*10,business.maxMonthlyOutput||20);
  if(produced>0){
   const wages=business.workers*business.dailyWage*30;
   if(actor.cash>=wages){
    actor.cash-=wages;next.npcMarket.exchangePool+=wages;next.npcMarket.payrollTotal=(next.npcMarket.payrollTotal||0)+wages;
    next.npcMarket.totalTransferred+=wages;
    actor.inventory[business.inputGoodId]-=produced*inputPerOutput;
    actor.inventory[business.outputGoodId]=(actor.inventory[business.outputGoodId]||0)+produced;
    business.productionTotal+=produced;business.wagesPaid+=wages;
    businessRecords.push({id:"npc-business-"+next.kingdomId+"-"+next.month+"-"+actor.id+"-production",type:"production",actorId:actor.id,inputGoodId:business.inputGoodId,outputGoodId:business.outputGoodId,quantity:produced,wagesPaid:wages,month:next.month});
    businessRecords.push({id:"npc-business-"+next.kingdomId+"-"+next.month+"-"+actor.id+"-payroll",type:"payroll",actorId:actor.id,workers:business.workers,wagesPaid:wages,month:next.month});
   }
  }
  business.lastProcessedMonth=next.month;
 }
 next.npcMarket.businessRecords=businessRecords.slice(-100);
 next.npcMarket.lastTrades=trades;
 next.npcMarket.tradeVolume+=trades.reduce((sum,trade)=>sum+trade.quantity,0);
 next.npcMarket.totalTransferred+=trades.reduce((sum,trade)=>sum+trade.total,0);
 return next;
}
export function simulateMageLabor(market){
 const next=structuredClone(market);
 const manaGoods=["mana-crystal","mana-ink","ward-stone","enchanted-thread","spell-focus"];
 const demand=manaGoods.reduce((sum,id)=>sum+(next.goods[id]?.demand||0),0);
 const supply=manaGoods.reduce((sum,id)=>sum+(next.goods[id]?.supply||0),0);
 const scarcityIndex=clamp(demand/Math.max(1,supply),0.25,4);
 const wageMultiplier=clamp(1+(scarcityIndex-1)*0.2,0.75,2);
 const serviceDemand=next.householdDemand?.lastSummary?.serviceDemand||0;
 const monthlyOpenings=Math.round(clamp(1+scarcityIndex*2+serviceDemand*0.02,1,20));
 const wageByRank=Object.fromEntries(Object.entries(MAGE_RANK_BASE_WAGES).map(([rank,wage])=>[rank,Math.max(1,roundBronze(wage*wageMultiplier))]));
 next.mageLabor={version:1,workers:next.mageLabor?.workers??12,serviceDemand,scarcityIndex,wageMultiplier,monthlyOpenings,wageByRank,lastSettlement:{month:next.month,openings:monthlyOpenings,scarcityIndex,wageMultiplier}};
 return next;
}
export function simulateMarketMonth(market){
 const next=structuredClone(market);next.month++;
 // Household demand is an affordability signal only; it does not mint money or execute purchases.
 const withHouseholds=simulateHouseholdDemand(next);
 // Active regional shocks persist across monthly ticks and age deterministically.
 next.activeShocks=withHouseholds.activeShocks||[];
 next.householdDemand=withHouseholds.householdDemand;
 for(const good of goodsCatalog)next.goods[good.id].demand=withHouseholds.goods[good.id].demand;
 next.activeShocks=next.activeShocks.map(shock=>shock.status==="active"?{...shock,monthsActive:(shock.monthsActive??0)+1}:shock);
 const actorMarket=simulateNpcMarketMonth(next);
 next.npcMarket=actorMarket.npcMarket;
 next.goods=actorMarket.goods;
 next.seed=actorMarket.seed;

 for(const good of goodsCatalog){
  const row=next.goods[good.id],oldPrice=row.price;
  const target=calculateMarketPrice(good,row.supply,row.demand);
  const delta=clamp(target/Math.max(1,oldPrice),1-MONTHLY_PRICE_MOVE_CAP,1+MONTHLY_PRICE_MOVE_CAP);
  row.lastPrice=oldPrice;row.price=roundBronze(oldPrice*delta);
  // A small deterministic seasonal restock/demand drift, isolated by kingdom seed.
  next.seed=nextRandom(next.seed);
  const supplyShift=((next.seed%7)-3)*0.01;
  next.seed=nextRandom(next.seed);
  const demandShift=((next.seed%7)-3)*0.01;
  row.supply=Math.max(1,row.supply*(1+supplyShift));
  row.demand=clamp(row.demand*(1+demandShift),0,HOUSEHOLD_DEMAND_MAX);
  row.monthlyTrades=0;
 }
 next.treasury.stress=Math.max(0,next.treasury.stress-0.1);
 next.routes=ensureRoutesState(next.routes);
 next.routes.risk=Math.max(0,next.routes.risk-2);
 next.routes.active=next.routes.risk<70;
 for(const id of Object.keys(next.routes.corridors||{})){
  next.routes.corridors[id]=recoverCorridor(next.routes.corridors[id],next.month);
 }
 const laborMarket=simulateMageLabor(next);
 next.mageLabor=laborMarket.mageLabor;
 return next;
}
export function tradeGoods(market,goodId,quantity,side="buy"){
 const good=goodsCatalog.find(item=>item.id===goodId),row=market.goods[goodId];
 if(!good||!row||!Number.isInteger(quantity)||quantity<1||quantity>100||!["buy","sell"].includes(side))return {ok:false,market,message:"Trade order is invalid."};
 const next=structuredClone(market);
 const impact=Math.min(0.25,quantity/Math.max(1,row.supply)*0.5);
 const depthPrice=roundBronze(row.price*(side==="buy"?1+impact:1-impact));
 const spreadPrice=roundBronze(depthPrice*(side==="buy"?1.25:0.8));
 const total=spreadPrice*quantity;
 next.goods[goodId].monthlyTrades+=quantity;
 if(side==="buy")next.goods[goodId].supply=Math.max(1,next.goods[goodId].supply-quantity);
 else next.goods[goodId].supply+=quantity;
 next.goods[goodId].demand=clamp(side==="buy"?next.goods[goodId].demand+quantity:next.goods[goodId].demand-quantity,0,HOUSEHOLD_DEMAND_MAX);
 return {ok:true,market:next,unitPrice:spreadPrice,total,message:(side==="buy"?"Bought ":"Sold ")+quantity+" "+good.name+" at "+spreadPrice+" bronze each."};
}
export const TREASURY_CRITICAL_BALANCE = 1000;
export const TREASURY_RECOVERY_STRESS_COST = 8;
export const TREASURY_STABLE_YEAR_STRESS_RECOVERY = 4;

export function assessTreasuryCrisis(market){
 const treasury=market?.treasury;
 if(!treasury||!Number.isFinite(treasury.balance)||!Number.isFinite(treasury.stress))throw new Error("A valid kingdom treasury is required.");
 const exhausted=treasury.recoveryOptionsExhausted===true;
 return {
  stressBand:treasury.stress>=80?"critical":treasury.stress>=55?"strained":treasury.stress>=30?"watch":"stable",
  fundsCritical:treasury.balance<=TREASURY_CRITICAL_BALANCE,
  recoveryOptionsExhausted:exhausted,
  debasementEligible:debasementEligible(market),
  warnings:[...(treasury.stress>=55?["Treasury pressure is elevated."]:[]),...(treasury.balance<=TREASURY_CRITICAL_BALANCE?["Treasury reserves are critically low."]:[]),...(exhausted?["Ordinary recovery options are exhausted."]:[])]
 };
}

export function applyFiscalRecovery(market,{amount=0,method="emergency-revenue",optionsExhausted=false}={}){
 if(!Number.isFinite(amount)||amount<0||!["emergency-revenue","spending-cut","trade-reopening","relief-grant"].includes(method))throw new Error("Fiscal recovery input is invalid.");
 const next=structuredClone(market);
 next.treasury.balance+=amount;
 next.treasury.stress=Math.max(0,next.treasury.stress-TREASURY_RECOVERY_STRESS_COST);
 next.treasury.recoveryOptionsExhausted=optionsExhausted===true;
 next.shocks.push({type:"fiscal-recovery",method,amount,month:next.month});next.shocks=next.shocks.slice(-24);
 return next;
}

export function settleTreasury(market,{income=0,expenses=0,stableYear=false,recoveryOptionsExhausted}={}){
 if(!Number.isFinite(income)||income<0||!Number.isFinite(expenses)||expenses<0)throw new Error("Treasury settlement values must be non-negative.");
 const next=structuredClone(market);const prior=next.treasury.balance;
 next.treasury.balance=Math.max(0,prior+income-expenses);
 const deficit=Math.max(0,expenses-income),surplus=Math.max(0,income-expenses);
 if(deficit>0)next.treasury.stress=clamp(next.treasury.stress+Math.min(20,deficit/1000),0,100);
 else if(surplus>0)next.treasury.stress=Math.max(0,next.treasury.stress-Math.min(3,surplus/10000));
 if(stableYear===true)next.treasury.stress=Math.max(0,next.treasury.stress-TREASURY_STABLE_YEAR_STRESS_RECOVERY);
 if(typeof recoveryOptionsExhausted==="boolean")next.treasury.recoveryOptionsExhausted=recoveryOptionsExhausted;
 next.treasury.lastSettlement={income,expenses,net:income-expenses,balanceBefore:prior,balanceAfter:next.treasury.balance,stressAfter:next.treasury.stress};
 return next;
}


export function runEconomyCalibration({seed=20261220,months=36}={}){
 if(!Number.isInteger(months)||months<1||months>120)throw new Error("Calibration months must be between 1 and 120.");
 const ledger=createLivingLedger(seed);
 const initialMoney=Object.values(ledger.kingdoms).reduce((sum,market)=>sum+market.npcMarket.exchangePool+market.npcMarket.actors.reduce((total,actor)=>total+actor.cash,0),0);
 for(let month=0;month<months;month++)for(const kingdom of kingdomCatalog){const market=ledger.kingdoms[kingdom.id];ledger.kingdoms[kingdom.id]=simulateMarketMonth(market);}
 const markets=Object.values(ledger.kingdoms);
 const finalMoney=markets.reduce((sum,market)=>sum+market.npcMarket.exchangePool+market.npcMarket.actors.reduce((total,actor)=>total+actor.cash,0),0);
 const prices=markets.flatMap(market=>Object.values(market.goods).map(row=>row.price));
 const demands=markets.flatMap(market=>Object.values(market.goods).map(row=>row.demand));
 const supplies=markets.flatMap(market=>Object.values(market.goods).map(row=>row.supply));
 return {seed,months,kingdoms:markets.length,goodsPerKingdom:goodsCatalog.length,initialActorMoney:initialMoney,finalActorMoney:finalMoney,moneyConserved:initialMoney===finalMoney,minPrice:Math.min(...prices),maxPrice:Math.max(...prices),minDemand:Math.min(...demands),maxDemand:Math.max(...demands),minSupply:Math.min(...supplies),maxSupply:Math.max(...supplies),allPricesValid:prices.every(price=>Number.isFinite(price)&&price>=1),allPricesWithinCatalogBounds:markets.every(market=>goodsCatalog.every(good=>market.goods[good.id].price>=good.basePrice*PRICE_MIN_MULTIPLIER-1&&market.goods[good.id].price<=good.basePrice*PRICE_MAX_MULTIPLIER+1)),allMonthlyPriceMovesBounded:markets.every(market=>goodsCatalog.every(good=>market.goods[good.id].price<=market.goods[good.id].lastPrice*(1+MONTHLY_PRICE_MOVE_CAP)+1&&market.goods[good.id].price>=market.goods[good.id].lastPrice*(1-MONTHLY_PRICE_MOVE_CAP)-1)),allDemandBounded:demands.every(demand=>demand>=0&&demand<=HOUSEHOLD_DEMAND_MAX),allSupplyPositive:supplies.every(supply=>Number.isFinite(supply)&&supply>0),allHouseholdsAffordable:markets.every(market=>market.householdDemand.lastSummary.affordableValue<=market.householdDemand.lastSummary.budgetCeiling),allActorWalletsValid:markets.every(market=>market.npcMarket.actors.every(actor=>Number.isFinite(actor.cash)&&actor.cash>=0))};
}
export function resolveKingdomShock(market,shockId,{recovery="stabilize"}={}){
 if(!["stabilize","relief","reopen-routes"].includes(recovery))throw new Error("Unknown shock recovery method.");
 const next=structuredClone(market),shock=next.activeShocks.find(item=>item.id===shockId&&item.status==="active");
 if(!shock)return {ok:false,market,message:"That shock is not active or cannot be found."};
 shock.status="recovered";shock.resolvedMonth=next.month;shock.recovery=recovery;
 const history=next.shocks.find(item=>item.id===shockId);if(history)history.status="recovered";
 if(recovery==="relief"){next.treasury.stress=Math.max(0,next.treasury.stress-5);for(const id of ["grain","bread","vegetables","fish","meat"]){next.goods[id].supply=Math.max(1,next.goods[id].supply*1.1)}}
 if(recovery==="reopen-routes"){next.routes.risk=Math.max(0,next.routes.risk-15);next.routes.active=next.routes.risk<70;next.treasury.stress=Math.max(0,next.treasury.stress-3)}
 if(recovery==="stabilize"){next.routes.risk=Math.max(0,next.routes.risk-8);next.routes.active=next.routes.risk<70;next.treasury.stress=Math.max(0,next.treasury.stress-2)}
 next.shocks.push({type:"shock-recovery",id:shockId,recovery,month:next.month});next.shocks=next.shocks.slice(-24);
 appendRegionalEvent(next,"shock-recovery",{shockType:shock.type,recovery,affectedSystems:["regional-market","treasury","trade-routes","household-demand"]},shockId+"-recovery");
 return {ok:true,market:next,message:"Regional shock recovery recorded: "+recovery+"."};
}
