"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { approvalText } from "@/lib/messages";
import { stageMessage } from "@/lib/stages";
import { render, buildVars } from "@/lib/render";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const input = "w-full border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
const btn = "px-3 py-1.5 text-sm border border-gold/60 text-gold hover:bg-gold hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory";
type C = any;

export default function Admin() {
  const [token, setToken] = useState<string | null>(null), [err, setErr] = useState(""), [data, setData] = useState<{ contestants: C[]; fashionWeek: C[]; groupLink?: string | null; stages?: C[]; templates?: C[]; role?: string } | null>(null);
  const [tab, setTab] = useState<"contestants" | "fashion">("contestants"), [filter, setFilter] = useState("submitted"), [busy, setBusy] = useState(""), [note, setNote] = useState(""), [sent, setSent] = useState<string[]>([]), [stageFilter, setStageFilter] = useState("all");

  useEffect(() => { sb.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  useEffect(() => { if (token) load(); }, [token]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const fd = new FormData(e.currentTarget);
    const { data, error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
    if (error) return setErr("Wrong email or password.");
    setToken(data.session.access_token);
  }
  async function load() {
    const r = await fetch("/api/admin/applications", { headers: { Authorization: `Bearer ${token}` } });
    if (r.status === 401) { setErr("This account is not authorised for the admin area."); await sb.auth.signOut(); setToken(null); return; }
    setData(await r.json());
  }
  async function review(id: string, action: string, table = "contestants") {
    setBusy(id); setErr("");
    const r = await fetch("/api/admin/review", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, action, table }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { if (j.emailed) setNote("Approval email sent automatically."); await load(); }
    setBusy("");
  }
  async function pay(id: string, status: string) {
    setErr("");
    const r = await fetch("/api/admin/payment", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!r.ok) setErr((await r.json()).error); else await load();
  }
  async function cleanup() {
    if (!confirm("Delete photo files that no application uses? This cannot be undone.")) return;
    const r = await fetch("/api/admin/cleanup-photos", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json(); if (!r.ok) setErr(j.error); else setNote(`Removed ${j.removed} unused photo file(s).`);
  }
  async function move(id: string, action: string) {
    setErr(""); setNote("");
    const r = await fetch("/api/admin/stage-move", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setNote("Stage updated."); await load(); }
  }
  const stageWa = (c: C, st: C) => { const t = tpl("stage_selected"); const msg = t ? render(t.body, buildVars(c, { stage: st, groupLink: data?.groupLink })) : stageMessage(c.stage_name || c.full_name.split(" ")[0], st); return `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(msg)}`; };
  async function emailStage(c: C) {
    setBusy("m" + c.id); setErr(""); setNote("");
    const r = await fetch("/api/admin/notify", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, kind: "stage" }) });
    const j = await r.json(); if (r.ok) setNote(`Stage email sent to ${j.to}.`); else setErr(j.error);
    setBusy("");
  }
  async function emailApproval(c: C) {
    setBusy("m" + c.id); setErr(""); setNote("");
    const r = await fetch("/api/admin/notify", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) });
    const j = await r.json();
    if (r.ok) { setSent((x) => [...x, c.id]); setNote(`Approval email sent to ${j.to}.`); } else setErr(j.error);
    setBusy("");
  }
  const list = useMemo(() => (tab === "contestants" ? data?.contestants : data?.fashionWeek)?.filter((x: C) => filter === "all" || x.status === filter).filter((x: C) => tab !== "contestants" || filter !== "approved" || stageFilter === "all" || (stageFilter === "out" ? x.stage_state !== "active" : x.stage_state === "active" && String(x.stage_id) === stageFilter)) ?? [], [data, tab, filter, stageFilter]);
  const count = (s: string) => (tab === "contestants" ? data?.contestants : data?.fashionWeek)?.filter((x: C) => x.status === s).length ?? 0;

  if (!token) return (
    <main className="mx-auto max-w-sm px-6 py-24">
      <meta name="robots" content="noindex" />
      <h1 className="font-display text-2xl text-gold">Staff sign in</h1>
      <form onSubmit={login} className="mt-6 grid gap-4">
        <label>Email<input name="email" type="email" required autoComplete="username" className={input} /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
        {err && <p role="alert" className="text-red-300">{err}</p>}
        <button className="bg-gold px-5 py-2 font-semibold text-black">Sign in</button>
      </form>
    </main>);

  const tpl = (k: string) => data?.templates?.find((t: C) => t.key === k);
  const text = (c: C) => { const t = tpl("approved"); return t ? render(t.body, buildVars(c, { stage: data?.stages?.find((x: C) => x.id === c.stage_id), groupLink: data?.groupLink })) : approvalText({ name: c.stage_name || c.full_name.split(" ")[0], title: c.divisions?.title, no: c.contestant_no, group: data?.groupLink }); };
  const wa = (c: C) => `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text(c))}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <meta name="robots" content="noindex" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-gold">Applications</h1>
        <div className="flex gap-2"><a href="/admin/results" className={btn}>Results</a><a href="/admin/payments" className={btn}>Payments</a><a href="/admin/messages" className={btn}>Messages</a><a href="/admin/stages" className={btn}>Stages</a><a href="/admin/sponsors" className={btn}>Sponsors</a><button className={btn} onClick={cleanup}>Clean up unused photos</button><button className={btn} onClick={async () => { await sb.auth.signOut(); setToken(null); setData(null); }}>Sign out</button></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(["contestants", "fashion"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? "bg-gold !text-black" : ""}`}>{t === "contestants" ? "Contestants" : "Fashion Week"}</button>)}
        <span className="mx-2 border-l border-gold/30" />
        {["submitted", "under_review", "approved", "rejected", "all"].map((s) => <button key={s} onClick={() => setFilter(s)} className={`${btn} ${filter === s ? "bg-gold !text-black" : ""}`}>{s.replace("_", " ")}{s !== "all" ? ` (${count(s)})` : ""}</button>)}
      </div>
      {tab === "contestants" && filter === "approved" && (data?.stages?.length ?? 0) > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span className="text-ivory/70">Stage:</span>
          {[["all", "All"], ...(data?.stages ?? []).map((x: C) => [String(x.id), x.name]), ["out", "Not selected"]].map(([k, l]) => <button key={k} onClick={() => setStageFilter(k)} className={`${btn} ${stageFilter === k ? "bg-gold !text-black" : ""}`}>{l}</button>)}
        </div>)}
      {err && <p role="alert" className="mt-4 text-red-300">{err}</p>}
      {note && <p role="status" className="mt-4 text-gold">{note}</p>}
      {!data && <p className="mt-8 text-ivory/70">Loading…</p>}
      <ul className="mt-6 grid gap-4">
        {list.map((c: C) => (
          <li key={c.id} className="grid gap-4 border border-gold/30 p-4 sm:grid-cols-[120px_1fr]">
            {tab === "contestants" && (c.photo ? <img src={c.photo} alt="" className="h-40 w-full object-cover sm:w-[120px]" /> : <div className="h-40 bg-black/40" />)}
            <div className={tab === "contestants" ? "" : "sm:col-span-2"}>
              <p className="font-display text-lg">{c.full_name}{c.stage_name ? ` (“${c.stage_name}”)` : ""} {c.contestant_no ? <span className="text-gold">#{c.contestant_no}</span> : null} {c.is_test && <span className="ml-2 border border-ivory/40 px-1 text-xs">TEST</span>}</p>
              <p className="text-sm text-ivory/75">{tab === "contestants" ? `${c.divisions?.title} · born ${c.date_of_birth} · ${c.constituency ?? c.town ?? "no area"}${c.ward ? ", " + c.ward : ""}${c.is_minor ? " · UNDER 18" : ""}` : `${c.kind} · ${c.constituency ?? c.location ?? "no area"}${c.ward ? ", " + c.ward : ""}`}</p>
              <p className="mt-1 text-sm">{c.email} · {c.whatsapp ?? c.phone}</p>
              {c.is_minor && <p className="mt-1 text-sm text-gold">Guardian: {c.guardian_name}, {c.guardian_phone} · consent {c.guardian_consent ? "given" : "MISSING"}</p>}
              {c.payment_status && c.payment_status !== "not_required" && (
                <p className="mt-1 text-sm text-gold">Entry fee{c.payment_amount_kes ? ` KES ${c.payment_amount_kes}` : ""}: {c.payment_ref ? `M-Pesa code ${c.payment_ref} · paid from ${c.payment_phone ?? "?"} · ` : ""}{c.payment_status}{c.payment_status === "claimed" && <span className="block text-xs text-ivory/60">Check the code, amount and sender against the M-Pesa statement before you click Payment verified.</span>}
                  {c.payment_status !== "verified" && <button className={`${btn} ml-2`} onClick={() => pay(c.id, "verified")}>Payment verified</button>}
                  {c.payment_status !== "waived" && <button className={`${btn} ml-2`} onClick={() => pay(c.id, "waived")}>Waive fee</button>}</p>)}
              {(c.bio || c.talent) && <p className="mt-2 text-sm text-ivory/85">{c.bio} {c.talent}</p>}
              {tab === "contestants" && c.status === "approved" && (() => {
                const st = data?.stages ?? [], i = st.findIndex((x: C) => x.id === c.stage_id), cur = st[i], nxt = st[i + 1], prv = i > 0 ? st[i - 1] : null;
                return (
                  <div className="mt-3 border-t border-gold/20 pt-3 text-sm">
                    <p>Stage: <b className="text-gold">{cur ? cur.name : "Not placed yet"}</b>{c.stage_state !== "active" && <span className="ml-2 text-red-300">({c.stage_state === "eliminated" ? "not selected" : c.stage_state})</span>}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {c.stage_state === "active" ? (<>
                        {(nxt || (!cur && st[0])) && <button className={btn} onClick={() => move(c.id, "advance")}>Approve for {(nxt ?? st[0]).name}</button>}
                        {prv && <button className={btn} onClick={() => move(c.id, "back")}>Back to {prv.name}</button>}
                        <button className={btn} onClick={() => confirm("Mark this contestant as not selected?") && move(c.id, "eliminate")}>Not selected</button>
                        {cur && <><a className={btn} target="_blank" rel="noopener noreferrer" href={stageWa(c, cur)}>Stage message on WhatsApp</a><button className={btn} disabled={busy === "m" + c.id} onClick={() => emailStage(c)}>Stage message by email</button></>}
                      </>) : <button className={btn} onClick={() => move(c.id, "restore")}>Restore</button>}
                    </div>
                  </div>);
              })()}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="border border-ivory/30 px-2 py-1 text-xs">{c.status.replace("_", " ")}</span>
                <button disabled={busy === c.id} className={btn} onClick={() => review(c.id, "approve", tab === "fashion" ? "fashion_week" : "contestants")}>Approve</button>
                <button disabled={busy === c.id} className={btn} onClick={() => review(c.id, "review", tab === "fashion" ? "fashion_week" : "contestants")}>Under review</button>
                <button disabled={busy === c.id} className={btn} onClick={() => confirm("Reject this application?") && review(c.id, "reject", tab === "fashion" ? "fashion_week" : "contestants")}>Reject</button>
                {tab === "contestants" && <a className={btn} href={`/admin/messages?to=${c.id}`}>Message…</a>}
                {tab === "contestants" && c.status === "approved" && <a className={btn} href={wa(c)} target="_blank" rel="noopener noreferrer">Send approval on WhatsApp</a>}
                {tab === "contestants" && c.status === "approved" && <button disabled={busy === "m" + c.id} className={btn} onClick={() => emailApproval(c)}>{sent.includes(c.id) ? "Email sent ✓ (send again)" : busy === "m" + c.id ? "Sending…" : "Send approval by email"}</button>}
              </div>
            </div>
          </li>))}
        {data && list.length === 0 && <p className="text-ivory/70">Nothing here.</p>}
      </ul>
    </main>);
}
