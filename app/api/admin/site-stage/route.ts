import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { getStage } from "@/lib/stage";
import { alertOrganiser } from "@/lib/email";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can see this." }, { status: 403 });
  return NextResponse.json({ stage: await getStage() });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can change this." }, { status: 403 });
  const { stage } = await req.json().catch(() => ({}));
  if (stage !== "registration" && stage !== "voting") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { error } = await s.db.from("event_settings").upsert({ key: "public_stage", value: stage });
  if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_changed", detail: { stage } });
  await alertOrganiser("Website stage changed", `<p>The public website stage was changed to <b>${stage}</b>.</p>`);
  return NextResponse.json({ ok: true });
}
