"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { instructions, METHOD_LABEL, type Method } from "@/lib/payment";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const btn = "px-3 py-1.5 text-sm border border-gold/60 text-gold hover:bg-gold hover:text-black disabled:opacity-40";
const input = "border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
type Fee = { category: string; approved_amount_kes: number | null; proposed_amount_kes: number | null };

export default function Payments() {
  const [token, setToken] = useState<string | null | undefined>(undefined), [role, setRole] = useState(""), [fees, setFees] = useState<Fee[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({}), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  const [m, setM] = useState<Partial<Method>>({ type: "till" }), [hasMethod, setHasMethod] = useState(false), [stage, setStage] = useState("registration"), [closes, setCloses] = useState(""), [wa, setWa] = useState("");
  const h = (t: string) => ({ Authorization: `Bearer ${t}`, "Content-Type": "application/json" });

  useEffect(() => { sb.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  useEffect(() => { if (token) load(); }, [token]);
  async function load() {
    const r = await fetch("/api/admin/fees", { headers: h(token!) });
    if (!r.ok) return setErr("Your account is not allowed to view this page.");
    const j = await r.json(); setRole(j.role); setFees(j.fees);
    if (j.role === "super_admin") { const pm = await (await fetch("/api/admin/payment-method", { headers: h(token!) })).json(); if (pm.method) { setM(pm.method); setHasMethod(true); } const st = await (await fetch("/api/admin/site-stage", { headers: h(token!) })).json(); if (st.stage) setStage(st.stage); if (st.registrationCloses) setCloses(String(st.registrationCloses).slice(0, 10)); const w = await (await fetch("/api/admin/whatsapp-link", { headers: h(token!) })).json(); setWa(w.link ?? ""); }
  }
  async function act(action: string, category: string, amount?: number) {
    setErr(""); setMsg("");
    const r = await fetch("/api/admin/fees", { method: "POST", headers: h(token!), body: JSON.stringify({ action, category, amount }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setMsg(action === "propose" && role !== "super_admin" ? "Sent to the Super Admin for approval." : "Saved."); await load(); }
  }
  async function changeStage(next: string) {
    if (!confirm(next === "voting" ? "Show the Contestants, Vote and Results pages to the public?" : "Hide the Contestants, Vote and Results pages and show registration only?")) return;
    setErr(""); setMsg("");
    const r = await fetch("/api/admin/site-stage", { method: "POST", headers: h(token!), body: JSON.stringify({ stage: next }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setStage(next); setMsg("Website stage saved."); }
  }
  async function saveWa(clear = false) {
    setErr(""); setMsg("");
    const r = await fetch("/api/admin/whatsapp-link", { method: "POST", headers: h(token!), body: JSON.stringify({ link: clear ? null : wa }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setWa(j.link ?? ""); setMsg(j.link ? "WhatsApp link saved." : "WhatsApp link removed."); }
  }
  async function saveCloses() {
    setErr(""); setMsg("");
    const r = await fetch("/api/admin/site-stage", { method: "POST", headers: h(token!), body: JSON.stringify({ registrationCloses: closes ? `${closes}T23:59:59+03:00` : null }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else setMsg(closes ? "Registration will close at the end of that day (East Africa time)." : "Registration has no closing date.");
  }
  async function saveMethod(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    if (hasMethod && !confirm("You are changing where applicants send money. Are you sure?")) return;
    const r = await fetch("/api/admin/payment-method", { method: "POST", headers: h(token!), body: JSON.stringify(m) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setMsg("Payment method saved."); setHasMethod(true); }
  }

  if (token === undefined) return <main className="p-8">Loading…</main>;
  if (!token) return <main className="mx-auto max-w-md px-6 py-24"><meta name="robots" content="noindex" /><p>Please <a className="text-gold underline" href="/admin">sign in on the admin page</a> first.</p></main>;
  const boss = role === "super_admin";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <meta name="robots" content="noindex" />
      <div className="flex items-center justify-between"><h1 className="font-display text-2xl text-gold">Entry fees</h1><a href="/admin" className={btn}>Applications</a></div>
      <p className="mt-2 text-sm text-ivory/75">A category with no approved fee (or KES 0) is free. {boss ? "You can set fees directly or approve staff proposals." : "Your proposed amounts take effect only after the Super Admin approves them."}</p>
      {msg && <p role="status" className="mt-3 text-gold">{msg}</p>}{err && <p role="alert" className="mt-3 text-red-300">{err}</p>}
      <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-gold"><tr><th className="p-2">Category</th><th>Approved</th><th>Waiting for approval</th><th>{boss ? "Set / propose" : "Propose a new amount"}</th></tr></thead>
        <tbody>{fees.map((f) => (
          <tr key={f.category} className="border-t border-gold/20 align-top">
            <td className="p-2">{f.category}</td>
            <td>{f.approved_amount_kes === null ? "Free (not set)" : f.approved_amount_kes === 0 ? "Free" : `KES ${f.approved_amount_kes}`}</td>
            <td>{f.proposed_amount_kes === null ? "–" : <span>KES {f.proposed_amount_kes}{boss && <><button className={`${btn} ml-2`} onClick={() => act("approve", f.category)}>Approve</button><button className={`${btn} ml-1`} onClick={() => act("reject", f.category)}>Reject</button></>}</span>}</td>
            <td><div className="flex gap-2"><input type="number" min={0} max={100000} step={1} aria-label={`Amount for ${f.category}`} value={draft[f.category] ?? ""} onChange={(e) => setDraft({ ...draft, [f.category]: e.target.value })} className={`${input} w-28`} />
              <button className={btn} disabled={draft[f.category] === undefined || draft[f.category] === ""} onClick={() => { act("propose", f.category, Number(draft[f.category])); setDraft({ ...draft, [f.category]: "" }); }}>{boss ? "Set" : "Propose"}</button></div></td>
          </tr>))}</tbody></table></div>

      {boss && (
        <section className="mt-12 border border-gold/30 p-4">
          <h2 className="font-display text-xl text-gold">Where applicants pay (Super Admin only)</h2>
          <p className="mt-1 text-sm text-ivory/75">Only you can see and change this. Every change is logged and emailed to the organiser address.</p>
          <form onSubmit={saveMethod} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">Method<select className={`${input} w-full`} value={m.type} onChange={(e) => setM({ ...m, type: e.target.value as Method["type"] })}>{Object.entries(METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label>{m.type === "till" ? "Till number" : m.type === "paybill" ? "Paybill business number" : "Phone number"}<input className={`${input} w-full`} required value={m.number ?? ""} onChange={(e) => setM({ ...m, number: e.target.value })} /></label>
            <label>Name shown to applicants<input className={`${input} w-full`} required value={m.name ?? ""} onChange={(e) => setM({ ...m, name: e.target.value })} placeholder="e.g. Dwell Events Limited" /></label>
            {m.type === "paybill" && <label>Account number rule<input className={`${input} w-full`} value={m.account ?? ""} onChange={(e) => setM({ ...m, account: e.target.value })} placeholder="e.g. your full name" /></label>}
            <label className="sm:col-span-2">Extra note (optional)<input className={`${input} w-full`} maxLength={200} value={m.notes ?? ""} onChange={(e) => setM({ ...m, notes: e.target.value })} /></label>
            <div className="sm:col-span-2"><button className="bg-gold px-5 py-2 font-semibold text-black">Save payment method</button></div>
          </form>
          {m.number && m.name && <p className="mt-4 whitespace-pre-line border-t border-gold/20 pt-3 text-sm text-ivory/80"><b className="text-gold">Applicants will see:</b> {instructions(m as Method, 500)}</p>}
        </section>)}
      {boss && (
        <section className="mt-8 border border-gold/30 p-4">
          <h2 className="font-display text-xl text-gold">Website stage (Super Admin only)</h2>
          <p className="mt-1 text-sm text-ivory/75">Registration stage shows registration only. Voting stage also shows the Contestants, Vote and Results pages. Votes are still limited by each category's voting dates.</p>
          <select aria-label="Website stage" className={`${input} mt-3`} value={stage} onChange={(e) => changeStage(e.target.value)}>
            <option value="registration">Registration (current)</option>
            <option value="voting">Voting open to the public</option>
          </select>
          <div className="mt-5 border-t border-gold/20 pt-4">
            <label className="text-sm">Registration closes at the end of this day
              <input type="date" value={closes} onChange={(e) => setCloses(e.target.value)} className={`${input} ml-3`} /></label>
            <button type="button" className={`${btn} ml-3`} onClick={saveCloses}>Save closing date</button>
            <p className="mt-2 text-xs text-ivory/60">Leave empty for no closing date. After the closing date the form shows "Registration has closed".</p>
          </div>
        </section>)}
      {boss && (
        <section className="mt-8 border border-gold/30 p-4">
          <h2 className="font-display text-xl text-gold">WhatsApp group link (Super Admin only)</h2>
          <p className="mt-1 text-sm text-ivory/75">Shown only after someone submits an application, and added to approval messages. It is never on a public page.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input aria-label="WhatsApp group link" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="https://chat.whatsapp.com/…" className={`${input} min-w-0 flex-1`} />
            <button type="button" className={btn} onClick={() => saveWa()}>Save</button>
            <button type="button" className={btn} onClick={() => saveWa(true)}>Remove</button>
          </div>
          <p className="mt-4 text-sm text-gold">Do these in WhatsApp (Group info → Group settings):</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-ivory/80">
            <li>Turn on <b>Approve new participants</b>, so you review every join request.</li>
            <li>Set <b>Send messages</b> and <b>Edit group settings</b> to admins only if it is an announcement group.</li>
            <li>Turn on <b>Two-step verification</b> on every admin's phone.</li>
            <li>Pin a rules message. Do not @mention members in announcements, because it shows their phone numbers.</li>
            <li>If spam appears, <b>Reset invite link</b>, then paste the new link here.</li>
          </ul>
        </section>)}
    </main>);
}
