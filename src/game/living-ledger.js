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
  {id:"spell-focus",name:"Spell Focus",category:"mana-goods",basePrice:75}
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
 return {kingdomId,month:0,seed:state,goods,npcMarket:{merchantCount:6,tradeVolume:0,lastTrades:[]},treasury:{balance:250000,stress:8,confidence:100,debasementCount:0},routes:{risk:0,active:true},shocks:[],activeShocks:[]};
}
export function createLivingLedger(seed=1042){
 return {version:1,seed:stableSeed(seed),monthsSimulated:0,kingdoms:Object.fromEntries(kingdomCatalog.map(k=>[k.id,createRegionalMarket(k.id,seed)])),chronicle:[]};
}
export function validateLivingLedger(ledger){
 if(!ledger||ledger.version!==1||!Number.isInteger(ledger.seed)||ledger.seed<1||!Number.isInteger(ledger.monthsSimulated)||ledger.monthsSimulated<0||!ledger.kingdoms)throw new Error("Invalid Living Ledger state.");
 for(const kingdom of kingdomCatalog){
  const market=ledger.kingdoms[kingdom.id];
  if(!market||market.kingdomId!==kingdom.id||!Number.isInteger(market.month)||market.month<0||!market.goods||!market.npcMarket||!Number.isInteger(market.npcMarket.merchantCount)||market.npcMarket.merchantCount<1||!Number.isFinite(market.npcMarket.tradeVolume)||market.npcMarket.tradeVolume<0||!Array.isArray(market.npcMarket.lastTrades)||!market.treasury||!Number.isFinite(market.treasury.balance)||market.treasury.balance<0||!Number.isFinite(market.treasury.stress)||market.treasury.stress<0||market.treasury.stress>100||!Number.isFinite(market.treasury.confidence)||market.treasury.confidence<0||market.treasury.confidence>100)throw new Error("Invalid kingdom ledger: "+kingdom.id);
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
export function applyKingdomShock(market,shock){
 const next=structuredClone(market);
 if(shock.type==="harvest-failure"){for(const id of ["grain","bread","vegetables"]){next.goods[id].supply=Math.max(1,next.goods[id].supply*0.65)}next.treasury.stress=clamp(next.treasury.stress+12,0,100)}
 else if(shock.type==="blockade"){next.routes.active=false;next.routes.risk=clamp(next.routes.risk+30,0,100);for(const row of Object.values(next.goods))row.supply=Math.max(1,row.supply*0.8);next.treasury.stress=clamp(next.treasury.stress+15,0,100)}
 else if(shock.type==="dungeon-break"){for(const id of ["mana-crystal","iron-ore","iron-ingot"]){next.goods[id].supply*=3}next.routes.risk=clamp(next.routes.risk+20,0,100);next.treasury.stress=clamp(next.treasury.stress+8,0,100)}
 else if(shock.type==="war"){next.routes.risk=clamp(next.routes.risk+25,0,100);next.treasury.stress=clamp(next.treasury.stress+20,0,100);for(const id of ["iron-ore","iron-ingot","grain","timber"]){next.goods[id].demand*=1.6}}
 else throw new Error("Unknown kingdom shock.");
 const shockId="shock-"+next.month+"-"+(next.shocks.length+1);next.shocks.push({id:shockId,type:shock.type,month:next.month,status:"active"});next.shocks=next.shocks.slice(-24);next.activeShocks.push({id:shockId,type:shock.type,startedMonth:next.month,monthsActive:0,status:"active"});next.activeShocks=next.activeShocks.slice(-12);return next;
}
export function simulateMarketMonth(market){
 const next=structuredClone(market);next.month++;
 // Active regional shocks persist across monthly ticks and age deterministically.
 next.activeShocks=next.activeShocks.map(shock=>shock.status==="active"?{...shock,monthsActive:(shock.monthsActive??0)+1}:shock);
 const npcTrades=[];
 for(let order=0;order<12;order++){
  next.seed=nextRandom(next.seed);const good=goodsCatalog[next.seed%goodsCatalog.length];
  next.seed=nextRandom(next.seed);const side=(next.seed%2)===0?"buy":"sell";
  next.seed=nextRandom(next.seed);const quantity=1+(next.seed%4);
  const row=next.goods[good.id];
  if(side==="buy"){row.supply=Math.max(1,row.supply-quantity);row.demand+=quantity}else{row.supply+=quantity;row.demand=Math.max(0,row.demand-quantity)}
  row.monthlyTrades+=quantity;next.npcMarket.tradeVolume+=quantity;
  npcTrades.push({actor:["farmers","craft guild","merchant caravan","mana broker","household buyers","toolmakers"][order%6],goodId:good.id,side,quantity});
 }
 next.npcMarket.lastTrades=npcTrades;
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
  row.demand=Math.max(0,row.demand*(1+demandShift));
  row.monthlyTrades=0;
 }
 next.treasury.stress=Math.max(0,next.treasury.stress-0.1);
 next.routes.risk=Math.max(0,next.routes.risk-2);
 if(next.routes.risk<70)next.routes.active=true;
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
 next.goods[goodId].demand=side==="buy"?Math.max(0,next.goods[goodId].demand+quantity):Math.max(0,next.goods[goodId].demand-quantity);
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


export function resolveKingdomShock(market,shockId,{recovery="stabilize"}={}){
 if(!["stabilize","relief","reopen-routes"].includes(recovery))throw new Error("Unknown shock recovery method.");
 const next=structuredClone(market),shock=next.activeShocks.find(item=>item.id===shockId&&item.status==="active");
 if(!shock)return {ok:false,market,message:"That shock is not active or cannot be found."};
 shock.status="recovered";shock.resolvedMonth=next.month;shock.recovery=recovery;
 const history=next.shocks.find(item=>item.id===shockId);if(history)history.status="recovered";
 if(recovery==="relief"){next.treasury.stress=Math.max(0,next.treasury.stress-5);for(const id of ["grain","bread","vegetables","fish","meat"]){next.goods[id].supply=Math.max(1,next.goods[id].supply*1.1)}}
 if(recovery==="reopen-routes"){next.routes.risk=Math.max(0,next.routes.risk-15);next.routes.active=next.routes.risk<70;next.treasury.stress=Math.max(0,next.treasury.stress-3)}
 if(recovery==="stabilize"){next.routes.risk=Math.max(0,next.routes.risk-8);next.treasury.stress=Math.max(0,next.treasury.stress-2)}
 next.shocks.push({type:"shock-recovery",id:shockId,recovery,month:next.month});next.shocks=next.shocks.slice(-24);
 return {ok:true,market:next,message:"Regional shock recovery recorded: "+recovery+"."};
}
