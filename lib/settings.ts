import { adminClient } from "./supabase-server";
export type Phase = "before" | "open" | "closed";
export async function getSettings() {
  const { data } = await adminClient().from("event_settings").select("key, value");
  const m = Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value]));
  const opens: string = m.registration_opens ?? "2026-12-07T00:00:00+03:00";
  const closes: string | null = typeof m.registration_closes === "string" ? m.registration_closes : null;
  const forced = m.registration_force_open === true;
  const now = Date.now();
  const phase: Phase = forced ? "open" : now < new Date(opens).getTime() ? "before" : closes && now >= new Date(closes).getTime() ? "closed" : "open";
  const fee: number | null = typeof m.entry_fee_kes === "number" && m.entry_fee_kes > 0 ? m.entry_fee_kes : null;
  return { opens, closes, phase, open: phase === "open", ageRef: new Date((m.age_reference_date ?? "2027-04-24") + "T00:00:00+03:00"),
    fee, payInstructions: typeof m.entry_pay_instructions === "string" ? m.entry_pay_instructions : "" };
}
