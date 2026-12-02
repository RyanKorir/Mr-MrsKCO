export const metadata = { title: "Privacy Notice – Mr & Miss Kericho 2027" };
export default function Privacy() {
  const S = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="mt-8"><h2 className="font-display text-xl text-gold">{t}</h2><div className="mt-2 grid gap-2 text-ivory/85">{children}</div></section>;
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl text-gold">Privacy Notice</h1>
      <p className="mt-2 text-sm text-ivory/60">Version 1 · 1 December 2026</p>
      <S t="Who we are"><p>Mr &amp; Miss Kericho 2027 and Kericho Fashion Week 2027 are organised by Dwell Events Limited. We are responsible for your personal data. Contact: mrandmisskericho@gmail.com.</p></S>
      <S t="What we collect"><p>Contestants: name, stage name, email, phone or WhatsApp number, date of birth, constituency and ward (or county and town), photo, short bio and talent, and any entry-fee payment code. For contestants under 18 we also collect a parent or guardian’s name, phone number and consent. Fashion Week applicants: name or brand, email, phone, area, bio, links and an optional photo. Voters: email address and which categories you voted in (not who you voted for).</p></S>
      <S t="Why we use it"><p>To run the competition and Fashion Week, check eligibility and age, contact you, publish approved profiles, count votes fairly and prevent abuse.</p></S>
      <S t="What is public"><p>Only approved profiles are shown: contestant number, name or stage name, photo and bio. Contestants under 18 are shown by first name only. Your phone number, email and date of birth are never shown publicly.</p></S>
      <S t="Children"><p>For contestants under 18, a parent or guardian must give consent before we publish their photo and name. You can withdraw consent and ask us to remove a profile at any time.</p></S>
      <S t="Who can see it"><p>Organisers and authorised staff. We use service providers to run the website, store data and send email, including Vercel (hosting), Supabase (database and storage, hosted in Europe) and Google (email). Your data may therefore be processed outside Kenya with appropriate safeguards.</p></S>
      <S t="How long we keep it"><p>We keep application data for as long as needed to run the event and for a reasonable period afterwards, then delete it. You can ask for earlier deletion.</p></S>
      <S t="Your rights"><p>Under the Data Protection Act, 2019 you can ask to see, correct or delete your data, object to its use, and withdraw consent. Email us and we will respond. You may also complain to the Office of the Data Protection Commissioner.</p></S>
      <S t="Security"><p>Access is limited to authorised staff, data is sent over encrypted connections, and each voter can vote once per category.</p></S>
    </main>);
}
