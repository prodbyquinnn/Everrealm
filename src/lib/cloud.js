import { createClient } from "@supabase/supabase-js";

const url=import.meta.env.VITE_SUPABASE_URL;
const anonKey=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const cloudConfigured=Boolean(url&&anonKey);
export const supabase=cloudConfigured?createClient(url,anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;

export function getGuestSlotId(){
 let id=localStorage.getItem("everrealm-guest-slot");
 if(!id){id=globalThis.crypto?.randomUUID?.()||("guest-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));localStorage.setItem("everrealm-guest-slot",id)}
 return "guest-"+id;
}
export async function requestMagicLink(email){
 if(!supabase)throw new Error("Cloud accounts are not configured for this build.");
 const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin+window.location.pathname}});
 if(error)throw error;
}
export async function signInWithProvider(provider){
 if(!supabase)throw new Error("Cloud accounts are not configured for this build.");
 const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin+window.location.pathname}});
 if(error)throw error;
}
export async function signOut(){
 if(!supabase)return;
 const {error}=await supabase.auth.signOut();
 if(error)throw error;
}
export async function listCloudSaves(userId){
 if(!supabase)throw new Error("Cloud accounts are not configured for this build.");
 const {data,error}=await supabase.from("player_saves").select("slot_id,label,save_version,updated_at").eq("user_id",userId).order("updated_at",{ascending:false});
 if(error)throw error;
 return data||[];
}
export async function saveCloudSlot(userId,slotId,label,payload){
 if(!supabase)throw new Error("Cloud accounts are not configured for this build.");
 const {error}=await supabase.from("player_saves").upsert({user_id:userId,slot_id:slotId,label,save_version:payload.version,payload,updated_at:new Date().toISOString()},{onConflict:"user_id,slot_id"});
 if(error)throw error;
}
export async function loadCloudSlot(userId,slotId){
 if(!supabase)throw new Error("Cloud accounts are not configured for this build.");
 const {data,error}=await supabase.from("player_saves").select("payload").eq("user_id",userId).eq("slot_id",slotId).single();
 if(error)throw error;
 return data.payload;
}
