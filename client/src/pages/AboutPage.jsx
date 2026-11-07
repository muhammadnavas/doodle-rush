import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About DoodleRush | An Independent Drawing Game';
    const description = 'Learn about DoodleRush, an independent browser-based multiplayer drawing and word-guessing game.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/about';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">ABOUT THE PROJECT</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">A little creativity goes a long way.</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">DoodleRush is an independent browser game built around a simple idea: one person draws a secret word, everyone else tries to guess it, and the whole group shares the moment when the sketch finally makes sense.</p>
        <h2 className="mt-10 text-2xl font-extrabold">What you can do</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-slate-300">
          <li>Create a private room and invite friends with a room code.</li>
          <li>Choose the player limit, number of rounds, drawing time and word difficulty.</li>
          <li>Take turns drawing with a browser-based canvas and drawing tools.</li>
          <li>Send guesses in real time and compete for points across rounds.</li>
          <li>Reconnect after a temporary network interruption when the room is still available.</li>
        </ul>
        <h2 className="mt-10 text-2xl font-extrabold">How it is built</h2>
        <p className="mt-3 leading-7 text-slate-300">The web client uses React and Vite. A Node.js and Express server with Socket.IO coordinates rooms, player actions and live drawing events. The server manages game state and scoring so that players in the same room see a consistent game.</p>
        <h2 className="mt-10 text-2xl font-extrabold">Our approach</h2>
        <p className="mt-3 leading-7 text-slate-300">The goal is to keep the experience straightforward: open the site, choose a nickname, create or join a room and start playing. DoodleRush is an evolving independent project. Game features and site information may be improved as the project develops.</p>
        <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-extrabold">Come play</h2>
          <p className="mt-2 leading-7 text-slate-300">Bring a few friends and see what they can create from a blank canvas.</p>
          <Link to="/#play" className="mt-5 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">Start a game →</Link>
        </div>
      </article>
    </main>
  );
}
