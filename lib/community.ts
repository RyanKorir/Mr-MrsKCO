import { adminClient } from "./supabase-server";
// Accepts only a real WhatsApp group invite or channel address, and drops tracking parameters.
const OK = /^https:\/\/(chat\.whatsapp\.com\/[A-Za-z0-9]{10,32}|whatsapp\.com\/channel\/[A-Za-z0-9_-]{10,40})$/;
export function cleanGroupLink(v: unknown): string | null | undefined {
  if (v === null || (typeof v === "string" && !v.trim())) return null;
  if (typeof v !== "string") return undefined;
  try {
    const u = new URL(v.trim().startsWith("http") ? v.trim() : `https://${v.trim()}`);
    const clean = `https://${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`;
    return u.protocol === "https:" && OK.test(clean) ? clean : undefined;
  } catch { return undefined; }
}
export async function getGroupLink(): Promise<string | null> {
  try {
    const { data } = await adminClient().from("event_settings").select("value").eq("key", "whatsapp_group_link").maybeSingle();
    return typeof data?.value === "string" ? cleanGroupLink(data.value) ?? null : null;
  } catch { return null; }
}
