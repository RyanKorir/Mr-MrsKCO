import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
export async function POST(req: Request) {
  const s = await requireStaff(req);
  if (!s) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const { id, status } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !["claimed", "verified", "waived"].includes(status)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { error } = await s.db.from("contestants").update({ payment_status: status, ...(status === "verified" ? { payment_verified_by: s.id, payment_verified_at: new Date().toISOString() } : {}) }).eq("id", id);
  if (error) return NextResponse.json({ error: "Update failed" }, { status: 500 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: "payment_" + status, detail: { contestant: id } });
  return NextResponse.json({ ok: true });
}
