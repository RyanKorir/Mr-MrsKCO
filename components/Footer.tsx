"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { EVENT } from "@/lib/event";
import { SPONSORS } from "@/lib/sponsors";

const label = "text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#0a3d2b]/60";
const link = "inline-block py-1 text-[#0a3d2b]/85 underline-offset-4 hover:text-[#0a3d2b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a3d2b]";
const fmt = (p: string) => p.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");

export default function Footer() {
  const path = usePathname(), [voting, setVoting] = useState(false);
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then((j) => setVoting(j.stage === "voting")).catch(() => {}); }, []);
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="mt-16 border-t-[3px] border-gold bg-white text-[#0a3d2b]">
      <div className="mx-auto max-w-5xl px-6">
        <section aria-labelledby="partners" className="py-7 text-center">
          <h2 id="partners" className={label}>Our Partners</h2>
          <ul className="mx-auto mt-4 grid max-w-md grid-cols-3 items-center gap-3 sm:flex sm:max-w-none sm:justify-center sm:gap-12">
            {SPONSORS.map((x) => {
              const img = <img src={x.logo} alt={x.name} loading="lazy" className="h-full w-full object-contain" />;
              return (
                <li key={x.name} className="flex h-11 items-center justify-center sm:h-14 sm:w-36">
                  {x.url ? <a href={x.url} target="_blank" rel="noopener noreferrer sponsored" aria-label={x.name} className="h-full w-full">{img}</a> : img}
                </li>);
            })}
          </ul>
        </section>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[#0a3d2b]/10 py-7 text-sm md:grid-cols-3">
          <nav aria-label="Explore">
            <h2 className={label}>Explore</h2>
            <ul className="mt-2 grid">
              <li><a className={link} href="/about">About</a></li>
              <li><a className={link} href="/how-it-works">How it works</a></li>
              <li><a className={link} href="/fashion-week">Fashion Week</a></li>
              {voting && <li><a className={link} href="/contestants">Contestants</a></li>}
              <li><a className={link} href="/register">Register</a></li>
              <li><a className={link} href="/contact">Contact</a></li>
            </ul>
          </nav>
          <div>
            <h2 className={label}>Inquiries &amp; partnerships</h2>
            <ul className="mt-2 grid">
              {EVENT.phones.map((p) => <li key={p}><a className={`${link} font-semibold`} href={`tel:${p}`}>{fmt(p)}</a></li>)}
              <li><a className={link} href="mailto:info@mrandmrskericho.co.ke">info@mrandmrskericho.co.ke</a></li>
              <li className="py-1 text-[#0a3d2b]/70">@mrandmisskericho</li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h2 className={label}>Organiser</h2>
            <p className="mt-3 font-semibold">Dwell Events Limited</p>
            <p className="mt-1 text-[#0a3d2b]/70">Mr &amp; Miss Kericho 2027<br />Grand Finale · 24 April 2027</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 border-t border-[#0a3d2b]/10 py-4 text-xs text-[#0a3d2b]/60 md:flex-row md:justify-between">
          <p>© 2027 Mr &amp; Miss Kericho. All rights reserved.</p>
          <p className="flex gap-5"><a className={link} href="/privacy">Privacy</a><a className={link} href="/terms">Terms</a></p>
        </div>
      </div>
    </footer>);
}
