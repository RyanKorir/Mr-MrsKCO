"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const btn = "px-3 py-1.5 text-sm border border-gold/60 text-gold hover:bg-gold hover:text-black disabled:opacity-40";
const input = "border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";
type S = { id: string; name: string; logo_url: string; link_url: string | null; active: boolean };

// Shrinks the logo to at most 600px wide and puts it on white, so it always sits cleanly on the white footer.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 600 / bmp.width);
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("x"))), "image/jpeg", 0.92));
}

export default function Sponsors() {
  const [token, setToken] = useState<string | null | undefined>(undefined), [list, setList] = useState<S[]>([]), [msg, setMsg] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const h = (t: string) => ({ Authorization: `Bearer ${t}`, "Content-Type": "application/json" });
  useEffect(() => { sb.auth.getSession().then(({ data }) => setToken(data.session?.access_token ?? null)); }, []);
  useEffect(() => { if (token) load(); }, [token]);
  async function load() { const r = await fetch("/api/admin/sponsors", { headers: h(token!) }); if (!r.ok) return setErr("Your account is not allowed to view this page."); setList((await r.json()).sponsors); }
  async function call(method: string, body: unknown) {
    setErr(""); setMsg(""); const r = await fetch("/api/admin/sponsors", { method, headers: h(token!), body: JSON.stringify(body) });
    const j = await r.json(); if (!r.ok) setErr(j.error); else { setMsg("Saved. The website updates within a minute."); await load(); }
  }
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true);
    try {
      const form = e.currentTarget, fd = new FormData(form), file = fd.get("logo") as File;
      if (!file?.size) throw new Error("Choose a logo file.");
      fd.set("logo", await shrink(file), "logo.jpg");
      const r = await fetch("/api/admin/sponsors", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      form.reset(); setMsg("Sponsor added. The website updates within a minute."); await load();
    } catch (x: any) { setErr(x.message || "Something went wrong."); }
    setBusy(false);
  }
  if (token === undefined) return <main className="p-8">Loading…</main>;
  if (!token) return <main className="mx-auto max-w-md px-6 py-24"><meta name="robots" content="noindex" /><p>Please <a className="text-gold underline" href="/admin">sign in on the admin page</a> first.</p></main>;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <meta name="robots" content="noindex" />
      <div className="flex items-center justify-between"><h1 className="font-display text-2xl text-gold">Sponsors and partners</h1><a href="/admin" className={btn}>Applications</a></div>
      <p className="mt-2 text-sm text-ivory/75">These appear in the website footer under "Our Partners", in this order. Logos are placed on a white background.</p>
      {msg && <p role="status" className="mt-3 text-gold">{msg}</p>}{err && <p role="alert" className="mt-3 text-red-300">{err}</p>}
      <ul className="mt-5 grid gap-3">
        {list.map((s, i) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 border border-gold/30 p-3">
            <img src={s.logo_url} alt={s.name} className="h-12 w-28 bg-white object-contain p-1" />
            <div className="min-w-0 flex-1"><p className="font-semibold">{s.name}{!s.active && <span className="ml-2 text-xs text-ivory/60">(hidden)</span>}</p><p className="truncate text-xs text-ivory/60">{s.link_url ?? "No website link"}</p></div>
            <div className="flex flex-wrap gap-2">
              <button className={btn} disabled={i === 0} onClick={() => call("PATCH", { id: s.id, move: "up" })} aria-label={`Move ${s.name} earlier`}>↑</button>
              <button className={btn} disabled={i === list.length - 1} onClick={() => call("PATCH", { id: s.id, move: "down" })} aria-label={`Move ${s.name} later`}>↓</button>
              <button className={btn} onClick={() => call("PATCH", { id: s.id, active: !s.active })}>{s.active ? "Hide" : "Show"}</button>
              <button className={btn} onClick={() => { const v = prompt("Website address (https://…). Leave empty for none.", s.link_url ?? ""); if (v !== null) call("PATCH", { id: s.id, link_url: v }); }}>Link</button>
              <button className={btn} onClick={() => confirm(`Delete ${s.name}?`) && call("DELETE", { id: s.id })}>Delete</button>
            </div>
          </li>))}
        {list.length === 0 && <p className="text-ivory/70">No sponsors yet.</p>}
      </ul>
      <form onSubmit={add} className="mt-8 grid gap-3 border border-gold/30 p-4 sm:grid-cols-2">
        <h2 className="font-display text-lg text-gold sm:col-span-2">Add a sponsor</h2>
        <label>Name<input name="name" required minLength={2} maxLength={60} className={`${input} w-full`} /></label>
        <label>Website (optional)<input name="link" placeholder="https://" className={`${input} w-full`} /></label>
        <label className="sm:col-span-2">Logo (JPG, PNG or WebP)<input name="logo" type="file" accept="image/png,image/jpeg,image/webp" required className={`${input} w-full`} /></label>
        <div className="sm:col-span-2"><button disabled={busy} className="bg-gold px-5 py-2 font-semibold text-black disabled:opacity-60">{busy ? "Adding…" : "Add sponsor"}</button></div>
      </form>
    </main>);
}
