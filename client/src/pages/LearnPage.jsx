import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function LearnPage() {
  useEffect(() => {
    document.title = 'Word Drawing & Guessing Guides | DoodleRush Learn';
    const description = 'Practical, original guides to drawing clearer clues, making better guesses and enjoying word-based party games with friends.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/learn';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">THE DOODLERUSH FIELD GUIDE</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">Draw clearer clues. Make smarter guesses.</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">A good draw-and-guess round is a tiny communication challenge: the artist has limited time and tools, while everyone else has to turn a few visual clues into a word. These practical guides explain how to make both sides more fun.</p>

        <section className="mt-12">
          <h2 className="text-2xl font-extrabold">How to draw a word people can recognise</h2>
          <p className="mt-3 leading-7 text-slate-300">Start with the most recognisable part of the object. If the word is “bicycle”, two wheels and a simple frame communicate more than a detailed background. Build the outline first, then add one or two details that distinguish your subject from similar objects.</p>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-slate-300">
            <li><strong className="text-white">Think in symbols.</strong> Reduce the word to a shape, action or familiar feature before you draw.</li>
            <li><strong className="text-white">Use size deliberately.</strong> Make the main subject large enough to see on a phone screen.</li>
            <li><strong className="text-white">Add clues in order.</strong> Draw the outline, then the feature that makes the answer distinctive.</li>
            <li><strong className="text-white">Avoid accidental letters.</strong> Unless the rules allow it, use pictures rather than writing the answer.</li>
            <li><strong className="text-white">Watch the clock.</strong> A clear simple sketch is usually more useful than an unfinished detailed one.</li>
          </ol>
        </section>

        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-2xl font-extrabold">A better way to guess a drawing</h2>
          <p className="mt-3 leading-7 text-slate-300">Do not lock onto the first interpretation. Look at the overall silhouette, the objects around it and what the artist is adding. Ask yourself whether the drawing represents an object, an animal, a place, a person or an action. Then test a few likely words from that category.</p>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-slate-300">
            <li>Identify the broad category before guessing a specific item.</li>
            <li>Notice relationships: a person holding an object may indicate an action or job.</li>
            <li>Use the visible letter count or hints when the game provides them.</li>
            <li>If a guess is wrong, change one part of your idea instead of repeating it.</li>
            <li>Keep guesses respectful and focused on the drawing, not the artist.</li>
          </ul>
        </section>

        <section className="mt-12 border-t border-slate-800 pt-8">
          <h2 className="text-2xl font-extrabold">Make a fair and fun room</h2>
          <p className="mt-3 leading-7 text-slate-300">Room settings affect the pace of a game. A new group may enjoy fewer rounds and a longer drawing timer. A group that already knows the game can try a shorter timer or harder words. Agree on the rules before starting, especially when playing with people of different ages or language backgrounds.</p>
          <p className="mt-3 leading-7 text-slate-300">Choose a nickname your friends can recognise, share the room code privately with the people you want to invite, and avoid putting personal information into the chat or your drawings.</p>
        </section>

        <section className="mt-12 rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-extrabold">Try the ideas in a real round</h2>
          <p className="mt-2 leading-7 text-slate-300">Create a room, invite your group and practise giving clues that are simple, clear and fun to interpret.</p>
          <Link to="/#play" className="mt-5 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">Play DoodleRush →</Link>
          <p className="mt-4 text-sm text-slate-400">New to the game? Read the <Link className="text-cyan-300 underline" to="/how-to-play">step-by-step how-to-play guide</Link>.</p>
        </section>
      </article>
    </main>
  );
}
