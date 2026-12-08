import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase-server";
export async function GET() {
  try {
    const { data } = await adminClient().from("sponsors").select("name, logo_url, link_url").eq("active", true).order("sort").order("created_at");
    return NextResponse.json({ sponsors: data ?? [] }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch { return NextResponse.json({ sponsors: [] }); }
}
