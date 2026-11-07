import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function TermsPage() {
  useEffect(() => {
    document.title = 'Terms of Use | DoodleRush';
    const description = 'Read the terms and acceptable-use guidelines for playing DoodleRush.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/terms';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">SITE INFORMATION</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">Terms of Use</h1>
        <p className="mt-4 text-sm text-slate-400">Last updated: 7 November 2026</p>
        <p className="mt-5 text-lg leading-8 text-slate-300">By accessing or using DoodleRush, you agree to follow these terms. If you do not agree, please do not use the service.</p>
        <section className="mt-10 space-y-8">
          <div><h2 className="text-2xl font-extrabold">Using the game</h2><p className="mt-3 leading-7 text-slate-300">DoodleRush is provided as an online drawing and guessing game. You are responsible for the nickname, guesses, messages and drawings you submit. Do not use the service to harass others, share private information, impersonate someone, or post unlawful, hateful, threatening or otherwise harmful material.</p></div>
          <div><h2 className="text-2xl font-extrabold">Fair play and availability</h2><p className="mt-3 leading-7 text-slate-300">Do not attempt to disrupt the service, interfere with other players, exploit vulnerabilities or manipulate game results. Rooms, sessions and features may be changed, interrupted or unavailable. Active games may be lost during maintenance, server restarts or unexpected outages.</p></div>
          <div><h2 className="text-2xl font-extrabold">Intellectual property</h2><p className="mt-3 leading-7 text-slate-300">The DoodleRush name, site design and original project materials belong to their respective rights holders. You retain responsibility for content you submit and should only share material you have permission to use. By submitting content to a room, you allow it to be displayed to participants as needed to operate that game session.</p></div>
          <div><h2 className="text-2xl font-extrabold">Third-party services and advertising</h2><p className="mt-3 leading-7 text-slate-300">The site may rely on third-party hosting, networking or advertising services. Those services may have separate terms and privacy policies. DoodleRush is not responsible for the content or availability of external websites.</p></div>
          <div><h2 className="text-2xl font-extrabold">Disclaimer</h2><p className="mt-3 leading-7 text-slate-300">The service is provided on an “as available” basis without a promise that it will always be uninterrupted, error-free or suitable for every purpose. To the extent permitted by applicable law, DoodleRush disclaims warranties and liability for losses arising from use of the service.</p></div>
          <div><h2 className="text-2xl font-extrabold">Changes</h2><p className="mt-3 leading-7 text-slate-300">These terms may be updated as the project changes. Continued use after updated terms are published means you accept the revised terms.</p></div>
        </section>
        <p className="mt-10 border-t border-slate-800 pt-6 text-sm leading-6 text-slate-400">Questions about these terms? Visit the <Link className="text-cyan-300 underline" to="/contact">contact page</Link>.</p>
      </article>
    </main>
  );
}
