import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { sendToContestant } from "@/lib/messaging";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function GET(req: Request) {
  const s = await requireStaff(req); if (!s) return err("Not authorised", 401);
  const { data } = await s.db.from("message_log").select("id, sent_at, status, subject, template_key, contestants(full_name)").order("sent_at", { ascending: false }).limit(30);
  return NextResponse.json({ log: data ?? [] });
}
// Sends to at most 25 people per request; the page sends larger groups in several requests.
export async function POST(req: Request) {
  const s = await requireStaff(req); if (!s) return err("Not authorised", 401);
  const b = await req.json().catch(() => ({}));
  const ids: string[] = Array.isArray(b.ids) ? b.ids.filter((x: unknown) => typeof x === "string").slice(0, 25) : [];
  if (!ids.length) return err("Choose at least one recipient.");
  const key = typeof b.key === "string" && b.key ? b.key : undefined;
  const subject = typeof b.subject === "string" ? b.subject.trim() : "", body = typeof b.body === "string" ? b.body.trim() : "";
  if (!key && (!subject || !body || subject.length > 150 || body.length > 2000)) return err("Write a subject (up to 150 characters) and a message (up to 2,000).");
  const batch = typeof b.batch === "string" ? b.batch.slice(0, 40) : undefined;
  let sent = 0, failed = 0;
  for (const id of ids) { const r = await sendToContestant(s.db, id, { key, subject, body, force: true, by: s.id, batch }); if (r.ok) sent++; else failed++; }
  await s.db.from("audit_logs").insert({ actor: s.id, action: "messages_sent", detail: { count: ids.length, sent, failed, key: key ?? "custom", batch } });
  return NextResponse.json({ sent, failed });
}
