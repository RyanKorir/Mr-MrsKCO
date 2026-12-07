export const metadata = { title: "Terms of Participation – Mr & Miss Kericho 2027" };
const items: [string, string][] = [
  ["Eligibility", "Contestants enter the category that matches their age and gender: Kids 5–10, Teens 11–17 and Professionals 18–26, plus the Miss Curvy, Body Building and Limitless (PWD) categories. Residents of Kericho County are the focus of the competition. Contestants from elsewhere may apply, and the organisers decide whether they are accepted."],
  ["Applications", "All information you give must be true. Giving false information can lead to removal. Submitting an application does not guarantee selection. The organisers review every application and their decisions are final."],
  ["Entry fee", "If an entry fee applies, the amount and how to pay are shown on the registration form. Each payment code can be used once. Refunds, if any, follow the organisers’ published policy."],
  ["Under 18", "A parent or legal guardian must complete the guardian section and give consent for any contestant under 18."],
  ["Voting", "Voting is free. Each voter may vote once in each category. Using automated tools, fake accounts or several accounts to gain extra votes is not allowed and may lead to votes being removed or a contestant being disqualified. Voting dates are announced on this website."],
  ["Photos and publicity", "By taking part you allow the organisers to publish your name, photo and bio on this website and in event promotion. You may ask us to remove your profile at any time."],
  ["Conduct", "Contestants and supporters must behave respectfully. The organisers may remove anyone who breaks these terms or the event rules."],
  ["Changes", "Dates, categories and rules may change. We will announce changes on this website."],
  ["Governing law", "These terms are governed by the laws of Kenya."],
];
export default function Terms() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl text-gold">Terms of Participation</h1>
      <p className="mt-2 text-sm text-ivory/60">Version 1 · 1 December 2026 · Organiser: Dwell Events Limited</p>
      {items.map(([t, d]) => <section key={t} className="mt-8"><h2 className="font-display text-xl text-gold">{t}</h2><p className="mt-2 text-ivory/85">{d}</p></section>)}
      <p className="mt-10 text-ivory/80">Questions? <a className="text-gold underline" href="mailto:info@mrandmrskericho.co.ke">info@mrandmrskericho.co.ke</a></p>
    </main>);
}
