import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
const ROLES = ["super_admin", "event_manager"];
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });
const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const fields = (b: any) => ({ name: text(b.name, 60), description: text(b.description, 300), event_date: typeof b.event_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.event_date) ? b.event_date : null, event_time: text(b.event_time, 30), venue: text(b.venue, 100), note: text(b.note, 300) });

export async function GET(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const { data } = await s.db.from("stages").select("*").order("sort").order("id");
  const { data: cs } = await s.db.from("contestants").select("stage_id").eq("status", "approved").eq("stage_state", "active");
  const count: Record<number, number> = {}; (cs ?? []).forEach((c: any) => { if (c.stage_id) count[c.stage_id] = (count[c.stage_id] ?? 0) + 1; });
  return NextResponse.json({ stages: (data ?? []).map((x: any) => ({ ...x, active_count: count[x.id] ?? 0 })) });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const f = fields(await req.json().catch(() => ({}))); if (!f.name || f.name.length < 2) return err("Enter a stage name.");
  const { data: last } = await s.db.from("stages").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  const { error } = await s.db.from("stages").insert({ ...f, sort: (last?.sort ?? 0) + 1 }); if (error) return err("Could not add the stage.", 500);
  await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_added", detail: { name: f.name } });
  return NextResponse.json({ ok: true });
}
export async function PATCH(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const b = await req.json().catch(() => ({})); if (typeof b.id !== "number") return err("Bad request");
  if (b.move === "up" || b.move === "down") {
    const { data: all } = await s.db.from("stages").select("id").order("sort").order("id");
    const ids = (all ?? []).map((x) => x.id), i = ids.indexOf(b.id), j = b.move === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return NextResponse.json({ ok: true });
    [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let k = 0; k < ids.length; k++) await s.db.from("stages").update({ sort: k + 1 }).eq("id", ids[k]);
  } else {
    const f = fields(b); if (!f.name || f.name.length < 2) return err("Enter a stage name.");
    const { error } = await s.db.from("stages").update(f).eq("id", b.id); if (error) return err("Could not save.", 500);
  }
  await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_updated", detail: { id: b.id } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const { id } = await req.json().catch(() => ({})); if (typeof id !== "number") return err("Bad request");
  const { count } = await s.db.from("contestants").select("id", { count: "exact", head: true }).eq("stage_id", id);
  if ((count ?? 0) > 0) return err("Move the contestants out of this stage before deleting it.");
  await s.db.from("stages").delete().eq("id", id);
  await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_deleted", detail: { id } });
  return NextResponse.json({ ok: true });
}
