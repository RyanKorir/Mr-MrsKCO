import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { sendApprovalEmail, sendStageEmail } from "@/lib/email";
import { getGroupLink } from "@/lib/community";

export async function POST(req: Request) {
  const s = await requireStaff(req);
  if (!s) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const { id, kind } = await req.json().catch(() => ({}));
  if (typeof id !== "string") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { data: c } = await s.db.from("contestants").select("email, full_name, stage_name, contestant_no, status, stage_id, divisions(title)").eq("id", id).single();
  if (!c || c.status !== "approved") return NextResponse.json({ error: "Only approved contestants can be emailed." }, { status: 400 });
  const name = c.stage_name || c.full_name.split(" ")[0];
  let ok: boolean;
  if (kind === "stage") {
    if (!c.stage_id) return NextResponse.json({ error: "This contestant is not in a stage yet." }, { status: 400 });
    const { data: st } = await s.db.from("stages").select("name, event_date, event_time, venue, note").eq("id", c.stage_id).single();
    if (!st) return NextResponse.json({ error: "Stage not found." }, { status: 400 });
    ok = await sendStageEmail({ to: c.email, name, stage: st });
  } else ok = await sendApprovalEmail({ to: c.email, name, title: (c as any).divisions?.title, no: c.contestant_no, group: await getGroupLink() });
  if (!ok) return NextResponse.json({ error: "The email could not be sent. The email settings may need checking." }, { status: 502 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: kind === "stage" ? "stage_email_sent" : "approval_email_sent", detail: { contestant: id } });
  return NextResponse.json({ ok: true, to: c.email });
}
