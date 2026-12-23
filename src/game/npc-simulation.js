// Phases 17-22: bounded NPC tiers, persistent household ledgers, goals, lifecycle and employment.
import { canTravel } from "./world/travel-graph.js";
import { resolveLocationId } from "./world/locations.js";
export const NPC_SIMULATION_TIERS = Object.freeze({ cohort: 0, local: 1, relevant: 2, protectedCanon: 3 });
const MEMORY_LIMIT = 24;
const OUTCOME_LIMIT = 100;
const clamp = (n,min,max)=>Math.max(min,Math.min(max,n));
const stableHash = value => { let h=2166136261; for(const ch of String(value)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)||1; };
export function ensureNpcSimulationFields(npc) {
  const job = typeof npc.job === "string" ? npc.job : "Unemployed";
  const dailyIncome = job.toLowerCase().includes("student") || job.toLowerCase().includes("unemployed") ? 0 : Math.max(1,Math.round((npc.wealth||0)/90));
  const dailyExpense = Math.max(1,Math.round((npc.wealth||0)/160));
  return {
    ...structuredClone(npc),
    simulationTier: npc.canonProtected === true || npc.loreStatus === "canon-approved" ? NPC_SIMULATION_TIERS.protectedCanon : NPC_SIMULATION_TIERS.cohort,
    household: npc.household && Number.isFinite(npc.household.cash) ? { ...npc.household, cash: Math.max(0,npc.household.cash), income: Number.isFinite(npc.household.income) ? Math.max(0,npc.household.income) : dailyIncome, expenses: Number.isFinite(npc.household.expenses) ? Math.max(0,npc.household.expenses) : dailyExpense, savings: Math.max(0,npc.household.savings||0), arrears: Math.max(0,npc.household.arrears||0) } : { cash: Math.max(0,npc.wealth||0), income: dailyIncome, expenses: dailyExpense, savings: 0, arrears: 0 },
    employment: npc.employment || { employerId: "local-economy", jobTitle: job, wage: dailyIncome, performance: 0, tenureDays: 0 },
    goalStatus: ["active","completed","blocked"].includes(npc.goalStatus) ? npc.goalStatus : "active",
    goalProgress: Number.isFinite(npc.goalProgress) ? clamp(npc.goalProgress,0,100) : 0,
    memories: Array.isArray(npc.memories) ? npc.memories.slice(-MEMORY_LIMIT) : [],
    routineSeed: Number.isInteger(npc.routineSeed) && npc.routineSeed > 0 ? npc.routineSeed : stableHash(npc.id),
  };
}
export function planNpcStep(npc, day) {
  const from = resolveLocationId(npc.location);
  if (!from || npc.locationInvalid) return { npc, moved: false, reason: "unresolved" };
  const options = ["vaeldorn", "copperrow", "riverfen", "guildhaven"].filter(id => id !== from);
  const target = options[Math.abs((npc.routineSeed || 1) + day) % options.length];
  const gate = canTravel(from, target, npc.licenses || []);
  if (!gate.ok) return { npc, moved: false, reason: gate.message };
  const next = { ...npc, location: target, locationId: target };
  next.memories = [...(next.memories || []), { day, type: "journey", text: "Traveled to " + target, location: target }].slice(-MEMORY_LIMIT);
  return { npc: next, moved: true, reason: "legal-route" };
}
export function classifyNpcTier(npc, playerLocation, day) {
  if(npc.canonProtected===true || npc.loreStatus==="canon-approved") return NPC_SIMULATION_TIERS.protectedCanon;
  if(npc.location===playerLocation || npc.relationship>=25 || npc.playerRelevant===true) return NPC_SIMULATION_TIERS.relevant;
  if(day%3===0) return NPC_SIMULATION_TIERS.local;
  return NPC_SIMULATION_TIERS.cohort;
}
export function appendNpcMemory(npc, memory) {
  const next=ensureNpcSimulationFields(npc);
  if(!memory || !Number.isInteger(memory.day) || memory.day<0 || typeof memory.type!=="string") throw new Error("Invalid NPC memory record");
  next.memories=[...next.memories,structuredClone(memory)].slice(-MEMORY_LIMIT);
  return next;
}
export function applyNpcGoalProgress(npc, day) {
  const next=ensureNpcSimulationFields(npc);
  if(next.goalStatus!=="active" || !next.goal) return {npc:next,outcome:null};
  const student=next.job.toLowerCase().includes("student");
  next.goalProgress=clamp(next.goalProgress+(student?1:2),0,100);
  if(next.goalProgress<100) return {npc:next,outcome:null};
  next.goalStatus="completed";
  const outcome={id:"npc-goal-"+next.id+"-"+day,type:"goal-completed",npcId:next.id,day,goal:next.goal,regionId:next.location,impact:"goal-recorded"};
  next.memories=[...next.memories,{day,type:"goal-completed",text:next.goal,location:next.location}].slice(-MEMORY_LIMIT);
  return {npc:next,outcome};
}
export function settleNpcHousehold(npc, day) {
  const next=ensureNpcSimulationFields(npc), ledger=next.household;
  const income=Math.max(0,Math.floor(ledger.income)), expenses=Math.max(0,Math.floor(ledger.expenses));
  ledger.cash+=income;
  const paid=Math.min(ledger.cash,expenses);
  ledger.cash-=paid;
  const unpaid=expenses-paid;
  ledger.arrears+=unpaid;
  ledger.savings=Math.max(0,ledger.cash);
  next.wealth=Math.max(0,Math.floor(ledger.cash));
  next.employment.tenureDays=(next.employment.tenureDays||0)+1;
  next.employment.performance=clamp((next.employment.performance||0)+(income>0?1:0),0,100);
  return {npc:next,record:{id:"household-"+next.id+"-"+day,npcId:next.id,day,income,expensesPaid:paid,unpaid,closingCash:ledger.cash,arrears:ledger.arrears}};
}
export function applyNpcLifecycle(npc, day, daysPerYear=360) {
  const next=ensureNpcSimulationFields(npc);
  if(next.canonProtected===true || next.loreStatus==="canon-approved") return next;
  next.ageDays=(next.ageDays||0)+1;
  if(next.ageDays>=daysPerYear){next.ageDays-=daysPerYear;next.age=(next.age||0)+1;next.memories=[...next.memories,{day,type:"birthday",text:"Reached age "+next.age,location:next.location}].slice(-MEMORY_LIMIT);}
  return next;
}
export function resolveEmployment(npc, day) {
  const next=ensureNpcSimulationFields(npc);
  if(next.goalStatus==="completed" && /senior|recognized|independent|establish|open|bursary/i.test(next.goal||"")){
    const outcomeId="npc-employment-"+next.id+"-"+stableHash(next.goal);
    if(next.employment.appliedGoalOutcomeId===outcomeId) return {npc:next,outcome:null};
    if(/senior/i.test(next.goal)&&!next.job.toLowerCase().includes("senior")) next.job="Senior "+next.job;
    else if(/open|independent|establish/i.test(next.goal)&&!next.job.toLowerCase().includes("independent")) next.job=next.job+" (independent)";
    else if(/bursary/i.test(next.goal)) next.job="Bursary student";
    next.employment.jobTitle=next.job;
    next.employment.wage=Math.max(next.employment.wage||0,Math.round((next.wealth||0)/75));
    next.employment.appliedGoalOutcomeId=outcomeId;
    return {npc:next,outcome:{id:outcomeId,type:"employment-change",npcId:next.id,day,job:next.job,regionId:next.location}};
  }
  return {npc:next,outcome:null};
}
export function simulateNpcDay(npcs, day, playerLocation, scheduleBuilder, locationCatalog) {
  if(!Array.isArray(npcs)||!Number.isInteger(day)||day<0||typeof scheduleBuilder!=="function"||!Array.isArray(locationCatalog)) throw new Error("Invalid NPC simulation input");
  const outcomes=[],householdRecords=[];
  const nextNpcs=npcs.map(original=>{
    let npc=ensureNpcSimulationFields(original);
    npc.simulationTier=classifyNpcTier(npc,playerLocation,day);
    const schedule=scheduleBuilder(npc,day);
    npc.schedule=schedule;
    const activity=schedule.afternoon;
    if(npc.activity!==activity) npc.memories=[...npc.memories,{day,type:"schedule-change",activity,location:npc.location,schedule:structuredClone(schedule)}].slice(-MEMORY_LIMIT);
    if(npc.simulationTier>=NPC_SIMULATION_TIERS.local) npc.activity=activity;
    const settled=settleNpcHousehold(npc,day);npc=settled.npc;householdRecords.push(settled.record);
    npc=applyNpcLifecycle(npc,day);
    if(day%7===0){const goal=applyNpcGoalProgress(npc,day);npc=goal.npc;if(goal.outcome)outcomes.push(goal.outcome);}
    const job=resolveEmployment(npc,day);npc=job.npc;if(job.outcome)outcomes.push(job.outcome);
    const currentId = resolveLocationId(npc.location);
    if (!locationCatalog.some(place => place.name === npc.location || place.id === npc.location)) {
      npc.locationInvalid = true;
      npc.memories = [...npc.memories, { day, type: "location-unresolved", text: "Location is unknown and was preserved", location: npc.location }].slice(-MEMORY_LIMIT);
    } else {
      npc.locationInvalid = false;
      if (npc.simulationTier >= NPC_SIMULATION_TIERS.local && day % 7 === 0) {
        const step = planNpcStep(npc, day);
        if (step.moved) {
          npc = step.npc;
          outcomes.push({ id: "npc-move-" + npc.id + "-" + day, type: "legal-move", npcId: npc.id, day, location: npc.location });
        }
      }
    }
    return npc;
  });
  return {npcs:nextNpcs,outcomes:outcomes.slice(-OUTCOME_LIMIT),householdRecords:householdRecords.slice(-OUTCOME_LIMIT)};
}
