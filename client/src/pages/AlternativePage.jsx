import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const SITE = 'https://doodle-rush.vercel.app';

export default function AlternativePage() {
  useEffect(() => {
    document.title = 'DoodleRush: A Free Skribbl Alternative | Multiplayer Drawing Game';
    const description = 'Looking for a Skribbl alternative? Try DoodleRush, a free browser-based multiplayer drawing and guessing game. Create a room and invite friends with a code.';
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) { tag = document.createElement('meta'); tag.name = 'description'; document.head.appendChild(tag); }
    tag.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = `${SITE}/skribbl-alternative`;
    return () => { document.title = 'DoodleRush — Free Online Drawing Game | Skribbl.io Alternative'; };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">A DRAW-AND-GUESS PARTY GAME</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">Looking for a Skribbl alternative?</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">Meet DoodleRush: a free online multiplayer drawing game built for quick rounds with friends. Create a room, share a code and see who can draw clearly—or guess cleverly.</p>
        <Link to="/#play" className="mt-7 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 transition hover:bg-cyan-200">Start playing free <span className="ml-2">→</span></Link>
        <h2 className="mt-12 text-2xl font-extrabold">Why try DoodleRush?</h2>
        <ul className="mt-5 space-y-4 text-slate-300">
          <li className="rounded-xl border border-slate-800 bg-slate-900 p-4"><strong className="text-white">Play in your browser.</strong> No app installation or desktop download required.</li>
          <li className="rounded-xl border border-slate-800 bg-slate-900 p-4"><strong className="text-white">Bring your own group.</strong> Create a room and invite friends using its room code.</li>
          <li className="rounded-xl border border-slate-800 bg-slate-900 p-4"><strong className="text-white">Make each game yours.</strong> Choose player limits, rounds, drawing time and difficulty when setting up a room.</li>
          <li className="rounded-xl border border-slate-800 bg-slate-900 p-4"><strong className="text-white">Draw, guess and compete.</strong> Take turns sketching words, send guesses and chase the top spot on the scoreboard.</li>
        </ul>
        <h2 className="mt-12 text-2xl font-extrabold">DoodleRush vs. Skribbl.io</h2>
        <p className="mt-3 leading-7 text-slate-300">Both fit the draw-and-guess party-game genre. DoodleRush offers room-based multiplayer play with adjustable round and drawing settings. Try it with your group and see whether it fits your style.</p>
        <p className="mt-4 leading-7 text-slate-300">DoodleRush is an independent project and is not affiliated with, endorsed by, or sponsored by Skribbl.io. Product features on other services may change over time.</p>
        <div className="mt-12 border-t border-slate-800 pt-7"><h2 className="text-xl font-extrabold">New to drawing games?</h2><p className="mt-2 text-slate-300">Our short <Link className="font-bold text-cyan-300 underline" to="/how-to-play">how to play guide</Link> walks you through creating a room, inviting friends and scoring points.</p></div>
      </article>
    </main>
  );
}
