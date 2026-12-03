import { adminClient } from "./supabase-server";
// "registration": only registration pages are public. "voting": contestants, voting and results pages are shown too.
export type Stage = "registration" | "voting";
export async function getStage(): Promise<Stage> {
  try {
    const { data } = await adminClient().from("event_settings").select("value").eq("key", "public_stage").maybeSingle();
    return data?.value === "voting" ? "voting" : "registration";
  } catch { return "registration"; }
}
