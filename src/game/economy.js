// Deterministic local business simulation. This is a gameplay model, not a secure server ledger.
export const BUSINESS_STARTUP_COST = 35;
export const BUSINESS_LIMIT = 3;
export const BUSINESS_CATALOG = [
 {id:"merchant-stall",name:"Traveling Goods Stall",kind:"merchant-stall",startupCost:35,openingCash:20,inputGoodId:"grain",productGoodId:"bread",inputPerOutput:1,initialStock:7,price:4,unitCost:2,baseDemand:4,fixedCosts:1,workerRole:"Shop assistant",workerWage:2,maxWorkers:3,baseProduction:2,productionPerWorker:2},
 {id:"smithy",name:"Smithy",kind:"workshop",startupCost:120,openingCash:55,inputGoodId:"iron-ore",productGoodId:"iron-ingot",inputPerOutput:2,initialStock:0,price:22,unitCost:8,baseDemand:2,fixedCosts:4,workerRole:"Smith",workerWage:4,maxWorkers:4,baseProduction:1,productionPerWorker:2},
 {id:"carpenter",name:"Carpenter's Workshop",kind:"workshop",startupCost:90,openingCash:45,inputGoodId:"timber",productGoodId:"basic-tools",inputPerOutput:1,initialStock:0,price:20,unitCost:7,baseDemand:3,fixedCosts:3,workerRole:"Carpenter",workerWage:3,maxWorkers:3,baseProduction:2,productionPerWorker:2},
 {id:"weaver",name:"Weaver's House",kind:"atelier",startupCost:100,openingCash:45,inputGoodId:"cloth",productGoodId:"fine-cloth",inputPerOutput:2,initialStock:0,price:32,unitCost:10,baseDemand:2,fixedCosts:3,workerRole:"Weaver",workerWage:3,maxWorkers:3,baseProduction:1,productionPerWorker:2}
];
export const getBusinessType = id => BUSINESS_CATALOG.find(item=>item.id===id)||null;
export const BRONZE_PER_SILVER = 5;
export const SILVER_PER_GOLD = 100;
export const BRONZE_PER_GOLD = BRONZE_PER_SILVER * SILVER_PER_GOLD;

export function formatCurrency(amount) {
 const numeric=Number(amount);
 if(!Number.isFinite(numeric))return "0 bronze";
 const negative=numeric<0,value=Math.floor(Math.abs(numeric));
 const gold=Math.floor(value/BRONZE_PER_GOLD);
 const silver=Math.floor((value%BRONZE_PER_GOLD)/BRONZE_PER_SILVER);
 const bronze=value%BRONZE_PER_SILVER;
 const parts=[];
 if(gold)parts.push(gold+" gold");
 if(silver)parts.push(silver+" silver");
 if(bronze||parts.length===0)parts.push(bronze+" bronze");
 return (negative?"-":"")+parts.join(" ");
}

export const createBusiness = (ownerName="Traveling Goods",businessType="merchant-stall",businessId=null) => {
 const type=getBusinessType(businessType)||BUSINESS_CATALOG[0];
 return {
  id:businessId||(type.id==="merchant-stall"?"traveling-goods":type.id+"-1"),name:ownerName||type.name,kind:type.kind,businessType:type.id,loreStatus:"compatible-expansion",
  daysOpen:0,cash:type.openingCash,inventory:{goods:type.initialStock,inputs:{[type.inputGoodId]:0}},price:type.price,referencePrice:type.price,unitCost:type.unitCost,baseDemand:type.baseDemand,inputGoodId:type.inputGoodId,productGoodId:type.productGoodId,inputPerOutput:type.inputPerOutput,productionTotal:0,marketPurchasesTotal:0,
  fixedCosts:type.fixedCosts,dailyWages:0,workerRole:type.workerRole,workerWage:type.workerWage,maxWorkers:type.maxWorkers,baseProduction:type.baseProduction,productionPerWorker:type.productionPerWorker,employees:[],debt:0,revenueTotal:0,costTotal:0,
  inventoryPurchasesTotal:0,ownerDrawTotal:0,debtRepaidTotal:0,supplierContracts:[],
  profitTotal:0,unitsSold:0,lastDay:{revenue:0,costs:0,profit:0,unitsSold:0,demand:0,cogs:0,operatingCosts:0,cashFlow:0}
 };
};

