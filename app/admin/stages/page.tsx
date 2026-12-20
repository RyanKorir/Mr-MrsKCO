"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const btn = "px-3 py-1.5 text-sm border border-gold/60 text-gold hover:bg-gold hover:text-black disabled:opacity-40";
const input = "w-full border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
type St = { id: number; name: string; description: string | null; event_date: string | null; event_time: string | null; venue: string | null; note: string | null; active_count: number };

export default function Stages() {
  const [token, setToken] = useState<string | null | undefined>(undefined), [list, setList] = useState<St[]>([]), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  const h = (t: string) => ({ Authorization: `Bearer ${t}`, "Content-Type": "application/json" });
  useEffect(() => { sb.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  useEffect(() => { if (token) load(); }, [token]);
  async function load() { const r = await fetch("/api/admin/stages", { headers: h(token!) }); if (!r.ok) return setErr("Your account is not allowed to view this page."); setList((await r.json()).stages); }
  async function call(method: string, body: unknown, ok = "Saved.") {
    setErr(""); setMsg(""); const r = await fetch("/api/admin/stages", { method, headers: h(token!), body: JSON.stringify(body) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setMsg(ok); await load(); }
  }
  const edit = (id: number, k: keyof St, v: string) => setList(list.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  async function add(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = e.currentTarget; const d = Object.fromEntries(new FormData(f)); await call("POST", d, "Stage added."); f.reset(); }

  if (token === undefined) return <main className="p-8">Loading…</main>;
  if (!token) return <main className="mx-auto max-w-md px-6 py-24"><meta name="robots" content="noindex" /><p>Please <a className="text-gold underline" href="/admin">sign in on the admin page</a> first.</p></main>;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <meta name="robots" content="noindex" />
      <div className="flex items-center justify-between"><h1 className="font-display text-2xl text-gold">Competition stages</h1><a href="/admin" className={btn}>Applications</a></div>
      <p className="mt-2 text-sm text-ivory/75">Registration comes first, then these stages in order. When you approve an application, the contestant enters the first stage. Use "Approve for …" on the Applications page to move them on. The names and dates also appear on the "How it works" page.</p>
      {msg && <p role="status" className="mt-3 text-gold">{msg}</p>}{err && <p role="alert" className="mt-3 text-red-300">{err}</p>}
      <ol className="mt-5 grid gap-4">
        {list.map((s, i) => (
          <li key={s.id} className="border border-gold/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-lg text-gold">{i + 1}. {s.name} <span className="text-sm text-ivory/60">· {s.active_count} contestant(s) here</span></p>
              <div className="flex gap-2"><button className={btn} disabled={i === 0} onClick={() => call("PATCH", { id: s.id, move: "up" })} aria-label="Move earlier">↑</button><button className={btn} disabled={i === list.length - 1} onClick={() => call("PATCH", { id: s.id, move: "down" })} aria-label="Move later">↓</button>
                <button className={btn} onClick={() => confirm(`Delete ${s.name}?`) && call("DELETE", { id: s.id }, "Stage deleted.")}>Delete</button></div></div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label>Name<input className={input} value={s.name} onChange={(e) => edit(s.id, "name", e.target.value)} /></label>
              <label>Date<input type="date" className={input} value={s.event_date ?? ""} onChange={(e) => edit(s.id, "event_date", e.target.value)} /></label>
              <label>Time (optional)<input className={input} value={s.event_time ?? ""} placeholder="e.g. 10:00 am" onChange={(e) => edit(s.id, "event_time", e.target.value)} /></label>
              <label>Venue (optional)<input className={input} value={s.venue ?? ""} onChange={(e) => edit(s.id, "venue", e.target.value)} /></label>
              <label className="sm:col-span-2">Public description<input className={input} value={s.description ?? ""} onChange={(e) => edit(s.id, "description", e.target.value)} /></label>
              <label className="sm:col-span-2">Extra line for the message to contestants (optional)<input className={input} value={s.note ?? ""} placeholder="e.g. Bring two outfits and arrive by 9:30 am." onChange={(e) => edit(s.id, "note", e.target.value)} /></label>
            </div>
            <button className={`${btn} mt-3`} onClick={() => call("PATCH", s)}>Save changes</button>
          </li>))}
      </ol>
      <form onSubmit={add} className="mt-8 grid gap-3 border border-gold/30 p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg text-gold sm:col-span-2">Add a stage</h2>
        <label>Name<input name="name" required minLength={2} maxLength={60} className={input} /></label>
        <label>Date (optional)<input name="event_date" type="date" className={input} /></label>
        <label className="sm:col-span-2">Public description (optional)<input name="description" maxLength={300} className={input} /></label>
        <div className="sm:col-span-2"><button className="bg-gold px-5 py-2 font-semibold text-black">Add stage</button></div>
      </form>
    </main>);
}
