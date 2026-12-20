import { createClient } from "@supabase/supabase-js";
import { exportSave, importSave } from "./engine.js";

const env = import.meta.env || {};
const url = env.VITE_SUPABASE_URL || "";
const anonKey = env.VITE_SUPABASE_ANON_KEY || "";

export const cloudConfigured = Boolean(url && anonKey);
export const supabase = cloudConfigured
  ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;

function requireCloud() {
  if (!supabase) throw new Error("Cloud accounts are not configured yet. You can continue as a guest and keep your local save.");
  return supabase;
}

function redirectUrl() {
  return typeof window === "undefined" ? undefined : window.location.href;
}

export function createCloudSavePayload(game) {
  const saveData = JSON.parse(exportSave(game));
  return { save_version: saveData.version, save_data: saveData };
}

export function createGuestCloudSlotName(date = new Date()) {
  return "Guest import " + date.toISOString().replace(/[:.]/g, "-");
}

export async function getAccountSession() {
  const client = requireCloud();
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function subscribeToAuthChanges(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function sendEmailSignInLink(email) {
  const client = requireCloud();
  const normalized = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("Enter a valid email address.");
  const { error } = await client.auth.signInWithOtp({
    email: normalized,
    options: { emailRedirectTo: redirectUrl(), shouldCreateUser: true }
  });
  if (error) throw error;
  return true;
}

export async function signInWithProvider(provider) {
  if (!["google", "apple"].includes(provider)) throw new Error("Unsupported sign-in provider.");
  const client = requireCloud();
  const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo: redirectUrl() } });
  if (error) throw error;
}

export async function deleteAuthenticatedAccount() {
  const client = requireCloud();
  const { data, error } = await client.functions.invoke("delete-account", { method: "POST" });
  if (error) throw error;
  if (!data?.deleted) throw new Error(data?.error || "Account deletion was not confirmed.");
  await client.auth.signOut({ scope: "global" });
  return true;
}

export async function signOutEverywhere() {
  const client = requireCloud();
  const { error } = await client.auth.signOut({ scope: "global" });
  if (error) throw error;
}

export async function listCloudSaves(user) {
  if (!user?.id) throw new Error("Sign in before opening cloud saves.");
  const client = requireCloud();
  const { data, error } = await client.from("cloud_saves")
    .select("id,slot_name,save_version,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

// Guest data is always inserted as a NEW slot. It never overwrites an existing account save.
export async function uploadGuestSaveAsNewSlot(user, game) {
  if (!user?.id) throw new Error("Sign in before linking a guest save.");
  const client = requireCloud();
  const payload = createCloudSavePayload(game);
  const { data, error } = await client.from("cloud_saves").insert({
    user_id: user.id,
    slot_name: createGuestCloudSlotName(),
    ...payload
  }).select("id,slot_name,save_version,created_at,updated_at").single();
  if (error) throw error;
  return data;
}

export async function loadCloudSave(user, slotId) {
  if (!user?.id || !slotId) throw new Error("Choose a cloud save after signing in.");
  const client = requireCloud();
  const { data, error } = await client.from("cloud_saves")
    .select("save_data")
    .eq("id", slotId)
    .eq("user_id", user.id)
    .single();
  if (error) throw error;
  return importSave(JSON.stringify(data.save_data));
}

export async function updateCloudSave(user, slotId, game, expectedUpdatedAt) {
  if (!user?.id || !slotId) throw new Error("Choose a cloud save after signing in.");
  if (!expectedUpdatedAt) throw new Error("Refresh the cloud save list before updating a slot.");
  const client = requireCloud();
  const payload = createCloudSavePayload(game);
  const { data, error } = await client.from("cloud_saves").update({
    ...payload,
    updated_at: new Date().toISOString()
  }).eq("id", slotId).eq("user_id", user.id).eq("updated_at", expectedUpdatedAt)
    .select("id,slot_name,save_version,updated_at").single();
  if (error) throw error;
  return data;
}

export async function restoreLatestCloudBackupAsNewSlot(user, slotId) {
  if (!user?.id || !slotId) throw new Error("Choose a cloud save after signing in.");
  const client = requireCloud();
  const { data: backup, error: backupError } = await client.from("cloud_save_backups")
    .select("save_version,save_data,created_at")
    .eq("cloud_save_id", slotId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (backupError) throw backupError;
  const { data, error } = await client.from("cloud_saves").insert({
    user_id: user.id,
    slot_name: "Restore " + new Date().toISOString().replace(/[:.]/g, "-"),
    save_version: backup.save_version,
    save_data: backup.save_data
  }).select("id,slot_name,save_version,created_at,updated_at").single();
  if (error) throw error;
  return data;
}

export async function deleteCloudSave(user, slotId) {
  if (!user?.id || !slotId) throw new Error("Choose a cloud save after signing in.");
  const client = requireCloud();
  const { error } = await client.from("cloud_saves").delete()
    .eq("id", slotId).eq("user_id", user.id);
  if (error) throw error;
  return true;
}
