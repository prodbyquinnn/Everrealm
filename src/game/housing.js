export const PROPERTY_CATALOG = [
 {id:"room",name:"Market-side room",cost:40,rentPerDay:2,upkeepPerDay:1,rentIncomePerDay:1,capacity:1,service:"market-access",maintenanceCost:10},
 {id:"cottage",name:"Garden cottage",cost:90,rentPerDay:0,upkeepPerDay:1,rentIncomePerDay:2,capacity:2,service:"garden",maintenanceCost:20}
];
const HISTORY_LIMIT=100;
const clone=value=>structuredClone(value);
const propertyFor=id=>PROPERTY_CATALOG.find(item=>item.id===id);
export function createHousingState(){return {version:1,homeId:null,rentalHome:null,ownedProperties:[],rentPaidTotal:0,rentIncomeTotal:0,upkeepTotal:0,arrears:0,lastSettledDay:0};}
export function ensureHousingState(player){
 if(!player.housing)player.housing=createHousingState();
 const housing=player.housing;
 if(!Array.isArray(housing.ownedProperties))housing.ownedProperties=[];
 for(const id of player.properties||[]){
  if(!housing.ownedProperties.some(item=>item.id===id))housing.ownedProperties.push({id,condition:100,occupantId:null,rentIncomeTotal:0,arrears:0,upkeepPaid:0});
 }
 if(!housing.homeId&&housing.ownedProperties.length)housing.homeId=housing.ownedProperties[0].id;
 return housing;
}
function ensureHousingMarket(market){
 const next=clone(market);
 next.housingMarket ||= {version:1,landlordPool:0,rentCollected:0,upkeepPaid:0,localServiceActivity:0,occupiedUnits:0,transactions:[]};
 return next;
}
function recordHousing(market,record){
 market.housingMarket.transactions=[...market.housingMarket.transactions,record].slice(-HISTORY_LIMIT);
}
export function validateHousingState(housing,properties=[]){
 if(!housing||housing.version!==1||!Array.isArray(housing.ownedProperties)||housing.ownedProperties.length>20||
  ![housing.rentPaidTotal,housing.rentIncomeTotal,housing.upkeepTotal,housing.arrears].every(value=>Number.isFinite(value)&&value>=0)||
  !Number.isInteger(housing.lastSettledDay)||housing.lastSettledDay<0)throw new Error("Invalid housing ledger.");
 const ids=new Set();
 for(const property of housing.ownedProperties){
  if(!property||!propertyFor(property.id)||ids.has(property.id)||!Number.isFinite(property.condition)||property.condition<0||property.condition>100||
   (property.occupantId!==null&&typeof property.occupantId!=="string")||
   ![property.rentIncomeTotal,property.arrears,property.upkeepPaid].every(value=>Number.isFinite(value)&&value>=0))throw new Error("Invalid owned property record.");
  ids.add(property.id);
 }
 if(housing.homeId!==null&&housing.homeId!=="rented-room"&&!ids.has(housing.homeId))throw new Error("Invalid home selection.");
 if(housing.rentalHome&&(!Number.isFinite(housing.rentalHome.rentPerDay)||housing.rentalHome.rentPerDay<1||!Number.isInteger(housing.rentalHome.arrears)||housing.rentalHome.arrears<0||!Number.isInteger(housing.rentalHome.daysRented)||housing.rentalHome.daysRented<0||!Number.isFinite(housing.rentalHome.totalPaid)||housing.rentalHome.totalPaid<0))throw new Error("Invalid rental home record.");
 if(!Array.isArray(properties)||properties.length!==ids.size||new Set(properties).size!==properties.length||properties.some(id=>!ids.has(id)))throw new Error("Property ownership index is inconsistent.");
 return true;
}
export function purchaseProperty(player,propertyId){
 const spec=propertyFor(propertyId),housing=ensureHousingState(player);
 if(!spec)return {ok:false,message:"Property not found."};
 if(player.properties.includes(propertyId))return {ok:false,message:"Already owned."};
 if(player.money<spec.cost)return {ok:false,message:"Not enough bronze."};
 player.money-=spec.cost;player.finance.lifetimeExpenses+=spec.cost;player.properties.push(propertyId);
 housing.ownedProperties.push({id:propertyId,condition:100,occupantId:null,rentIncomeTotal:0,arrears:0,upkeepPaid:0});
 if(!housing.homeId)housing.homeId=propertyId;
 return {ok:true,message:"Purchased "+spec.name+" for "+spec.cost+" bronze."};
}
export function rentHome(player){
 const housing=ensureHousingState(player);
 if(housing.rentalHome)return {ok:false,message:"You already have an active room rental."};
 housing.rentalHome={rentPerDay:2,arrears:0,daysRented:0,totalPaid:0};
 housing.homeId="rented-room";
 return {ok:true,message:"Rented a market-side room for 2 bronze per day."};
}
export function setHome(player,propertyId){
 const housing=ensureHousingState(player);
 if(propertyId==="rented-room"){
  if(!housing.rentalHome)return {ok:false,message:"You do not rent a room."};
  housing.homeId=propertyId;return {ok:true,message:"Moved into your rented market-side room."};
 }
 const property=housing.ownedProperties.find(item=>item.id===propertyId);
 if(!property)return {ok:false,message:"You do not own that property."};
 if(property.occupantId)return {ok:false,message:"A tenant currently occupies that property."};
 housing.homeId=propertyId;housing.rentalHome=null;
 return {ok:true,message:"Made "+propertyFor(propertyId).name+" your home."};
}
export function leaseProperty(player,propertyId,tenantId,npcs){
 const housing=ensureHousingState(player);
 const property=housing.ownedProperties.find(item=>item.id===propertyId&&item.id!==housing.homeId&&!item.occupantId);
 if(!property)return {ok:false,message:"You need an unoccupied property that is not your current home."};
 const tenant=npcs.find(npc=>npc.id===tenantId);
 if(!tenant||tenant.canonProtected===true||tenant.loreStatus==="canon-approved")return {ok:false,message:"That tenant is not eligible for an autonomous rental agreement."};
 if(housing.ownedProperties.some(item=>item.occupantId===tenantId))return {ok:false,message:"That NPC already rents one of your properties."};
 const household=tenant.household||(tenant.household={cash:Math.max(0,tenant.wealth||0),income:Math.max(1,Math.floor((tenant.wealth||0)/100)),expenses:Math.max(0,Math.floor((tenant.wealth||0)/150)),savings:0,arrears:0});
 const rent=propertyFor(property.id).rentIncomePerDay;
 if(!household||household.cash<rent*7||household.income<=household.expenses)return {ok:false,message:"That household cannot currently afford this rental."};
 property.occupantId=tenantId;property.arrears=0;
 return {ok:true,message:tenant.name+" signed a rental agreement for "+propertyFor(property.id).name+" at "+rent+" bronze per day."};
}
export function cancelPropertyLease(player,propertyId){
 const property=ensureHousingState(player).ownedProperties.find(item=>item.id===propertyId);
 if(!property||!property.occupantId)return {ok:false,message:"No active tenant is recorded for that property."};
 property.occupantId=null;property.arrears=0;
 return {ok:true,message:"The rental agreement has ended."};
}
export function maintainProperty(player,propertyId){
 const property=ensureHousingState(player).ownedProperties.find(item=>item.id===propertyId),spec=propertyFor(propertyId);
 if(!property||!spec)return {ok:false,message:"You do not own that property."};
 if(property.condition>=100)return {ok:false,message:"That property is already in excellent condition."};
 if(player.money<spec.maintenanceCost)return {ok:false,message:"Maintenance costs "+spec.maintenanceCost+" bronze."};
 player.money-=spec.maintenanceCost;player.finance.lifetimeExpenses+=spec.maintenanceCost;
 property.condition=Math.min(100,property.condition+25);
 return {ok:true,message:"Maintained "+spec.name+". Condition is now "+Math.round(property.condition)+"%."};
}
export function settleHousingDay(player,npcs,ledger,day){
 const nextPlayer=clone(player),housing=ensureHousingState(nextPlayer);
 if(housing.lastSettledDay>=day)return {player:nextPlayer,npcs,ledger,records:[]};
 if(!housing.rentalHome&&!housing.ownedProperties.length){
  housing.lastSettledDay=day;
  return {player:nextPlayer,npcs,ledger,records:[]};
 }
 const hasTenants=housing.ownedProperties.some(property=>property.occupantId);
 const nextNpcs=hasTenants?clone(npcs):npcs,nextLedger=clone(ledger);
 const records=[];
 const homeSpec=housing.homeId==="rented-room"?{id:"rented-room",service:"market-access"}:propertyFor(housing.homeId);
 const homeMarket=nextLedger.kingdoms.vaeldorn;
 let activeMarket=homeMarket?ensureHousingMarket(homeMarket):null;
 if(housing.rentalHome){
  const due=housing.rentalHome.rentPerDay;
  const paid=Math.min(nextPlayer.money,due);
  nextPlayer.money-=paid;nextPlayer.finance.lifetimeExpenses+=paid;
  housing.rentalHome.totalPaid+=paid;housing.rentalHome.daysRented++;
  housing.rentalHome.arrears+=due-paid;housing.rentPaidTotal+=paid;
  if(activeMarket){activeMarket.housingMarket.landlordPool+=paid;activeMarket.housingMarket.rentCollected+=paid;recordHousing(activeMarket,{id:"housing-rent-player-"+day,type:"tenant-rent",day,amount:paid,propertyId:"rented-room"});}
  if(due>0)records.push({id:"player-rent-"+day,type:"player-rent",day,due,paid,unpaid:due-paid});
 }
 for(const owned of housing.ownedProperties){
  const spec=propertyFor(owned.id);if(!spec)continue;
  const upkeep=Math.max(0,Math.ceil(spec.upkeepPerDay*(owned.condition<50?1.5:1)));
  const paid=Math.min(nextPlayer.money,upkeep);
  nextPlayer.money-=paid;nextPlayer.finance.lifetimeExpenses+=paid;
  housing.upkeepTotal+=paid;owned.upkeepPaid+=paid;owned.arrears+=upkeep-paid;
  owned.condition=Math.max(0,owned.condition-(upkeep-paid>0?0.2:0.02));
  if(activeMarket){activeMarket.housingMarket.upkeepPaid+=paid;if(upkeep>0)recordHousing(activeMarket,{id:"housing-upkeep-"+owned.id+"-"+day,type:"upkeep",day,amount:paid,propertyId:owned.id});}
  if(owned.occupantId){
   const tenant=nextNpcs.find(npc=>npc.id===owned.occupantId);
   if(!tenant){owned.occupantId=null;continue;}
   const rentDue=spec.rentIncomePerDay,tenantHousehold=tenant.household;
   const rentPaid=Math.min(tenantHousehold.cash,rentDue);
   tenantHousehold.cash-=rentPaid;tenantHousehold.savings=Math.max(0,tenantHousehold.cash);
   tenant.wealth=Math.max(0,Math.floor(tenantHousehold.cash));
   owned.rentIncomeTotal+=rentPaid;housing.rentIncomeTotal+=rentPaid;owned.arrears+=rentDue-rentPaid;
   nextPlayer.money+=rentPaid;nextPlayer.finance.lifetimeIncome+=rentPaid;
   if(activeMarket){activeMarket.housingMarket.rentCollected+=rentPaid;recordHousing(activeMarket,{id:"housing-lease-"+owned.id+"-"+day,type:"lease-income",day,amount:rentPaid,propertyId:owned.id,tenantId:tenant.id});}
   if(rentDue>0)records.push({id:"tenant-rent-"+tenant.id+"-"+day,type:"tenant-rent",day,tenantId:tenant.id,due:rentDue,paid:rentPaid,unpaid:rentDue-rentPaid});
  }
 }
 if(homeSpec&&day%7===0&&activeMarket){
  activeMarket.housingMarket.localServiceActivity++;
  if(homeSpec.service==="garden"){
   nextPlayer.inventory.vegetables=Math.min(1000000,(nextPlayer.inventory.vegetables||0)+1);
   activeMarket.goods.vegetables.demand=Math.max(0,activeMarket.goods.vegetables.demand-1);
   recordHousing(activeMarket,{id:"housing-garden-"+day,type:"garden-output",day,amount:1,propertyId:"cottage"});
   records.push({id:"garden-output-"+day,type:"garden-output",day,quantity:1});
  }else if(homeSpec.service==="market-access"){
   activeMarket.goods.bread.demand=Math.min(1000000,activeMarket.goods.bread.demand+1);
   recordHousing(activeMarket,{id:"housing-market-access-"+day,type:"market-access",day,amount:1,propertyId:homeSpec.id});
  }
 }
 if(activeMarket){
  activeMarket.housingMarket.occupiedUnits=housing.ownedProperties.filter(item=>item.occupantId).length+(housing.rentalHome?1:0);
  nextLedger.kingdoms.vaeldorn=activeMarket;
 }
 housing.arrears=(housing.rentalHome?.arrears||0)+housing.ownedProperties.reduce((sum,property)=>sum+property.arrears,0);
 housing.lastSettledDay=day;
 validateHousingState(housing,nextPlayer.properties);
 return {player:nextPlayer,npcs:nextNpcs,ledger:nextLedger,records};
}


export function leaveRentalHome(player){
 const housing=ensureHousingState(player);
 if(!housing.rentalHome)return {ok:false,message:"You do not have an active room rental."};
 housing.rentalHome=null;housing.homeId=null;
 return {ok:true,message:"Your room rental has ended. You no longer owe daily rent."};
}
