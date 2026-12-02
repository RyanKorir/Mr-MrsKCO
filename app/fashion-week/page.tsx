import { adminClient } from "@/lib/supabase-server";
import { thumbUrl } from "@/lib/media";
export const dynamic = "force-dynamic";
export const metadata = { title: "Kericho Fashion Week 2027" };

const safeLink = (s: string) => { try { const u = new URL(s.startsWith("http") ? s : `https://${s}`); return u.protocol === "https:" ? u.toString() : null; } catch { return null; } };

export default async function FashionWeek() {
  const db = adminClient();
  const { data } = await db.from("public_fashion_week").select("id, kind, display_name, bio, links, photo_path, thumb_path").order("display_name");
  const old = (data ?? []).filter((x) => !x.thumb_path && x.photo_path);
  const { data: signed } = old.length ? await db.storage.from("contestant-photos").createSignedUrls(old.map((x) => x.photo_path), 3600) : { data: [] };
  const sig = Object.fromEntries((signed ?? []).map((s) => [s.path, s.signedUrl]));
  const groups = [["designer", "Fashion designers"], ["fashionista", "Fashionistas"]] as const;
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="font-display text-4xl text-gold">Kericho Fashion Week 2027</h1>
      <p className="mt-3 max-w-2xl text-ivory/80">A fusion of culture and elegance. Meet the designers and fashionistas taking part.</p>
      <a href="/fashion-week/apply" className="mt-6 inline-block bg-gold px-7 py-3 font-semibold text-black">Apply to take part</a>
      {groups.map(([kind, title]) => {
        const list = (data ?? []).filter((x) => x.kind === kind);
        return (
          <section key={kind} className="mt-14">
            <h2 className="font-display text-2xl">{title}</h2>
            {list.length === 0 ? <p className="mt-3 text-sm text-ivory/60">Approved {title.toLowerCase()} will appear here.</p> : (
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {list.map((x) => {
                  const img = thumbUrl(x.thumb_path) ?? (x.photo_path ? sig[x.photo_path] : null);
                  const links = (x.links ?? []).map(safeLink).filter(Boolean) as string[];
                  return (
                    <li key={x.id} className="border border-gold/30">
                      {img && <img src={img} alt={x.display_name} loading="lazy" className="aspect-[3/4] w-full object-cover" />}
                      <div className="p-3 text-sm"><p className="font-display text-base">{x.display_name}</p>
                        {x.bio && <p className="mt-1 line-clamp-3 text-ivory/75">{x.bio}</p>}
                        {links[0] && <a href={links[0]} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-block text-gold underline">Visit</a>}</div>
                    </li>);
                })}
              </ul>)}
          </section>);
      })}
    </main>);
}
