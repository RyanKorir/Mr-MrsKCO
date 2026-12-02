import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
// Removes stored photo files that no application row refers to (Super Admin only).
export async function POST(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can do this." }, { status: 401 });
  const [{ data: c }, { data: f }] = await Promise.all([
    s.db.from("contestants").select("photo_path, thumb_path"), s.db.from("fashion_week_applications").select("photo_path, thumb_path")]);
  const used = new Set<string>();
  [...(c ?? []), ...(f ?? [])].forEach((r: any) => { if (r.photo_path) used.add(r.photo_path); if (r.thumb_path) used.add(r.thumb_path); });
  let removed = 0;
  for (const bucket of ["contestant-photos", "contestant-thumbs"]) {
    for (;;) {
      const { data: files } = await s.db.storage.from(bucket).list("", { limit: 1000 });
      const stale = (files ?? []).filter((x) => x.name && !used.has(x.name)).map((x) => x.name);
      if (!stale.length) break;
      const { error } = await s.db.storage.from(bucket).remove(stale);
      if (error) break;
      removed += stale.length;
    }
  }
  await s.db.from("audit_logs").insert({ actor: s.id, action: "photos_cleanup", detail: { removed } });
  return NextResponse.json({ removed });
}
