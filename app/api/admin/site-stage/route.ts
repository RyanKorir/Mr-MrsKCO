import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { getStage } from "@/lib/stage";
import { alertOrganiser } from "@/lib/email";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can see this." }, { status: 403 });
  const { data } = await s.db.from("event_settings").select("value").eq("key", "registration_closes").maybeSingle();
  return NextResponse.json({ stage: await getStage(), registrationCloses: typeof data?.value === "string" ? data.value : null });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can change this." }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  if ("stage" in b) {
    if (b.stage !== "registration" && b.stage !== "voting") return NextResponse.json({ error: "Bad request" }, { status: 400 });
    const { error } = await s.db.from("event_settings").upsert({ key: "public_stage", value: b.stage });
    if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
    await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_changed", detail: { stage: b.stage } });
    await alertOrganiser("Website stage changed", `<p>The public website stage was changed to <b>${b.stage}</b>.</p>`);
  } else if ("registrationCloses" in b) {
    const v = b.registrationCloses;
    if (v !== null && (typeof v !== "string" || isNaN(Date.parse(v)))) return NextResponse.json({ error: "Enter a valid date." }, { status: 400 });
    const { error } = await s.db.from("event_settings").upsert({ key: "registration_closes", value: v });
    if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
    await s.db.from("audit_logs").insert({ actor: s.id, action: "registration_close_changed", detail: { closes: v } });
  } else return NextResponse.json({ error: "Bad request" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
