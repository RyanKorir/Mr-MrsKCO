export default function NotOpen({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-3xl text-gold">{title}</h1>
      <p className="mt-4 text-ivory/80">{text}</p>
      <a href="/register" className="mt-8 inline-block bg-gold px-7 py-3 font-semibold text-black">Register as a contestant</a>
      <p className="mt-6 text-sm"><a className="text-gold underline" href="/how-it-works">See how it works</a></p>
    </main>);
}
