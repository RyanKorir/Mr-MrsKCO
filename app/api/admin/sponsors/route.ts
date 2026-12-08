import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
const ROLES = ["super_admin", "event_manager"];
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });
const cleanUrl = (v: unknown) => { if (!v || typeof v !== "string" || !v.trim()) return null; try { const u = new URL(v.trim().startsWith("http") ? v.trim() : `https://${v.trim()}`); return u.protocol === "https:" ? u.toString() : undefined; } catch { return undefined; } };

export async function GET(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const { data } = await s.db.from("sponsors").select("id, name, logo_url, link_url, sort, active").order("sort").order("created_at");
  return NextResponse.json({ sponsors: data ?? [] });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const f = await req.formData(); const name = String(f.get("name") ?? "").trim(); const logo = f.get("logo");
  const link = cleanUrl(f.get("link")); if (link === undefined) return err("Enter a valid website address starting with https://");
  if (name.length < 2 || name.length > 60) return err("Enter the sponsor name (2 to 60 characters).");
  if (!(logo instanceof Blob) || logo.size === 0 || logo.size > 1_500_000 || !TYPES[logo.type]) return err("Add a logo image (JPG, PNG or WebP, under 1.5 MB).");
  const path = `${crypto.randomUUID()}.${TYPES[logo.type]}`;
  const up = await s.db.storage.from("sponsor-logos").upload(path, logo, { contentType: logo.type, cacheControl: "31536000" });
  if (up.error) return err("Logo upload failed. Please try again.", 500);
  const { data: last } = await s.db.from("sponsors").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle();
  const logo_url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/sponsor-logos/${path}`;
  const { error } = await s.db.from("sponsors").insert({ name, logo_url, link_url: link, sort: (last?.sort ?? 0) + 1 });
  if (error) { await s.db.storage.from("sponsor-logos").remove([path]); return err("Could not save the sponsor.", 500); }
  await s.db.from("audit_logs").insert({ actor: s.id, action: "sponsor_added", detail: { name } });
  return NextResponse.json({ ok: true });
}
export async function PATCH(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const b = await req.json().catch(() => ({})); if (typeof b.id !== "string") return err("Bad request");
  if (b.move === "up" || b.move === "down") {
    const { data: all } = await s.db.from("sponsors").select("id").order("sort").order("created_at");
    const ids = (all ?? []).map((x) => x.id), i = ids.indexOf(b.id), j = b.move === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return NextResponse.json({ ok: true });
    [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let k = 0; k < ids.length; k++) await s.db.from("sponsors").update({ sort: k + 1 }).eq("id", ids[k]);
  } else {
    const patch: Record<string, unknown> = {};
    if (typeof b.active === "boolean") patch.active = b.active;
    if ("link_url" in b) { const l = cleanUrl(b.link_url); if (l === undefined) return err("Enter a valid website address starting with https://"); patch.link_url = l; }
    if (typeof b.name === "string" && b.name.trim().length >= 2 && b.name.trim().length <= 60) patch.name = b.name.trim();
    if (!Object.keys(patch).length) return err("Nothing to change.");
    const { error } = await s.db.from("sponsors").update(patch).eq("id", b.id); if (error) return err("Update failed.", 500);
  }
  await s.db.from("audit_logs").insert({ actor: s.id, action: "sponsor_updated", detail: { id: b.id } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  const s = await requireStaff(req, ROLES); if (!s) return err("Not authorised", 401);
  const { id } = await req.json().catch(() => ({})); if (typeof id !== "string") return err("Bad request");
  const { data: row } = await s.db.from("sponsors").select("logo_url, name").eq("id", id).maybeSingle();
  await s.db.from("sponsors").delete().eq("id", id);
  const m = row?.logo_url?.match(/\/sponsor-logos\/([^/?]+)$/); if (m) await s.db.storage.from("sponsor-logos").remove([m[1]]);
  await s.db.from("audit_logs").insert({ actor: s.id, action: "sponsor_deleted", detail: { name: row?.name } });
  return NextResponse.json({ ok: true });
}
