import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contact DoodleRush | Feedback and Support';
    const description = 'Find out how to share feedback, report a problem or ask a question about DoodleRush.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/contact';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">GET IN TOUCH</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">Contact and feedback</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">Found a bug, have an idea for a game feature or want to share feedback? We welcome clear reports that help improve DoodleRush.</p>
        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-extrabold">Report a problem or suggest an improvement</h2>
          <p className="mt-3 leading-7 text-slate-300">Use the project creator's GitHub profile to get in touch. When reporting a technical issue, include the page where it happened, your browser and device, what you expected to happen, and the steps needed to reproduce it. Please do not include passwords, private room codes or other sensitive information.</p>
          <a href="https://github.com/muhammadnavas" target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">Visit GitHub profile →</a>
        </section>
        <h2 className="mt-10 text-2xl font-extrabold">Before sending feedback</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-300">
          <li>Refresh the page and check whether the issue happens again.</li>
          <li>For connection problems, check that your internet connection is stable.</li>
          <li>For a room issue, describe the action that caused it without sharing the room code publicly.</li>
          <li>For an idea, explain how it would make a game more enjoyable or accessible.</li>
        </ul>
        <p className="mt-10 text-sm leading-6 text-slate-400">For information about data and third-party services, read the <Link className="text-cyan-300 underline" to="/privacy-policy">Privacy Policy</Link>.</p>
      </article>
    </main>
  );
}
