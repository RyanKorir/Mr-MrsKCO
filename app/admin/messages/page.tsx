"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { PLACEHOLDERS, SAMPLE, buildVars, render } from "@/lib/render";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const btn = "px-3 py-1.5 text-sm border border-gold/60 text-gold hover:bg-gold hover:text-black disabled:opacity-40";
const input = "w-full border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
type C = any;

export default function Messages() {
  const [token, setToken] = useState<string | null | undefined>(undefined), [data, setData] = useState<C | null>(null), [tab, setTab] = useState<"send" | "templates">("send");
  const [msg, setMsg] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [log, setLog] = useState<C[]>([]);
  // send tab
  const [status, setStatus] = useState("approved"), [stageF, setStageF] = useState("all"), [catF, setCatF] = useState("all"), [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set()), [mode, setMode] = useState<"template" | "custom">("template"), [key, setKey] = useState("approved");
  const [subject, setSubject] = useState(""), [body, setBody] = useState(""), [progress, setProgress] = useState("");
  // templates tab
  const [drafts, setDrafts] = useState<Record<string, C>>({});
  const h = (t: string) => ({ Authorization: `Bearer ${t}`, "Content-Type": "application/json" });

  useEffect(() => { sb.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  useEffect(() => { if (token) { load(); loadLog(); } }, [token]);
  async function load() {
    const r = await fetch("/api/admin/applications", { headers: h(token!) }); if (!r.ok) return setErr("Your account is not allowed to view this page.");
    const j = await r.json(); setData(j);
    const to = new URLSearchParams(location.search).get("to"); if (to) { const c = j.contestants.find((x: C) => x.id === to); if (c) { setStatus("all"); setSel(new Set([to])); } }
  }
  async function loadLog() { const r = await fetch("/api/admin/messages", { headers: h(token!) }); if (r.ok) setLog((await r.json()).log); }

  const tpls: C[] = data?.templates ?? [], stages: C[] = data?.stages ?? [], boss = data?.role === "super_admin";
  const cats = useMemo(() => [...new Set((data?.contestants ?? []).map((c: C) => c.divisions?.title).filter(Boolean))] as string[], [data]);
  const list: C[] = useMemo(() => (data?.contestants ?? []).filter((c: C) =>
    (status === "all" || c.status === status) && (stageF === "all" || String(c.stage_id) === stageF) && (catF === "all" || c.divisions?.title === catF) &&
    (!q || (c.full_name + " " + (c.stage_name ?? "") + " " + c.email).toLowerCase().includes(q.toLowerCase()))), [data, status, stageF, catF, q]);
  const chosen = list.filter((c) => sel.has(c.id));
  const tpl = tpls.find((t) => t.key === key);
  const subj = mode === "template" ? tpl?.subject ?? "" : subject, text = mode === "template" ? tpl?.body ?? "" : body;
  const varsFor = (c?: C) => c ? buildVars(c, { stage: stages.find((s) => s.id === c.stage_id), groupLink: data?.groupLink }) : SAMPLE;
  const toggle = (id: string) => setSel((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function send() {
    if (!chosen.length) return setErr("Choose at least one recipient.");
    if (!confirm(`Send this email to ${chosen.length} ${chosen.length === 1 ? "person" : "people"}? This cannot be undone.`)) return;
    setErr(""); setMsg(""); setBusy(true);
    const batch = `b${Date.now()}`; let sent = 0, failed = 0; const ids = chosen.map((c) => c.id);
    for (let i = 0; i < ids.length; i += 20) {
      setProgress(`Sending… ${Math.min(i + 20, ids.length)} of ${ids.length}`);
      const r = await fetch("/api/admin/messages", { method: "POST", headers: h(token!), body: JSON.stringify({ ids: ids.slice(i, i + 20), key: mode === "template" ? key : undefined, subject, body, batch }) });
      const j = await r.json(); if (!r.ok) { setErr(j.error); break; } sent += j.sent; failed += j.failed;
    }
    setProgress(""); setBusy(false); setMsg(`Done: ${sent} sent${failed ? `, ${failed} failed` : ""}.`); loadLog();
  }
  async function saveTemplate(t: C) {
    setErr(""); setMsg(""); const d = drafts[t.key] ?? t;
    const r = await fetch("/api/admin/templates", { method: "PATCH", headers: h(token!), body: JSON.stringify({ key: t.key, subject: d.subject, body: d.body, auto_send: d.auto_send }) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setMsg("Template saved."); setDrafts((p) => { const n = { ...p }; delete n[t.key]; return n; }); await load(); }
  }

  if (token === undefined) return <main className="p-8">Loading…</main>;
  if (!token) return <main className="mx-auto max-w-md px-6 py-24"><meta name="robots" content="noindex" /><p>Please <a className="text-gold underline" href="/admin">sign in on the admin page</a> first.</p></main>;
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <meta name="robots" content="noindex" />
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="font-display text-2xl text-gold">Messages</h1><a href="/admin" className={btn}>Applications</a></div>
      <div className="mt-4 flex gap-2">{(["send", "templates"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? "bg-gold !text-black" : ""}`}>{t === "send" ? "Send a message" : "Templates and automatic messages"}</button>)}</div>
      {msg && <p role="status" className="mt-3 text-gold">{msg}</p>}{err && <p role="alert" className="mt-3 text-red-300">{err}</p>}

      {tab === "send" && data && (<>
        <section className="mt-5 border border-gold/30 p-4">
          <h2 className="font-display text-lg text-gold">1. Who should get it?</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-4">
            <label className="text-sm">Application status<select className={input} value={status} onChange={(e) => setStatus(e.target.value)}>{["all", "submitted", "under_review", "approved", "rejected"].map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></label>
            <label className="text-sm">Stage<select className={input} value={stageF} onChange={(e) => setStageF(e.target.value)}><option value="all">All</option>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="text-sm">Category<select className={input} value={catF} onChange={(e) => setCatF(e.target.value)}><option value="all">All</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="text-sm">Search<input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or email" /></label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span>{list.length} match, {chosen.length} chosen</span>
            <button className={btn} onClick={() => setSel(new Set(list.map((c) => c.id)))}>Choose all shown</button><button className={btn} onClick={() => setSel(new Set())}>Clear</button></div>
          <ul className="mt-3 max-h-64 overflow-y-auto border border-gold/20">{list.map((c) => (
            <li key={c.id} className="flex items-center gap-3 border-b border-gold/10 px-3 py-2 text-sm"><input type="checkbox" checked={sel.has(c.id)} onChange={() => toggle(c.id)} aria-label={`Choose ${c.full_name}`} />
              <span className="flex-1">{c.full_name} <span className="text-ivory/60">· {c.divisions?.title} · {c.status.replace("_", " ")}{c.contestant_no ? ` · #${c.contestant_no}` : ""}</span></span></li>))}
            {list.length === 0 && <li className="p-3 text-sm text-ivory/60">No one matches these filters.</li>}</ul>
        </section>

        <section className="mt-5 border border-gold/30 p-4">
          <h2 className="font-display text-lg text-gold">2. What should it say?</h2>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <label><input type="radio" checked={mode === "template"} onChange={() => setMode("template")} /> Use a saved template</label>
            <label><input type="radio" checked={mode === "custom"} onChange={() => setMode("custom")} /> Write my own</label></div>
          {mode === "template" ? (
            <select className={`${input} mt-3`} value={key} onChange={(e) => setKey(e.target.value)} aria-label="Template">{tpls.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}</select>
          ) : (<div className="mt-3 grid gap-3">
            <label className="text-sm">Subject<input className={input} value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} /></label>
            <label className="text-sm">Message<textarea className={input} rows={6} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} /></label>
            <p className="text-xs text-ivory/60">Insert: {PLACEHOLDERS.map(([k]) => <button key={k} type="button" className="mr-2 underline" onClick={() => setBody(body + `{${k}}`)}>{`{${k}}`}</button>)}</p></div>)}
          <div className="mt-4 border border-gold/20 p-3 text-sm"><p className="text-xs uppercase tracking-widest text-ivory/60">Preview {chosen[0] ? `for ${chosen[0].full_name}` : "(sample)"}</p>
            <p className="mt-1 font-semibold">{render(subj, varsFor(chosen[0]))}</p><p className="mt-2 whitespace-pre-line text-ivory/85">{render(text, varsFor(chosen[0]))}</p></div>
        </section>

        <section className="mt-5 border border-gold/30 p-4">
          <h2 className="font-display text-lg text-gold">3. Send</h2>
          <div className="mt-3 flex flex-wrap items-center gap-3"><button className="bg-gold px-5 py-2 font-semibold text-black disabled:opacity-50" disabled={busy || !chosen.length || !subj || !text} onClick={send}>Send email to {chosen.length}</button>{progress && <span className="text-sm text-gold">{progress}</span>}</div>
          <p className="mt-2 text-xs text-ivory/60">Each person gets their own email (nobody sees anyone else's address). Email goes to the address on the application. For contestants under 18 that is usually a parent.</p>
          {chosen.length > 0 && <details className="mt-4"><summary className="cursor-pointer text-sm text-gold">Prefer WhatsApp? Open one chat per person</summary>
            <ul className="mt-2 grid gap-1 text-sm">{chosen.map((c) => <li key={c.id}><a className="underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(render(text, varsFor(c)))}`}>{c.full_name}</a></li>)}</ul></details>}
        </section>

        <section className="mt-5"><h2 className="font-display text-lg text-gold">Recently sent</h2>
          <ul className="mt-2 grid gap-1 text-xs text-ivory/75">{log.map((l) => <li key={l.id}>{new Date(l.sent_at).toLocaleString("en-KE")} · {l.contestants?.full_name ?? "(deleted)"} · {l.subject} · <span className={l.status === "sent" ? "text-gold" : "text-red-300"}>{l.status}</span></li>)}{log.length === 0 && <li>Nothing sent yet.</li>}</ul></section>
      </>)}

      {tab === "templates" && (
        <section className="mt-5 grid gap-5">
          <p className="text-sm text-ivory/75">Edit the wording of the messages the site sends. Use placeholders such as <code>{"{name}"}</code>; they are replaced with each person's details. {boss ? "As Super Admin you can switch automatic sending on or off." : "Only the Super Admin can switch automatic sending on or off."}</p>
          <p className="text-xs text-ivory/60">Available: {PLACEHOLDERS.map(([k, d]) => `{${k}} = ${d}`).join(" · ")}</p>
          {tpls.map((t) => { const d = drafts[t.key] ?? t; const set = (p: C) => setDrafts({ ...drafts, [t.key]: { ...d, ...p } });
            return (
              <div key={t.key} className="border border-gold/30 p-4">
                <p className="font-display text-lg text-gold">{t.name}</p>
                <label className="mt-3 block text-sm">Subject<input className={input} value={d.subject} maxLength={150} onChange={(e) => set({ subject: e.target.value })} /></label>
                <label className="mt-3 block text-sm">Message<textarea className={input} rows={7} maxLength={2000} value={d.body} onChange={(e) => set({ body: e.target.value })} /></label>
                <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={d.auto_send} disabled={!boss} onChange={(e) => set({ auto_send: e.target.checked })} /> Send automatically when this happens{!boss && " (Super Admin only)"}</label>
                <div className="mt-3 border border-gold/20 p-3 text-sm"><p className="text-xs uppercase tracking-widest text-ivory/60">Preview with sample details</p><p className="mt-1 font-semibold">{render(d.subject, SAMPLE)}</p><p className="mt-1 whitespace-pre-line text-ivory/85">{render(d.body, SAMPLE)}</p></div>
                <button className={`${btn} mt-3`} onClick={() => saveTemplate(t)}>Save template</button>
              </div>); })}
        </section>)}
    </main>);
}
