// Deterministic local business simulation. This is a gameplay model, not a secure server ledger.
export const BUSINESS_STARTUP_COST = 35;
export const createBusiness = (ownerName="Traveling Goods") => ({
 id:"traveling-goods",name:ownerName,kind:"merchant-stall",loreStatus:"compatible-expansion",
 daysOpen:0,cash:20,inventory:{goods:7},price:4,unitCost:2,baseDemand:3,
 fixedCosts:1,dailyWages:0,employees:[],debt:0,revenueTotal:0,costTotal:0,
 profitTotal:0,unitsSold:0,lastDay:{revenue:0,costs:0,profit:0,unitsSold:0}
});
export function validateBusiness(b){
 if(!b||typeof b.name!=="string"||!b.name.trim()||!Number.isFinite(b.cash)||!Number.isFinite(b.debt)||b.debt<0||
 !Number.isInteger(b.daysOpen)||b.daysOpen<0||!Number.isInteger(b.price)||b.price<1||b.price>1000||
 !Number.isInteger(b.inventory?.goods)||b.inventory.goods<0||!Number.isInteger(b.employees?.length)||
 !Number.isFinite(b.unitCost)||b.unitCost<1||!Number.isFinite(b.fixedCosts)||b.fixedCosts<0||
 !Number.isFinite(b.dailyWages)||b.dailyWages<0||![b.revenueTotal,b.costTotal,b.profitTotal,b.unitsSold].every(Number.isFinite))
 throw new Error("Invalid business ledger");
 return true;
}
export function operateBusinessDay(b,reputation=0){
 const next=structuredClone(b);
 const demand=Math.max(0,Math.floor((next.baseDemand*next.price+Math.max(0,reputation))/next.price));
 const sold=Math.min(next.inventory.goods,demand);
 const revenue=sold*next.price,cogs=sold*next.unitCost;
 const operating=next.fixedCosts+next.dailyWages;
 const costs=cogs+operating;
 next.inventory.goods-=sold;
 const net=revenue-costs;
 if(next.cash+net<0){next.debt+=Math.abs(next.cash+net);next.cash=0}else next.cash+=net;
 next.daysOpen++;
 next.revenueTotal+=revenue;next.costTotal+=costs;next.profitTotal+=net;next.unitsSold+=sold;
 next.lastDay={revenue,costs,profit:net,unitsSold:sold,demand};
 validateBusiness(next);
 return next;
}
export function restockBusiness(b,quantity=5){
 if(!Number.isInteger(quantity)||quantity<1||quantity>100)return {ok:false,business:b,message:"Choose a stock order between 1 and 100 units."};
 const cost=quantity*b.unitCost;
 if(b.cash<cost)return {ok:false,business:b,message:`The business needs ${cost} coins in available cash to restock.`};
 const next=structuredClone(b);next.cash-=cost;next.inventory.goods+=quantity;next.costTotal+=cost;
 validateBusiness(next);return {ok:true,business:next,message:`Restocked ${quantity} units for ${cost} coins.`};
}
export function investBusiness(b,amount){
 if(!Number.isInteger(amount)||amount<1||amount>100000000)return {ok:false,business:b,message:"Investment amount is invalid."};
 const next=structuredClone(b);next.cash+=amount;validateBusiness(next);
 return {ok:true,business:next,message:`Invested ${amount} coins into the business.`};
}
export function changeBusinessPrice(b,price){
 if(!Number.isInteger(price)||price<1||price>1000)return {ok:false,business:b,message:"Set a price between 1 and 1,000 coins."};
 const next=structuredClone(b);next.price=price;validateBusiness(next);
 return {ok:true,business:next,message:`The selling price is now ${price} coins per unit.`};
}
export function hireBusinessWorker(b){
 if(b.employees.length>=3)return {ok:false,business:b,message:"This small venture can support at most three workers."};
 const next=structuredClone(b);const id="worker-"+(next.employees.length+1);
 next.employees.push({id,role:"Shop assistant",dailyWage:2});next.dailyWages+=2;
 validateBusiness(next);return {ok:true,business:next,message:"Hired a shop assistant at 2 coins per day."};
}
export function dismissBusinessWorker(b){
 if(!b.employees.length)return {ok:false,business:b,message:"There are no employees to dismiss."};
 const next=structuredClone(b),worker=next.employees.pop();next.dailyWages-=worker.dailyWage;
 validateBusiness(next);return {ok:true,business:next,message:"Dismissed a shop assistant. Daily wages decreased."};
}
