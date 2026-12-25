import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { sendToContestant } from "@/lib/messaging";

// Manual "send by email" buttons on the Applications page: sends the saved template for approval or the current stage.
export async function POST(req: Request) {
  const s = await requireStaff(req);
  if (!s) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const { id, kind } = await req.json().catch(() => ({}));
  if (typeof id !== "string") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { data: c } = await s.db.from("contestants").select("email, status, stage_id").eq("id", id).maybeSingle();
  if (!c || c.status !== "approved") return NextResponse.json({ error: "Only approved contestants can be emailed from here." }, { status: 400 });
  if (kind === "stage" && !c.stage_id) return NextResponse.json({ error: "This contestant is not in a stage yet." }, { status: 400 });
  const r = await sendToContestant(s.db, id, { key: kind === "stage" ? "stage_selected" : "approved", force: true, by: s.id });
  if (!r.ok) return NextResponse.json({ error: "The email could not be sent. The email settings may need checking." }, { status: 502 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: kind === "stage" ? "stage_email_sent" : "approval_email_sent", detail: { contestant: id } });
  return NextResponse.json({ ok: true, to: c.email });
}
