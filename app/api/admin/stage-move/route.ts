import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { sendToContestant } from "@/lib/messaging";
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function POST(req: Request) {
  const s = await requireStaff(req); if (!s) return err("Not authorised", 401);
  const { id, action, note } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !["advance", "back", "eliminate", "restore"].includes(action)) return err("Bad request");
  const { data: c } = await s.db.from("contestants").select("status, stage_id, stage_state").eq("id", id).maybeSingle();
  if (!c || c.status !== "approved") return err("Only approved contestants can be moved between stages.");
  const { data: st } = await s.db.from("stages").select("id").order("sort").order("id");
  const ids = (st ?? []).map((x) => x.id), i = c.stage_id ? ids.indexOf(c.stage_id) : -1;
  let patch: Record<string, unknown> = {}, to: number | null = c.stage_id;
  if (action === "advance") { if (c.stage_state !== "active") return err("Restore the contestant first."); if (i + 1 >= ids.length) return err("This contestant is already in the last stage."); to = ids[i + 1]; patch = { stage_id: to }; }
  else if (action === "back") { if (i <= 0) return err("There is no earlier stage."); to = ids[i - 1]; patch = { stage_id: to }; }
  else if (action === "eliminate") patch = { stage_state: "eliminated" };
  else patch = { stage_state: "active" };
  const { error } = await s.db.from("contestants").update(patch).eq("id", id); if (error) return err("Update failed.", 500);
  await s.db.from("contestant_stage_log").insert({ contestant_id: id, from_stage: c.stage_id, to_stage: to, decision: action, note: typeof note === "string" ? note.slice(0, 300) : null, decided_by: s.id });
  await s.db.from("audit_logs").insert({ actor: s.id, action: "stage_" + action, detail: { contestant: id, to } });
  if (action === "advance") await sendToContestant(s.db, id, { key: "stage_selected", by: s.id });
  if (action === "eliminate") await sendToContestant(s.db, id, { key: "stage_not_selected", by: s.id });
  return NextResponse.json({ ok: true });
}
