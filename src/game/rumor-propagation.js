// Phase 50: deterministic, evidence-backed rumor propagation.
// Rumors originate from stable IDs of real world events, travel through
// explicitly supplied kingdom links, lose strength/reliability over time,
// and can only affect audience reputation where the rumor is known.
// No currency, rewards, rank promotion, or canon facts are generated.

import { AUDIENCES } from "./reputation-audiences.js";
export const RUMOR_TOPICS = ["trade-disruption","guild-activity","local-unrest","scholarly-discovery","merchant-opportunity"];
export const RUMOR_MAX_STRENGTH = 5, RUMOR_HISTORY_CAP = 24, RUMOR_ACTIVE_CAP = 12, RUMOR_EXPIRY_MONTHS = 4;
export function createRumorState(){return {version:1,active:[],history:[],lastMonth:0};}
export function ensureRumorState(playerOrWorld){const target=playerOrWorld?.rumors?playerOrWorld:(playerOrWorld?.player||playerOrWorld);if(!target||typeof target!=="object")return createRumorState();if(!target.rumors||target.rumors.version!==1)target.rumors=createRumorState();return target.rumors;}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,Math.round(n))),cleanId=v=>String(v||"").trim().slice(0,96),validAudienceList=list=>[...new Set((Array.isArray(list)?list:[]).filter(a=>AUDIENCES.includes(a)))].slice(0,4);
export function seedRumor(state,{sourceEventId,topic,strength=3,originKingdomId="vaeldorn",audiences=["local-residents"],startMonth=0,reliability=.75}={}){
 const next=structuredClone(state||createRumorState()),sourceId=cleanId(sourceEventId);
 if(!sourceId||!RUMOR_TOPICS.includes(topic)||!Number.isInteger(startMonth)||startMonth<0)return {state:next,ok:false,message:"Rumor requires a stable source event, approved topic, and valid month."};
 const id="rumor-"+sourceId;if(next.active.some(r=>r.id===id)||next.history.some(r=>r.id===id))return {state:next,ok:false,duplicate:true,message:"This source event already produced a rumor."};
 if(next.active.length>=RUMOR_ACTIVE_CAP)return {state:next,ok:false,message:"Rumor capacity reached; no existing rumor was discarded."};
 const origin=cleanId(originKingdomId)||"vaeldorn",rumor={id,sourceEventId:sourceId,topic,strength:clamp(strength,1,RUMOR_MAX_STRENGTH),originKingdomId:origin,knownIn:[origin],audiences:validAudienceList(audiences),startMonth,lastPropagated:startMonth,reliability:Math.max(.25,Math.min(1,Number.isFinite(reliability)?reliability:.75))};
 next.active.push(rumor);return {state:next,ok:true,rumor,message:"Rumor seeded from recorded world evidence."};
}
export function applyMonthlyRumorPropagation(state,currentMonth,routeLinks=[]){
 const next=structuredClone(state||createRumorState()),evidence=[],expired=[];
 if(!Number.isInteger(currentMonth)||currentMonth<0||currentMonth<=next.lastMonth)return {state:next,evidence,expiredCount:0,spreadCount:0};
 const links=Array.isArray(routeLinks)?routeLinks.filter(p=>Array.isArray(p)&&p.length===2&&p.every(v=>typeof v==="string")):[];
 for(const rumor of next.active){if(currentMonth-rumor.startMonth>=RUMOR_EXPIRY_MONTHS){expired.push(rumor.id);next.history.push({...rumor,expiredMonth:currentMonth});continue;}
  const reached=new Set(rumor.knownIn);for(const [from,to] of links)if(reached.has(from)&&!reached.has(to))reached.add(to);
  const newlyKnown=[...reached].filter(k=>!rumor.knownIn.includes(k));rumor.knownIn=[...new Set([...rumor.knownIn,...newlyKnown])].slice(0,12);
  rumor.strength=Math.max(1,rumor.strength-1);if(newlyKnown.length)rumor.reliability=Math.max(.25,rumor.reliability-.1);rumor.lastPropagated=currentMonth;
  if(rumor.strength>=2&&rumor.reliability>=.5)for(const audience of rumor.audiences)evidence.push({audience,delta:(rumor.topic==="trade-disruption"||rumor.topic==="local-unrest")?-1:1,source:"rumor-"+rumor.topic,day:currentMonth*30,note:"Rumor evidence: "+rumor.topic+" (source "+rumor.sourceEventId+")"});
 }
 next.active=next.active.filter(r=>!expired.includes(r.id));next.history=next.history.slice(-RUMOR_HISTORY_CAP);next.lastMonth=currentMonth;return {state:next,evidence,expiredCount:expired.length,spreadCount:next.active.reduce((sum,r)=>sum+r.knownIn.length,0)};
}
export function getActiveRumors(state){return (state?.active||[]).map(r=>({id:r.id,topic:r.topic,strength:r.strength,origin:r.originKingdomId,knownIn:[...r.knownIn],reliability:r.reliability}));}
