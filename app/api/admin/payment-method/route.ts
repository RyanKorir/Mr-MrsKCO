import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { validateMethod, METHOD_LABEL } from "@/lib/payment";
import { alertOrganiser } from "@/lib/email";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can see this." }, { status: 403 });
  const { data } = await s.db.from("event_settings").select("value").eq("key", "payment_method").maybeSingle();
  return NextResponse.json({ method: data?.value ?? null });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can change this." }, { status: 403 });
  const m = validateMethod(await req.json().catch(() => null));
  if (!m) return NextResponse.json({ error: "Check the details: Till or Paybill numbers are 5 to 7 digits, phone numbers must be Kenyan, and a name is required." }, { status: 400 });
  const { error } = await s.db.from("event_settings").upsert({ key: "payment_method", value: m });
  if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: "payment_method_changed", detail: { type: m.type, number: m.number } });
  await alertOrganiser("Payment method changed", `<p>The entry-fee payment destination was changed to <b>${METHOD_LABEL[m.type]} ${m.number}</b> (${m.name}). If you did not do this, secure the Super Admin account immediately.</p>`);
  return NextResponse.json({ ok: true });
}
