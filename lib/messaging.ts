import type { SupabaseClient } from "@supabase/supabase-js";
import { sendMail, textToHtml } from "./email";
import { render, buildVars } from "./render";
import { getGroupLink } from "./community";

// Sends one email to one contestant using a saved template (key) or custom text, and records it in message_log.
export async function sendToContestant(db: SupabaseClient, id: string, o: { key?: string; subject?: string; body?: string; force?: boolean; by?: string | null; batch?: string }) {
  const { data: c } = await db.from("contestants").select("id, email, full_name, stage_name, referral_code, contestant_no, stage_id, divisions(title)").eq("id", id).maybeSingle();
  if (!c) return { ok: false, reason: "not_found" as const };
  let subject = o.subject ?? "", body = o.body ?? "";
  if (o.key) {
    const { data: t } = await db.from("message_templates").select("subject, body, auto_send").eq("key", o.key).maybeSingle();
    if (!t) return { ok: false, reason: "no_template" as const };
    if (!o.force && !t.auto_send) return { ok: false, skipped: true as const };
    subject = t.subject; body = t.body;
  }
  const { data: stage } = c.stage_id ? await db.from("stages").select("name, event_date, event_time, venue, note").eq("id", c.stage_id).maybeSingle() : { data: null };
  const vars = buildVars(c, { stage, groupLink: await getGroupLink() });
  const s = render(subject, vars), b = render(body, vars);
  const ok = await sendMail(c.email, s, textToHtml(b));
  await db.from("message_log").insert({ contestant_id: id, template_key: o.key ?? null, channel: "email", to_address: c.email, subject: s, status: ok ? "sent" : "failed", sent_by: o.by ?? null, batch: o.batch ?? null });
  return { ok };
}
