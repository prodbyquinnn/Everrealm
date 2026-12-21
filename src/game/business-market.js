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

export function purchaseBusinessInputs(business,market,quantity=5,contractId=null){
 if(!business||!market||!Number.isInteger(quantity)||quantity<1||quantity>100){
  return {ok:false,business,market,message:"Choose a valid input order between 1 and 100 units."};
 }
 const inputGoodId=business.inputGoodId||"grain";
 if(!goodsCatalog.some(good=>good.id===inputGoodId)||!business.inventory){
  return {ok:false,business,market,message:"This business has no valid production recipe."};
 }
 const contract=contractId?(business.supplierContracts||[]).find(item=>item.id===contractId&&item.goodId===inputGoodId&&item.expiresMonth>=market.month&&item.quantityRemaining>=quantity):null;
 if(contractId&&!contract)return {ok:false,business,market,message:"That supplier contract is expired, depleted, or does not cover this input."};
 const trade=tradeGoods(market,inputGoodId,quantity,"buy");
 if(!trade.ok)return {ok:false,business,market,message:trade.message};
 const unitPrice=contract?Math.max(1,Math.round(trade.unitPrice*(1-contract.discountPercent))):trade.unitPrice;
 const total=unitPrice*quantity;
 if(business.cash<total)return {ok:false,business,market,message:"The business needs "+total+" bronze to buy those inputs."};
 const nextBusiness=structuredClone(business);
 nextBusiness.cash-=total;
 nextBusiness.supplierContracts ||= [];
 if(contract){const active=nextBusiness.supplierContracts.find(item=>item.id===contract.id);active.quantityRemaining-=quantity;}
 nextBusiness.inventory.inputs ||= {};
 nextBusiness.inventory.inputs[inputGoodId]=(nextBusiness.inventory.inputs[inputGoodId]||0)+quantity;
 nextBusiness.marketPurchasesTotal=(nextBusiness.marketPurchasesTotal||0)+total;
 const nextMarket=marketBook(trade.market);
 nextMarket.businessMarket.supplierReceipts+=total;
 recordTransaction(nextMarket,{type:"input-purchase",businessId:business.id,goodId:inputGoodId,quantity,value:total,contractId:contract?.id||null});
 validateBusiness(nextBusiness);
 return {ok:true,business:nextBusiness,market:nextMarket,total,message:"Bought "+quantity+" "+goodsCatalog.find(good=>good.id===inputGoodId).name+" for "+total+" bronze."};
}

export function signSupplierContract(business,market,{quantity=30,discountPercent=0.1,fee=5}={}){
 if(!business||!market||!Number.isInteger(quantity)||quantity<5||quantity>200||!Number.isFinite(discountPercent)||discountPercent<0.01||discountPercent>0.2||!Number.isInteger(fee)||fee<1||fee>100)return {ok:false,business,message:"Supplier contract terms are invalid."};
 if(business.cash<fee)return {ok:false,business,message:"The business needs "+fee+" bronze for the supplier retainer."};
 const contracts=(business.supplierContracts||[]).filter(item=>item.expiresMonth>=market.month&&item.quantityRemaining>0);
 if(contracts.length>=5)return {ok:false,business,message:"Your business already has five active supplier contracts."};
 const next=structuredClone(business);
 next.cash-=fee;
 next.supplierContracts ||= [];
 const id="supplier-"+business.id+"-"+(next.supplierContracts.length+1)+"-"+market.month;
 next.supplierContracts.push({id,goodId:business.inputGoodId||"grain",quantityRemaining:quantity,discountPercent,fee,createdMonth:market.month,expiresMonth:market.month+3});
 validateBusiness(next);
 return {ok:true,business:next,contract:next.supplierContracts.at(-1),message:"Signed a supplier agreement for "+quantity+" units at "+Math.round(discountPercent*100)+"% off market execution price."};
}

export function produceBusinessGoods(business,market){
 if(!business||!market)return {business,market,produced:0};
 const nextBusiness=structuredClone(business),nextMarket=marketBook(market);
 const inputGoodId=nextBusiness.inputGoodId||"grain",productGoodId=nextBusiness.productGoodId||"bread";
 if(!goodsCatalog.some(good=>good.id===inputGoodId)||!goodsCatalog.some(good=>good.id===productGoodId))return {business,market,produced:0};
 nextBusiness.inventory.inputs ||= {};
 const available=nextBusiness.inventory.inputs[inputGoodId]||0;
 const capacity=Math.min(30,2+nextBusiness.employees.reduce((sum,worker)=>sum+(worker.productionBonus||1),0));
 const produced=Math.min(available,capacity,Math.max(0,1000-nextBusiness.inventory.goods));
 if(produced<1)return {business:nextBusiness,market:nextMarket,produced:0};
 nextBusiness.inventory.inputs[inputGoodId]-=produced;
 nextBusiness.inventory.goods+=produced;
 nextBusiness.productionTotal=(nextBusiness.productionTotal||0)+produced;
 nextBusiness.unitCost=Math.max(1,Math.round((nextBusiness.unitCost||2)*0.5+(nextMarket.goods[inputGoodId].price||1)*0.5));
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
