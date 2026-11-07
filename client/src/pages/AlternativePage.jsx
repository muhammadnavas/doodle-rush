import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AlternativePage() {
  useEffect(() => {
    document.title = 'A Browser-Based Drawing Party Game | DoodleRush';
    const description = 'Discover how DoodleRush works, what room settings you can choose and how to play a drawing and guessing game with friends.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/skribbl-alternative';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">MEET THE GAME</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">A drawing party game for your group</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">DoodleRush is an independent browser game for groups who enjoy drawing clues and guessing words. One player receives a secret word and sketches it on a shared canvas while the other players send guesses. The game keeps track of turns and scores so your group can focus on playing.</p>
        <Link to="/#play" className="mt-7 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 transition hover:bg-cyan-200">Create a room <span className="ml-2">→</span></Link>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold">What happens in a game?</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 text-slate-300">
            <li>The host creates a room and chooses the player limit, number of rounds, drawing time and word difficulty.</li>
            <li>Friends join with the room code and choose their nicknames.</li>
            <li>The selected drawer chooses a word from the available options.</li>
            <li>The drawer sketches while the rest of the room submits guesses.</li>
            <li>The round ends, points are awarded and the next player gets a turn.</li>
          </ol>
        </section>

        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-2xl font-extrabold">Room settings explained</h2>
          <div className="mt-5 space-y-5">
            <div><h3 className="font-bold">Player limit</h3><p className="mt-2 leading-7 text-slate-300">Choose how many people can join a room. A smaller group can make turns easier to follow, while a larger group brings more guesses and different ideas.</p></div>
            <div><h3 className="font-bold">Number of rounds</h3><p className="mt-2 leading-7 text-slate-300">Choose how many rounds your group wants to play. More rounds give each person more chances to draw.</p></div>
            <div><h3 className="font-bold">Drawing time</h3><p className="mt-2 leading-7 text-slate-300">A shorter timer makes rounds faster and more challenging. A longer timer gives players more room to add useful details.</p></div>
            <div><h3 className="font-bold">Word difficulty</h3><p className="mt-2 leading-7 text-slate-300">Choose an easier pool for a relaxed first game or a harder pool when your group wants a bigger challenge.</p></div>
          </div>
        </section>

        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-2xl font-extrabold">What makes a good drawing clue?</h2>
          <p className="mt-3 leading-7 text-slate-300">A useful clue communicates the main shape before the small details. Draw the most recognisable feature first, keep the subject large enough to see and avoid adding decoration that does not help people identify the word. Guessers can improve their chances by looking at the whole sketch, identifying its category and revising their first idea when new details appear.</p>
          <p className="mt-3 leading-7 text-slate-300">For more practical examples, read the <Link className="font-bold text-cyan-300 underline" to="/learn">DoodleRush drawing and guessing guides</Link>.</p>
        </section>

        <section className="mt-12 rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-extrabold">Is DoodleRush affiliated with Skribbl.io?</h2>
          <p className="mt-2 leading-7 text-slate-300">No. DoodleRush is an independent project and is not affiliated with, endorsed by or sponsored by Skribbl.io. The games are separate services. If you enjoy the general draw-and-guess format, you can try DoodleRush with your own group.</p>
          <Link to="/#play" className="mt-5 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">Play DoodleRush →</Link>
        </section>
      </article>
    </main>
  );
}
