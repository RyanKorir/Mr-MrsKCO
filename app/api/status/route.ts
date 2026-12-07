import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
import { adminClient } from "@/lib/supabase-server";
import { getStage } from "@/lib/stage";
export const dynamic = "force-dynamic";
export async function GET() {
  try { const s = await getSettings();
    const { count } = await adminClient().from("divisions").select("id", { count: "exact", head: true }).eq("results_published", true).lt("voting_closes", new Date().toISOString());
    const db = adminClient();
    const [{ data: divs }, { data: cf }, { data: pm }] = await Promise.all([
      db.from("divisions").select("slug, category"), db.from("category_fees").select("category, approved_amount_kes"),
      db.from("event_settings").select("value").eq("key", "payment_method").maybeSingle()]);
    const byCat = Object.fromEntries((cf ?? []).map((r: any) => [r.category, r.approved_amount_kes ?? 0]));
    const fees: Record<string, number> = {};
    (divs ?? []).forEach((d: any) => { if (byCat[d.category] > 0) fees[d.slug] = byCat[d.category]; });
    return NextResponse.json({ stage: await getStage(), open: s.open, phase: s.phase, opens: s.opens, closes: s.closes, resultsOut: (count ?? 0) > 0, fees, method: pm?.value ?? null }); }
  catch { return NextResponse.json({ open: true }); } // the register route still enforces the real rule
}
