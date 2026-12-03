import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { alertOrganiser } from "@/lib/email";
export const dynamic = "force-dynamic";
const ROLES = ["super_admin", "event_manager"];

export async function GET(req: Request) {
  const s = await requireStaff(req, ROLES);
  if (!s) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const { data } = await s.db.from("category_fees").select("category, approved_amount_kes, proposed_amount_kes, proposed_at, approved_at").order("category");
  return NextResponse.json({ role: s.role, fees: data ?? [] });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ROLES);
  if (!s) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const { data: row } = await s.db.from("category_fees").select("*").eq("category", String(b.category ?? "")).maybeSingle();
  if (!row) return NextResponse.json({ error: "Unknown category" }, { status: 400 });
  const now = new Date().toISOString(), boss = s.role === "super_admin";
  if (b.action === "propose") {
    const amt = Number(b.amount);
    if (!Number.isInteger(amt) || amt < 0 || amt > 100000) return NextResponse.json({ error: "Enter a whole amount between 0 and 100,000." }, { status: 400 });
    if (boss) await s.db.from("category_fees").update({ approved_amount_kes: amt, approved_by: s.id, approved_at: now, proposed_amount_kes: null, proposed_by: null, proposed_at: null }).eq("category", row.category);
    else {
      await s.db.from("category_fees").update({ proposed_amount_kes: amt, proposed_by: s.id, proposed_at: now }).eq("category", row.category);
      await alertOrganiser("Entry fee awaiting your approval", `<p>A staff member proposed KES ${amt} for <b>${row.category}</b>. Sign in to Admin > Payments to approve or reject it.</p>`);
    }
    await s.db.from("audit_logs").insert({ actor: s.id, action: boss ? "fee_set" : "fee_proposed", detail: { category: row.category, amount: amt } });
  } else if (b.action === "approve" || b.action === "reject") {
    if (!boss) return NextResponse.json({ error: "Only the Super Admin can approve fees." }, { status: 403 });
    if (row.proposed_amount_kes === null) return NextResponse.json({ error: "Nothing is waiting for approval." }, { status: 400 });
    if (b.action === "approve") await s.db.from("category_fees").update({ approved_amount_kes: row.proposed_amount_kes, approved_by: s.id, approved_at: now, proposed_amount_kes: null, proposed_by: null, proposed_at: null }).eq("category", row.category);
    else await s.db.from("category_fees").update({ proposed_amount_kes: null, proposed_by: null, proposed_at: null }).eq("category", row.category);
    await s.db.from("audit_logs").insert({ actor: s.id, action: "fee_" + b.action + "d", detail: { category: row.category, amount: row.proposed_amount_kes } });
  } else return NextResponse.json({ error: "Bad request" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
