"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { EVENT } from "@/lib/event";
import { SPONSORS } from "@/lib/sponsors";

export default function Footer() {
  const path = usePathname(), [voting, setVoting] = useState(false);
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then((j) => setVoting(j.stage === "voting")).catch(() => {}); }, []);
  if (path.startsWith("/admin")) return null;
  const link = "underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a3d2b]";
  return (
    <footer className="mt-16 border-t-4 border-gold bg-white text-[#0a3d2b]">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <h2 className="text-center font-display text-lg tracking-wide md:text-left">Our Partners</h2>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:justify-start">
              {SPONSORS.map((x) => {
                const img = <img src={x.logo} alt={x.name} loading="lazy" className="h-14 w-auto sm:h-16" />;
                return <li key={x.name}>{x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer sponsored" aria-label={x.name}>{img}</a> : img}</li>;
              })}
            </ul>
          </div>
          <div className="text-center md:text-right">
            <h2 className="font-display text-lg tracking-wide">For inquiries and partnerships</h2>
            <p className="mt-3">{EVENT.phones.map((p) => <a key={p} href={`tel:${p}`} className={`block text-xl font-semibold ${link}`}>{p}</a>)}</p>
            <p className="mt-2 text-sm"><a className={link} href="mailto:info@mrandmrskericho.co.ke">info@mrandmrskericho.co.ke</a></p>
            <p className="text-sm">@mrandmisskericho on all social media</p>
          </div>
        </div>
        <nav aria-label="Footer" className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-[#0a3d2b]/15 pt-6 text-sm">
          <a className={link} href="/about">About</a><a className={link} href="/how-it-works">How it works</a>
          {voting && <a className={link} href="/contestants">Contestants</a>}
          <a className={link} href="/register">Register</a><a className={link} href="/privacy">Privacy</a><a className={link} href="/terms">Terms</a>
        </nav>
        <p className="mt-6 text-center text-xs text-[#0a3d2b]/60">© 2027 Mr &amp; Miss Kericho · Organised by Dwell Events Limited. All rights reserved.</p>
      </div>
    </footer>);
}
