import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const SITE = 'https://doodle-rush.vercel.app';

export default function AlternativePage() {
  useEffect(() => {
    document.title = 'Skribbl.io Alternative – Free Skribble & Scribble Game | DoodleRush';
    const description = 'Searching for Skribbl.io, Skribble, Scribble, or a free Skribbl alternative? Play DoodleRush, a browser-based multiplayer draw-and-guess game with friends.';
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
        <h2 className="mt-12 text-2xl font-extrabold">Searching for Skribbl, Skribble or Scribble?</h2>
        <p className="mt-3 leading-7 text-slate-300">People search for online drawing games using different spellings, including “Skribbl.io”, “Skribbl io”, “Skribble”, “Skribble.io”, “Scribble game” and “draw and guess game”. If you want a free browser game where friends take turns drawing clues and guessing words, try DoodleRush. These spelling variations refer to searches for drawing-game experiences; DoodleRush is its own independent game.</p>
        <h2 className="mt-12 text-2xl font-extrabold">DoodleRush vs. Skribbl.io</h2>
        <p className="mt-3 leading-7 text-slate-300">Both fit the draw-and-guess party-game genre. DoodleRush offers room-based multiplayer play with adjustable round and drawing settings. Try it with your group and see whether it fits your style.</p>
        <p className="mt-4 leading-7 text-slate-300">DoodleRush is an independent project and is not affiliated with, endorsed by, or sponsored by Skribbl.io. Product features on other services may change over time.</p>
        <section className="mt-12 border-t border-slate-800 pt-7" aria-labelledby="games-like-skribbl">
          <h2 id="games-like-skribbl" className="text-2xl font-extrabold">Drawing and party games like Skribbl.io</h2>
          <p className="mt-3 leading-7 text-slate-300">If you enjoy quick multiplayer games with friends, you may also be searching for Gartic.io, Gartic Phone, Drawasaurus, Drawize, Pinturillo 2, online Pictionary or Drawful. These games offer different drawing, guessing or party-game experiences. DoodleRush is another free browser-based option focused on drawing a secret word while friends guess it in a shared room.</p>
          <p className="mt-3 leading-7 text-slate-300">Looking for games like Skribbl.io, free drawing games, online draw-and-guess games or browser party games to play with friends? Create a DoodleRush room and invite your group with a room code. DoodleRush is an independent game and is not affiliated with the games mentioned here.</p>
        </section>
        <section className="mt-12 border-t border-slate-800 pt-7" aria-labelledby="drawing-game-faq">
          <h2 id="drawing-game-faq" className="text-2xl font-extrabold">Drawing game FAQs</h2>
          <div className="mt-5 space-y-5">
            <div><h3 className="font-bold">Is DoodleRush a free Skribbl.io alternative?</h3><p className="mt-2 leading-7 text-slate-300">Yes. DoodleRush is a free browser-based drawing and guessing game. Create a room and share its code with friends to play together.</p></div>
            <div><h3 className="font-bold">Is “Skribble” or “Scribble” the same as Skribbl?</h3><p className="mt-2 leading-7 text-slate-300">People use different spellings when searching for draw-and-guess games, including Skribbl, Skribble and Scribble. DoodleRush is an independent game, not the official Skribbl.io website.</p></div>
            <div><h3 className="font-bold">Can I play an online drawing game without downloading an app?</h3><p className="mt-2 leading-7 text-slate-300">Yes. DoodleRush runs in a modern web browser, so you can create a room and invite friends without installing a desktop app.</p></div>
          </div>
        </section>
        <div className="mt-12 border-t border-slate-800 pt-7"><h2 className="text-xl font-extrabold">New to drawing games?</h2><p className="mt-2 text-slate-300">Our short <Link className="font-bold text-cyan-300 underline" to="/how-to-play">how to play guide</Link> walks you through creating a room, inviting friends and scoring points.</p></div>
      </article>
    </main>
  );
}
