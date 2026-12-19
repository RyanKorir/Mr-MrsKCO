import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { cleanGroupLink, getGroupLink } from "@/lib/community";
import { alertOrganiser } from "@/lib/email";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can see this." }, { status: 403 });
  return NextResponse.json({ link: await getGroupLink() });
}
export async function POST(req: Request) {
  const s = await requireStaff(req, ["super_admin"]);
  if (!s) return NextResponse.json({ error: "Only the Super Admin can change this." }, { status: 403 });
  const { link } = await req.json().catch(() => ({}));
  const clean = cleanGroupLink(link ?? null);
  if (clean === undefined) return NextResponse.json({ error: "Enter a WhatsApp group invite link (https://chat.whatsapp.com/…) or a channel link." }, { status: 400 });
  const { error } = await s.db.from("event_settings").upsert({ key: "whatsapp_group_link", value: clean });
  if (error) return NextResponse.json({ error: "Could not save." }, { status: 500 });
  await s.db.from("audit_logs").insert({ actor: s.id, action: "whatsapp_link_changed", detail: { set: !!clean } });
  await alertOrganiser("WhatsApp group link changed", `<p>The WhatsApp group link shown to applicants was ${clean ? "changed" : "removed"}.</p>`);
  return NextResponse.json({ ok: true, link: clean });
}
