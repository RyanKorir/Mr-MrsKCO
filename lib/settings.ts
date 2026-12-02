import { adminClient } from "./supabase-server";
export async function getSettings() {
  const { data } = await adminClient().from("event_settings").select("key, value");
  const m = Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value]));
  const opens: string = m.registration_opens ?? "2026-12-01T00:00:00+03:00";
  const forced = m.registration_force_open === true;
  const fee: number | null = typeof m.entry_fee_kes === "number" && m.entry_fee_kes > 0 ? m.entry_fee_kes : null;
  return { opens, open: forced || Date.now() >= new Date(opens).getTime(), ageRef: new Date((m.age_reference_date ?? "2027-04-24") + "T00:00:00+03:00"),
    fee, payInstructions: typeof m.entry_pay_instructions === "string" ? m.entry_pay_instructions : "" };
}
