// Pure helpers shared by the admin pages and the server: fill {placeholders} in a message.
export type Vars = Record<string, string>;
export const PLACEHOLDERS: [string, string][] = [
  ["name", "First name or stage name"], ["full_name", "Full name"], ["code", "Registration code"], ["category", "Category, for example Miss Kericho"],
  ["number", "Contestant number"], ["stage", "Current stage name"], ["details", "Stage date, time, venue and note"],
  ["group_line", "WhatsApp group invitation (if set)"], ["group_link", "WhatsApp group link"],
];
export const SAMPLE: Vars = { name: "Amina", full_name: "Amina Chebet", code: "REG-1A2B3C4D", category: "Miss Kericho", number: "7", stage: "Auditions",
  details: " Date: Saturday, 16 January 2027 at 10:00 am. Venue: to be announced.", group_link: "https://chat.whatsapp.com/…", group_line: "Join the contestants' WhatsApp group for updates: https://chat.whatsapp.com/…" };
export const render = (t: string, v: Vars) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

export function stageDetails(s: any): string {
  if (!s) return "";
  const date = s.event_date ? new Date(s.event_date + "T00:00:00").toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  return (date ? ` Date: ${date}${s.event_time ? ` at ${s.event_time}` : ""}.` : "") + (s.venue ? ` Venue: ${s.venue}.` : "") + (s.note ? ` ${s.note}` : date || s.venue ? "" : " The organisers will share the date and venue soon.");
}
export function buildVars(c: any, ctx: { stage?: any; groupLink?: string | null }): Vars {
  return { name: c.stage_name || String(c.full_name ?? "").split(" ")[0], full_name: c.full_name ?? "", code: c.referral_code ?? "", category: c.divisions?.title ?? "",
    number: c.contestant_no != null ? String(c.contestant_no) : "", stage: ctx.stage?.name ?? "", details: stageDetails(ctx.stage), group_link: ctx.groupLink ?? "",
    group_line: ctx.groupLink ? `Join the contestants' WhatsApp group for updates (parents or guardians should join for contestants under 18): ${ctx.groupLink}` : "" };
}
