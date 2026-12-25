import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { alertOrganiser } from "@/lib/email";
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function PATCH(req: Request) {
  const s = await requireStaff(req); if (!s) return err("Not authorised", 401);
  const b = await req.json().catch(() => ({}));
  const { data: cur } = await s.db.from("message_templates").select("key, name, auto_send").eq("key", String(b.key ?? "")).maybeSingle();
  if (!cur) return err("Unknown template.");
  const subject = typeof b.subject === "string" ? b.subject.trim() : "", body = typeof b.body === "string" ? b.body.trim() : "";
  if (!subject || subject.length > 150) return err("The subject must be between 1 and 150 characters.");
  if (!body || body.length > 2000) return err("The message must be between 1 and 2,000 characters.");
  const patch: Record<string, unknown> = { subject, body, updated_by: s.id, updated_at: new Date().toISOString() };
  if (typeof b.auto_send === "boolean" && b.auto_send !== cur.auto_send) {
    if (s.role !== "super_admin") return err("Only the Super Admin can switch automatic sending on or off.", 403);
    patch.auto_send = b.auto_send;
  }
  const { error } = await s.db.from("message_templates").update(patch).eq("key", cur.key); if (error) return err("Could not save.", 500);
  await s.db.from("audit_logs").insert({ actor: s.id, action: "template_edited", detail: { key: cur.key, auto: patch.auto_send } });
  if ("auto_send" in patch) await alertOrganiser("Automatic message setting changed", `<p>"${cur.name}" is now ${patch.auto_send ? "sent automatically" : "NOT sent automatically"}.</p>`);
  return NextResponse.json({ ok: true });
}
