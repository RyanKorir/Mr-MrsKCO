"use client";
import { useEffect, useState } from "react";
import Countdown from "@/components/Countdown";
import LocationFields from "@/components/LocationFields";
import { instructions, type Method } from "@/lib/payment";
import { compressImage } from "@/lib/image";

const DIVS = [
  ["little-stars-mr", "Mr Little Stars (5–10)"], ["little-stars-miss", "Miss Little Stars (5–10)"],
  ["teen-mr", "Mr Teen (11–17)"], ["teen-miss", "Miss Teen (11–17)"],
  ["kericho-mr", "Mr Kericho (18–26)"], ["kericho-miss", "Miss Kericho (18–26)"],
  ["curvy-miss", "Miss Curvy (18–26)"], ["bodybuilding-mr", "Mr Body Building (18–26)"],
  ["limitless-mr", "Mr Limitless (PWD)"], ["limitless-miss", "Miss Limitless (PWD)"],
];
const input = "w-full border border-gold/40 bg-black/40 px-3 py-2 text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

export default function Register() {
  const [gender, setGender] = useState(""), [div, setDiv] = useState(""), [group, setGroup] = useState(""), [status, setStatus] = useState<{ open: boolean; phase?: string; opens?: string; closes?: string | null; fees?: Record<string, number>; method?: Method | null }>({ open: true }), [dob, setDob] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [ref, setRef] = useState("");
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => {}); }, []);
  const shown = DIVS.filter(([v]) => !gender || (gender === "male" ? v.endsWith("-mr") : v.endsWith("-miss")));
  const fee = status.fees?.[div] ?? 0;
  const minor = dob ? (Date.now() - new Date(dob).getTime()) / 31557600000 < 18 : false;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const file = fd.get("photo") as File;
      if (!file || !file.size) throw new Error("Add a photo.");
      fd.set("photo", await compressImage(file), "photo.jpg");
      fd.set("thumb", await compressImage(file, 480, 0.75), "thumb.jpg");
      const r = await fetch("/api/register", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRef(j.reference); setGroup(j.groupLink ?? "");
    } catch (x: any) { setErr(x.message || "Something went wrong. Please try again."); }
    setBusy(false);
  }

  if (ref) return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-3xl text-gold">Application received</h1>
      <p className="mt-4">Your registration code is <b className="text-gold">{ref}</b>.</p>
      <button type="button" className="mt-3 border border-gold/60 px-3 py-1.5 text-sm text-gold" onClick={() => navigator.clipboard?.writeText(ref)}>Copy code</button>
      <p className="mt-6 text-ivory/80">Keep this code safe and quote it if you contact the organisers. They will review your application and contact you on WhatsApp or email.</p>
      {group && (
        <div className="mt-8 border border-gold/40 p-4 text-left">
          <p className="font-display text-lg text-gold">Join the contestants' WhatsApp group</p>
          <p className="mt-1 text-sm text-ivory/80">For announcements and updates. Parents or guardians should join for contestants under 18. The group admins approve every request to join, so please use your real name.</p>
          <a href={group} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-block bg-gold px-5 py-2 font-semibold text-black">Request to join</a>
        </div>)}
    </main>);

  if (!status.open) return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-6 px-6 py-24 text-center">
      {status.phase === "closed" ? (<>
        <h1 className="font-display text-3xl text-gold">Registration has closed</h1>
        <p className="text-ivory/80">Thank you for your interest. For questions, contact the organisers at info@mrandmrskericho.co.ke.</p>
      </>) : (<>
        <h1 className="font-display text-3xl text-gold">Registration opens {new Date(status.opens!).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })}</h1>
        <Countdown to={status.opens!} />
      </>)}
    </main>);

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-3xl text-gold">Register as a contestant</h1>
      <p className="mt-2 text-sm text-ivory/75">What happens next: you submit, the organisers review, and you are told by WhatsApp or email. <a className="underline" href="/how-it-works#enter">See the steps</a>. Applications are reviewed before any profile is published.</p>
      <form onSubmit={submit} className="mt-8 grid gap-5">
        <label>I am<select name="gender" required value={gender} onChange={(e) => setGender(e.target.value)} className={input}><option value="">Choose…</option><option value="male">Male (Mr)</option><option value="female">Female (Miss)</option></select></label>
        <label>Category<select name="division" required value={div} onChange={(e) => setDiv(e.target.value)} className={input}><option value="">Choose a category…</option>{shown.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Full name<input name="fullName" required className={input} /></label>
        <label>Stage name (optional, shown to voters)<input name="stageName" className={input} /></label>
        <label>Email<input name="email" type="email" required className={input} /></label>
        <label>WhatsApp number<input name="whatsapp" inputMode="tel" placeholder="0712 345 678" required className={input} /></label>
        <label>Date of birth (kept private)<input name="dob" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className={input} /></label>
        <LocationFields />
        <label>Short bio<textarea name="bio" rows={3} className={input} /></label>
        <label>Talent or special skills<input name="talent" className={input} /></label>
        <label>Photo (required)<input name="photo" type="file" accept="image/*" required className={input} /></label>
        {minor && (
          <fieldset className="grid gap-4 border border-gold/40 p-4">
            <legend className="px-2 text-gold">Parent or guardian</legend>
            <label>Guardian full name<input name="guardianName" required className={input} /></label>
            <label>Guardian phone<input name="guardianPhone" inputMode="tel" required className={input} /></label>
            <label className="flex gap-2"><input type="checkbox" name="guardianConsent" value="yes" required />
              <span className="text-sm">I am the parent or legal guardian. I consent to my child entering and to their name and photo being published if approved.</span></label>
          </fieldset>)}
        {fee ? (
          <fieldset className="grid gap-3 border border-gold/40 p-4">
            <legend className="px-2 text-gold">Entry fee: KES {fee}</legend>
            {status.method ? (<>
              <p className="whitespace-pre-line text-sm">{instructions(status.method, fee)}</p>
              <label>M-Pesa confirmation code<input name="paymentRef" required minLength={10} maxLength={10} pattern="[A-Za-z0-9]{10}" placeholder="e.g. UBX1A2B3C4" className={input} /></label>
              <label>Phone number you paid from<input name="paymentPhone" inputMode="tel" required placeholder="0712 345 678" className={input} /></label>
            </>) : <p className="text-sm text-red-300">Payment details for this category are not available yet. Please try again soon.</p>}
          </fieldset>) : null}
        <label className="flex gap-2"><input type="checkbox" name="rules" value="yes" required /><span className="text-sm">I accept the <a className="underline" href="/terms" target="_blank">Terms of Participation</a> and the <a className="underline" href="/privacy" target="_blank">Privacy Notice</a>.</span></label>
        {err && <p role="alert" className="text-red-300">{err}</p>}
        <button disabled={busy} className="bg-gold px-7 py-3 font-semibold text-black disabled:opacity-60">{busy ? "Sending…" : "Submit application"}</button>
        <p className="text-sm text-ivory/70">Need help? WhatsApp <a className="text-gold underline" href="https://wa.me/254731436453">0731 436 453</a> or email <a className="text-gold underline" href="mailto:info@mrandmrskericho.co.ke">info@mrandmrskericho.co.ke</a>.</p>
      </form>
    </main>);
}
