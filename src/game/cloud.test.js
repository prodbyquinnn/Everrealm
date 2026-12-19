import test from "node:test";
import assert from "node:assert/strict";
import { freshGame, validateState } from "./engine.js";
import { createCloudSavePayload, createGuestCloudSlotName, cloudConfigured, supabase } from "./cloud.js";

test("cloud save payload preserves the complete validated local game and schema version",()=>{
 const game=freshGame({name:"Guest Traveler"});
 game.player.money=73;
 const payload=createCloudSavePayload(game);
 assert.equal(payload.save_version,game.version);
 assert.equal(payload.save_data.player.name,"Guest Traveler");
 assert.equal(payload.save_data.player.money,73);
 assert.equal(validateState(payload.save_data),true);
});

test("guest imports receive distinct, timestamped cloud slot names",()=>{
 const date=new Date("2026-12-19T12:34:56.789Z");
 assert.equal(createGuestCloudSlotName(date),"Guest import 2026-12-19T12-34-56-789Z");
});

test("cloud auth stays disabled until both public Supabase settings exist",()=>{
 assert.equal(typeof cloudConfigured,"boolean");
 if(!cloudConfigured)assert.equal(supabase,null);
});
