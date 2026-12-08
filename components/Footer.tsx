"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { EVENT } from "@/lib/event";
import { SPONSORS } from "@/lib/sponsors";

type P = { name: string; logo_url: string; link_url: string | null };
const label = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#0a3d2b]/60";
const link = "inline-block py-1 text-[#0a3d2b]/85 underline-offset-4 hover:text-[#0a3d2b] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a3d2b]";
const fmt = (p: string) => p.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");

export default function Footer() {
  const path = usePathname(), [voting, setVoting] = useState(false);
  const [partners, setPartners] = useState<P[]>(SPONSORS.map((s) => ({ name: s.name, logo_url: s.logo, link_url: s.url ?? null })));
  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then((j) => setVoting(j.stage === "voting")).catch(() => {});
    fetch("/api/sponsors").then((r) => r.json()).then((j) => { if (j.sponsors?.length) setPartners(j.sponsors); }).catch(() => {});
  }, []);
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="mt-12 overflow-x-clip border-t-[3px] border-gold bg-white text-[#0a3d2b]">
      <div className="mx-auto max-w-5xl px-5">
        <section aria-labelledby="partners" className="py-5 text-center">
          <h2 id="partners" className={label}>Our Partners</h2>
          <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 sm:gap-x-10">
            {partners.map((x) => {
              const img = <img src={x.logo_url} alt={x.name} loading="lazy" className="h-full w-full object-contain" />;
              return (
                <li key={x.name} className="flex h-10 w-[5.25rem] items-center justify-center sm:h-12 sm:w-32">
                  {x.link_url ? <a href={x.link_url} target="_blank" rel="noopener noreferrer sponsored" aria-label={x.name} className="h-full w-full">{img}</a> : img}
                </li>);
            })}
          </ul>
        </section>

        <div className="grid gap-4 border-t border-[#0a3d2b]/10 py-4 text-sm md:grid-cols-3 md:gap-8">
          <nav aria-label="Explore" className="min-w-0">
            <h2 className={label}>Explore</h2>
            <ul className="mt-1 flex flex-wrap gap-x-4">
              <li><a className={link} href="/about">About</a></li><li><a className={link} href="/how-it-works">How it works</a></li>
              <li><a className={link} href="/fashion-week">Fashion Week</a></li>
              {voting && <li><a className={link} href="/contestants">Contestants</a></li>}
              <li><a className={link} href="/register">Register</a></li><li><a className={link} href="/contact">Contact</a></li>
            </ul>
          </nav>
          <div className="min-w-0">
            <h2 className={label}>Inquiries &amp; partnerships</h2>
            <ul className="mt-1 flex flex-wrap gap-x-4">
              {EVENT.phones.map((p) => <li key={p}><a className={`${link} font-semibold`} href={`tel:${p}`}>{fmt(p)}</a></li>)}
              <li className="min-w-0"><a className={`${link} break-all`} href="mailto:info@mrandmrskericho.co.ke">info@mrandmrskericho.co.ke</a></li>
              <li className="py-1 text-[#0a3d2b]/70">@mrandmisskericho</li>
            </ul>
          </div>
          <div className="min-w-0">
            <h2 className={label}>Organiser</h2>
            <p className="mt-1 py-1"><b>Dwell Events Limited</b> · Mr &amp; Miss Kericho 2027 · Grand Finale 24 April 2027</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-0.5 border-t border-[#0a3d2b]/10 py-3 text-xs text-[#0a3d2b]/60 sm:flex-row sm:justify-between">
          <p>© 2027 Mr &amp; Miss Kericho. All rights reserved.</p>
          <p className="flex gap-5"><a className={link} href="/privacy">Privacy</a><a className={link} href="/terms">Terms</a></p>
        </div>
      </div>
    </footer>);
}
