import { supabase, supabaseConfigured } from "./supabase.js";
import { exportSave, importSave } from "../game/engine.js";

const requireClient=()=>{if(!supabaseConfigured||!supabase)throw new Error("Cloud accounts are not configured yet. The Supabase project must be connected first.");return supabase;};
const redirectUrl=()=>typeof window==="undefined"?undefined:new URL(import.meta.env.BASE_URL,window.location.origin).toString();

export async function registerAccount(email,password){
 const client=requireClient(),normalized=String(email||"").trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))throw new Error("Enter a valid email address.");
 if(String(password||"").length<10)throw new Error("Use a password with at least 10 characters.");
 const {data,error}=await client.auth.signUp({email:normalized,password,options:{emailRedirectTo:redirectUrl()}});
 if(error)throw error;return data;
}
export async function signInAccount(email,password){const {data,error}=await requireClient().auth.signInWithPassword({email:String(email||"").trim().toLowerCase(),password});if(error)throw error;return data;}
export async function sendPasswordReset(email){const {error}=await requireClient().auth.resetPasswordForEmail(String(email||"").trim().toLowerCase(),{redirectTo:redirectUrl()});if(error)throw error;}
export async function updateAccountPassword(password){if(String(password||"").length<10)throw new Error("Use a password with at least 10 characters.");const {error}=await requireClient().auth.updateUser({password});if(error)throw error;}
export async function signOutAccount(){const {error}=await requireClient().auth.signOut({scope:"global"});if(error)throw error;}
export async function currentAccount(){const {data,error}=await requireClient().auth.getSession();if(error)throw error;return data.session;}
export function subscribeToAccount(callback){const client=supabase;if(!client)return()=>{};const {data}=client.auth.onAuthStateChange((_event,session)=>callback(session));return()=>data.subscription.unsubscribe();}
export async function accountRole(userId){if(!userId)return "player";const {data,error}=await requireClient().from("profiles").select("role").eq("id",userId).maybeSingle();if(error)throw error;return data?.role||"player";}
export async function listCloudGames(userId){if(!userId)throw new Error("Sign in to view your life slots.");const {data,error}=await requireClient().from("cloud_saves").select("id,slot_number,slot_name,save_version,created_at,updated_at").eq("user_id",userId).order("slot_number");if(error)throw error;return data||[];}
export async function createCloudGame(userId,game,slotName){
 if(!userId)throw new Error("Sign in before creating a cloud life.");
 const client=requireClient(),rows=await listCloudGames(userId);
 if(rows.length>=2)throw new Error("Your two life slots are full. Extra slots will be available as a later upgrade.");
 const used=new Set(rows.map(row=>row.slot_number));const slotNumber=[1,2].find(n=>!used.has(n));
 const payload=JSON.parse(exportSave(game));
 const {data,error}=await client.from("cloud_saves").insert({user_id:userId,slot_number:slotNumber,slot_name:String(slotName||game.player.name||("Life "+slotNumber)).slice(0,48),save_version:payload.version,save_data:payload}).select("id,slot_number,slot_name,save_version,created_at,updated_at").single();
 if(error)throw error;return data;
}
export async function updateCloudGame(userId,slotId,game,expectedUpdatedAt){
 if(!userId||!slotId||!expectedUpdatedAt)throw new Error("Choose a life slot and refresh it before saving.");
 const payload=JSON.parse(exportSave(game));
 const {data,error}=await requireClient().from("cloud_saves").update({save_version:payload.version,save_data:payload,updated_at:new Date().toISOString()}).eq("id",slotId).eq("user_id",userId).eq("updated_at",expectedUpdatedAt).select("id,slot_number,slot_name,save_version,created_at,updated_at").single();
 if(error)throw new Error(error.code==="PGRST116"?"This slot changed on another device. Refresh it before saving to avoid overwriting newer progress.":error.message);
 return data;
}
export async function loadCloudGame(userId,slotId){if(!userId||!slotId)throw new Error("Choose one of your life slots.");const {data,error}=await requireClient().from("cloud_saves").select("save_data").eq("id",slotId).eq("user_id",userId).single();if(error)throw error;return importSave(JSON.stringify(data.save_data));}
export async function deleteCloudGame(userId,slotId){if(!userId||!slotId)throw new Error("Choose a life slot first.");const {error}=await requireClient().from("cloud_saves").delete().eq("id",slotId).eq("user_id",userId);if(error)throw error;}
export async function sendFeedback(category,title,body){const session=await currentAccount().catch(()=>null);const {data,error}=await requireClient().from("feedback").insert({user_id:session?.user?.id||null,category,title:String(title||"").trim(),body:String(body||"").trim()}).select("id,created_at").single();if(error)throw error;return data;}
export async function getFeedback(){const {data,error}=await requireClient().from("feedback").select("id,category,title,body,status,created_at").order("created_at",{ascending:false}).limit(100);if(error)throw error;return data||[];}
export async function ownerCheat(action,payload={},slotId){
 if(!slotId)throw new Error("Select one of your life slots first.");
 const {data,error}=await requireClient().rpc("owner_apply_cheat",{target_slot_id:slotId,cheat_action:action,cheat_payload:payload});
 if(error)throw error;return importSave(JSON.stringify(data));
}
