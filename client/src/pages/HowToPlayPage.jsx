import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const SITE = 'https://doodle-rush.vercel.app';

export default function HowToPlayPage() {
  useEffect(() => {
    document.title = 'How to Play DoodleRush | Free Online Drawing Game';
    const description = 'Learn how to play DoodleRush, a free online multiplayer drawing and guessing game. Create a room, invite friends, draw clues and guess to score points.';
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) { tag = document.createElement('meta'); tag.name = 'description'; document.head.appendChild(tag); }
    tag.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = `${SITE}/how-to-play`;
    return () => { document.title = 'DoodleRush — Free Online Drawing Game | Skribbl.io Alternative'; };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">QUICK START GUIDE</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">How to play DoodleRush</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">DoodleRush is a free online drawing game where one player sketches a secret word and everyone else races to guess it. Play in your browser with friends—no download needed.</p>
        <Link to="/#play" className="mt-7 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 transition hover:bg-cyan-200">Play for free <span className="ml-2">→</span></Link>
        <section className="mt-12 space-y-8">
          <div><h2 className="text-2xl font-extrabold">1. Create a room</h2><p className="mt-2 leading-7 text-slate-300">Choose a nickname and select <strong className="text-white">Create Room</strong>. Set the player limit, number of rounds, drawing time and word difficulty to suit your group.</p></div>
          <div><h2 className="text-2xl font-extrabold">2. Invite your friends</h2><p className="mt-2 leading-7 text-slate-300">Once your room is ready, share its room code with your friends. They can enter the code on the home page to join the same game.</p></div>
          <div><h2 className="text-2xl font-extrabold">3. Draw the secret word</h2><p className="mt-2 leading-7 text-slate-300">When it is your turn, use the drawing tools to sketch the word without simply writing the answer. Everyone else watches the canvas and submits guesses.</p></div>
          <div><h2 className="text-2xl font-extrabold">4. Guess quickly and score</h2><p className="mt-2 leading-7 text-slate-300">Type your guess in the chat. Correct guesses earn points, and quick thinking can help you climb the scoreboard. Keep playing through the rounds to see who wins.</p></div>
        </section>
        <section className="mt-12 rounded-2xl border border-slate-700 bg-slate-900 p-6"><h2 className="text-xl font-extrabold">Tips for a fun round</h2><ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-300"><li>Start with easy words if your group is new.</li><li>Draw the clearest clues first, then add details.</li><li>Keep guesses short and try different words.</li><li>Choose a nickname your friends will recognise.</li></ul></section>
        <p className="mt-10 text-sm leading-6 text-slate-400">Ready to try it? <Link className="font-bold text-cyan-300 underline" to="/#play">Start a free multiplayer drawing game</Link>, or read about DoodleRush as a <Link className="font-bold text-cyan-300 underline" to="/skribbl-alternative">Skribbl alternative</Link>.</p>
      </article>
    </main>
  );
}