function validSupplierContract(contract,business){
 if(!contract||typeof contract.id!=="string"||!contract.id||typeof contract.supplierId!=="string"||!contract.supplierId||typeof contract.supplierName!=="string"||!contract.supplierName||
  typeof contract.goodId!=="string"||contract.goodId!==business.inputGoodId||
  !Number.isInteger(contract.quantity)||contract.quantity<1||contract.quantity>100||
  !Number.isFinite(contract.unitPriceCap)||contract.unitPriceCap<1||
  !Number.isInteger(contract.frequencyMonths)||contract.frequencyMonths<1||contract.frequencyMonths>12||
  !Number.isInteger(contract.nextDeliveryMonth)||contract.nextDeliveryMonth<0||
  !(contract.lastDeliveryMonth===null||(Number.isInteger(contract.lastDeliveryMonth)&&contract.lastDeliveryMonth>=0))||
  !Number.isInteger(contract.deliveries)||contract.deliveries<0||
  !Number.isFinite(contract.totalSpent)||contract.totalSpent<0||
  !Number.isInteger(contract.missedDeliveries)||contract.missedDeliveries<0||
  typeof contract.active!=="boolean")return false;
 return true;
}

export function validateBusiness(b){
 if(!b||typeof b.name!=="string"||!b.name.trim()||!Number.isFinite(b.cash)||b.cash<0||!Number.isFinite(b.debt)||b.debt<0||
 !Number.isInteger(b.daysOpen)||b.daysOpen<0||!Number.isInteger(b.price)||b.price<1||b.price>1000||
 !Number.isInteger(b.inventory?.goods)||b.inventory.goods<0||(b.inventory.inputs&&Object.values(b.inventory.inputs).some(value=>!Number.isInteger(value)||value<0))||(b.inputGoodId!==undefined&&typeof b.inputGoodId!=="string")||(b.productGoodId!==undefined&&typeof b.productGoodId!=="string")||(b.productionTotal!==undefined&&(!Number.isFinite(b.productionTotal)||b.productionTotal<0))||(b.marketPurchasesTotal!==undefined&&(!Number.isFinite(b.marketPurchasesTotal)||b.marketPurchasesTotal<0))||!Array.isArray(b.employees)||(b.supplierContracts!==undefined&&(!Array.isArray(b.supplierContracts)||b.supplierContracts.some(contract=>!validSupplierContract(contract,b))||new Set(b.supplierContracts.map(contract=>contract.id)).size!==b.supplierContracts.length))||(b.maxWorkers!==undefined&&(!Number.isInteger(b.maxWorkers)||b.maxWorkers<1||b.maxWorkers>20))||(b.workerWage!==undefined&&(!Number.isFinite(b.workerWage)||b.workerWage<0))||(b.inputPerOutput!==undefined&&(!Number.isInteger(b.inputPerOutput)||b.inputPerOutput<1))||
 !Number.isFinite(b.unitCost)||b.unitCost<1||!Number.isFinite(b.referencePrice)||b.referencePrice<1||
 !Number.isFinite(b.baseDemand)||b.baseDemand<0||!Number.isFinite(b.fixedCosts)||b.fixedCosts<0||
 !Number.isFinite(b.dailyWages)||b.dailyWages<0||
 ![b.revenueTotal,b.costTotal,b.inventoryPurchasesTotal,b.ownerDrawTotal,b.debtRepaidTotal,b.unitsSold].every(value=>Number.isFinite(value)&&value>=0)||!Number.isFinite(b.profitTotal)||
 !b.lastDay||![b.lastDay.revenue,b.lastDay.costs,b.lastDay.profit,b.lastDay.unitsSold,b.lastDay.demand,b.lastDay.cogs,b.lastDay.operatingCosts,b.lastDay.cashFlow].every(Number.isFinite)||(b.lastDay.operatingPaid!==undefined&&(!Number.isFinite(b.lastDay.operatingPaid)||b.lastDay.operatingPaid<0))||(b.lastDay.operatingArrears!==undefined&&(!Number.isFinite(b.lastDay.operatingArrears)||b.lastDay.operatingArrears<0)))
  throw new Error("Invalid business ledger");
 return true;
}

