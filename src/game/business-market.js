// Connects the starter player business to the regional Living Ledger.
// The initial merchant stall converts grain into bread; later business types can
// register their own recipes without changing the market settlement contract.
import { tradeGoods, goodsCatalog } from "./living-ledger.js";
import { validateBusiness } from "./economy.js";

const HISTORY_LIMIT = 100;
const clamp = (value,min,max)=>Math.max(min,Math.min(max,value));

function marketBook(market){
 const next=structuredClone(market);
 next.businessMarket ||= {version:1,supplierReceipts:0,unitsProduced:0,unitsSold:0,transactionsTotal:0,transactions:[]};
 return next;
}

function recordTransaction(market,record){
 const book=market.businessMarket;
 book.transactionsTotal=(book.transactionsTotal||0)+1;
 book.transactions=[...book.transactions,{...record,id:"business-market-"+market.kingdomId+"-"+book.transactionsTotal}].slice(-HISTORY_LIMIT);
}

export function purchaseBusinessInputs(business,market,quantity=5){
 if(!business||!market||!Number.isInteger(quantity)||quantity<1||quantity>100){
  return {ok:false,business,market,message:"Choose a valid input order between 1 and 100 units."};
 }
 const inputGoodId=business.inputGoodId||"grain";
 if(!goodsCatalog.some(good=>good.id===inputGoodId)||!business.inventory){
  return {ok:false,business,market,message:"This business has no valid production recipe."};
 }
 const trade=tradeGoods(market,inputGoodId,quantity,"buy");
 if(!trade.ok)return {ok:false,business,market,message:trade.message};
 if(business.cash<trade.total)return {ok:false,business,market,message:"The business needs "+trade.total+" bronze to buy those inputs."};
 const nextBusiness=structuredClone(business);
 nextBusiness.cash-=trade.total;
 nextBusiness.inventory.inputs ||= {};
 nextBusiness.inventory.inputs[inputGoodId]=(nextBusiness.inventory.inputs[inputGoodId]||0)+quantity;
 nextBusiness.marketPurchasesTotal=(nextBusiness.marketPurchasesTotal||0)+trade.total;
 const nextMarket=marketBook(trade.market);
 nextMarket.businessMarket.supplierReceipts+=trade.total;
 recordTransaction(nextMarket,{id:"business-buy",type:"input-purchase",businessId:business.id,goodId:inputGoodId,quantity,value:trade.total});
 validateBusiness(nextBusiness);
 return {ok:true,business:nextBusiness,market:nextMarket,total:trade.total,message:"Bought "+quantity+" "+goodsCatalog.find(good=>good.id===inputGoodId).name+" for "+trade.total+" bronze."};
}

export function produceBusinessGoods(business,market){
 if(!business||!market)return {business,market,produced:0};
 const nextBusiness=structuredClone(business),nextMarket=marketBook(market);
 const inputGoodId=nextBusiness.inputGoodId||"grain",productGoodId=nextBusiness.productGoodId||"bread";
 if(!goodsCatalog.some(good=>good.id===inputGoodId)||!goodsCatalog.some(good=>good.id===productGoodId))return {business,market,produced:0};
 nextBusiness.inventory.inputs ||= {};
 const available=nextBusiness.inventory.inputs[inputGoodId]||0;
 const capacity=Math.min(20,2+nextBusiness.employees.length*2);
 const inputPerOutput=nextBusiness.inputPerOutput||1;
 const productionCapacity=(nextBusiness.baseProduction??2)+nextBusiness.employees.length*(nextBusiness.productionPerWorker??2);
 const produced=Math.min(Math.floor(available/inputPerOutput),productionCapacity,capacity,Math.max(0,1000-nextBusiness.inventory.goods));
 if(produced<1)return {business:nextBusiness,market:nextMarket,produced:0};
 nextBusiness.inventory.inputs[inputGoodId]-=produced*inputPerOutput;
 nextBusiness.inventory.goods+=produced;
 nextBusiness.productionTotal=(nextBusiness.productionTotal||0)+produced;
 nextBusiness.unitCost=Math.max(1,Math.round((nextBusiness.unitCost||2)*0.5+(nextMarket.goods[inputGoodId].price||1)*inputPerOutput*0.5));
 nextMarket.goods[productGoodId].supply+=produced;
 nextMarket.businessMarket.unitsProduced+=produced;
 recordTransaction(nextMarket,{id:"business-production",type:"production",businessId:business.id,inputGoodId,productGoodId,quantity:produced});
 validateBusiness(nextBusiness);
 return {business:nextBusiness,market:nextMarket,produced};
}

export function settleBusinessSales(market,business,sold){
 if(!market||!business||!Number.isInteger(sold)||sold<0)return market;
 const productGoodId=business.productGoodId||"bread";
 if(!market.goods?.[productGoodId])return market;
 const next=marketBook(market);
 const row=next.goods[productGoodId];
 row.supply=Math.max(1,row.supply-sold);
 row.demand=Math.max(0,row.demand-sold);
 row.monthlyTrades+=sold;
 next.businessMarket.unitsSold+=sold;
 if(sold>0)recordTransaction(next,{id:"business-sale",type:"retail-sale",businessId:business.id,goodId:productGoodId,quantity:sold,value:sold*business.price});
 return next;
}

export function businessMarketDemandFactor(market,productGoodId="bread"){
 const row=market?.goods?.[productGoodId];
 if(!row)return 1;
 return clamp(row.demand/Math.max(1,row.supply),0.5,1.5);
}

export function validateBusinessMarketState(state){
 if(!state||state.version!==1||![state.supplierReceipts,state.unitsProduced,state.unitsSold].every(value=>Number.isFinite(value)&&value>=0)||!Array.isArray(state.transactions)||state.transactions.length>HISTORY_LIMIT)throw new Error("Invalid business market history.");
 for(const record of state.transactions){
  if(!record||typeof record.id!=="string"||!["input-purchase","production","retail-sale"].includes(record.type)||typeof record.businessId!=="string"||!Number.isInteger(record.quantity)||record.quantity<1)throw new Error("Invalid business market transaction.");
 }
 return true;
}