export function operateBusinessDay(b,reputation=0,marketDemandFactor=1,maxAffordableSales=Infinity){
 const next=structuredClone(b);
 const priceRatio=next.price/next.referencePrice;
 const priceFactor=Math.max(0.1,Math.min(1.5,1.5-0.5*priceRatio));
 const reputationFactor=1+Math.min(0.5,Math.max(0,reputation)/100);
 const demand=Math.max(0,Math.floor(next.baseDemand*priceFactor*reputationFactor*Math.max(0.5,Math.min(1.5,marketDemandFactor))));
 const salesLimit=Number.isFinite(maxAffordableSales)?Math.max(0,Math.floor(maxAffordableSales)):Infinity;
 const sold=Math.min(next.inventory.goods,demand,salesLimit);
 const revenue=sold*next.price,cogs=sold*next.unitCost;
 const operating=next.fixedCosts+next.dailyWages;
 const costs=cogs+operating;
 const availableForOperating=next.cash+revenue;
 const operatingPaid=Math.min(operating,availableForOperating);
 const operatingArrears=operating-operatingPaid;
 const cashFlow=revenue-operating;
 next.inventory.goods-=sold;
 const net=revenue-costs;
 next.cash=Math.max(0,availableForOperating-operating);
 if(operatingArrears>0)next.debt+=operatingArrears;
 next.daysOpen++;
 next.revenueTotal+=revenue;next.costTotal+=costs;next.profitTotal+=net;next.unitsSold+=sold;
 next.lastDay={revenue,costs,profit:net,unitsSold:sold,demand,cogs,operatingCosts:operating,operatingPaid,operatingArrears,cashFlow};
 validateBusiness(next);
 return next;
}

export function restockBusiness(b,quantity=5){
 if(!Number.isInteger(quantity)||quantity<1||quantity>100)return {ok:false,business:b,message:"Choose a stock order between 1 and 100 units."};
 const cost=quantity*b.unitCost;
 if(b.cash<cost)return {ok:false,business:b,message:"The business needs "+formatCurrency(cost)+" in available cash to restock."};
 const next=structuredClone(b);next.cash-=cost;next.inventory.goods+=quantity;next.inventoryPurchasesTotal+=cost;
 validateBusiness(next);return {ok:true,business:next,message:"Restocked "+quantity+" units for "+formatCurrency(cost)+"."};
}

export function investBusiness(b,amount){
 if(!Number.isInteger(amount)||amount<1||amount>100000000)return {ok:false,business:b,message:"Investment amount is invalid."};
 const next=structuredClone(b);next.cash+=amount;validateBusiness(next);
 return {ok:true,business:next,message:"Invested "+formatCurrency(amount)+" into the business."};
}

export function changeBusinessPrice(b,price){
 if(!Number.isInteger(price)||price<1||price>1000)return {ok:false,business:b,message:"Set a price between 1 and 1,000 bronze."};
 const next=structuredClone(b);next.price=price;validateBusiness(next);
 return {ok:true,business:next,message:"The selling price is now "+formatCurrency(price)+" per unit."};
}

export function drawBusiness(b,amount){
 if(!Number.isInteger(amount)||amount<1)return {ok:false,business:b,message:"Choose a valid owner draw amount."};
 if(b.debt>0)return {ok:false,business:b,message:"Repay outstanding business debt before taking an owner draw."};
 const reserve=b.fixedCosts+b.dailyWages+b.unitCost*2;
 const available=Math.max(0,b.cash-reserve);
 if(amount>available)return {ok:false,business:b,message:"The business must retain "+formatCurrency(reserve)+" as working capital. Available to draw: "+formatCurrency(available)+"."};
 const next=structuredClone(b);next.cash-=amount;next.ownerDrawTotal+=amount;
 validateBusiness(next);return {ok:true,business:next,message:"Transferred "+formatCurrency(amount)+" from business cash to the owner's wallet."};
}

export function repayBusinessDebt(b,amount){
 if(!Number.isInteger(amount)||amount<1||amount>b.debt||amount>b.cash)return {ok:false,business:b,message:"Repayment must be a whole-bronze amount within both business cash and outstanding debt."};
 const next=structuredClone(b);next.cash-=amount;next.debt-=amount;next.debtRepaidTotal+=amount;
 validateBusiness(next);return {ok:true,business:next,message:"Repaid "+formatCurrency(amount)+" of business debt."};
}

export function hireBusinessWorker(b){
 const maxWorkers=b.maxWorkers||3;if(b.employees.length>=maxWorkers)return {ok:false,business:b,message:"This business has reached its staffing limit of "+maxWorkers+" workers."};
 const next=structuredClone(b),wage=next.workerWage??2,role=next.workerRole||"Shop assistant",id="worker-"+(next.employees.length+1);
 next.employees.push({id,role,dailyWage:wage});next.dailyWages+=wage;
 validateBusiness(next);return {ok:true,business:next,message:"Hired a "+role.toLowerCase()+" at "+wage+" bronze per day."};
}

export function dismissBusinessWorker(b){
 if(!b.employees.length)return {ok:false,business:b,message:"There are no employees to dismiss."};
 const next=structuredClone(b),worker=next.employees.pop();next.dailyWages-=worker.dailyWage;
 validateBusiness(next);return {ok:true,business:next,message:"Dismissed a shop assistant. Daily wages decreased."};
}
