import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const CHALLENGES = [
  { word: 'Bicycle', category: 'Everyday object', clues: ['Two large circles make the wheels recognisable.', 'Connect them with a simple frame and add a handlebar.', 'Finish with a seat and pedals; skip tiny mechanical details.'], avoid: 'Do not start by drawing every spoke or gear.' },
  { word: 'Octopus', category: 'Animal', clues: ['Begin with one rounded head shape.', 'Add several curling arms radiating from the head.', 'Use a few visible suckers to make the animal unmistakable.'], avoid: 'Do not draw eight detailed arms before the head is clear.' },
  { word: 'Lighthouse', category: 'Place or structure', clues: ['Draw a tall tower that narrows slightly near the top.', 'Add a small room and roof at the top.', 'Show light beams spreading out into the sky.'], avoid: 'A plain tower can look like a building; the light beams are the key clue.' },
  { word: 'Volcano', category: 'Natural feature', clues: ['Start with a wide mountain and a visible crater.', 'Draw a plume rising from the opening.', 'Add lava flowing down one side to distinguish it from an ordinary mountain.'], avoid: 'Do not rely only on smoke; make the crater and lava visible.' },
  { word: 'Umbrella', category: 'Everyday object', clues: ['Draw a wide curved canopy.', 'Divide it into a few panels with short lines.', 'Add a straight handle ending in a hook.'], avoid: 'A curved line alone is too vague; include the handle.' },
  { word: 'Penguin', category: 'Animal', clues: ['Use an upright oval body.', 'Add a contrasting belly patch and short flippers.', 'Finish with a beak and two feet.'], avoid: 'Do not make it look like a generic bird; show its upright body and flippers.' },
  { word: 'Rocket', category: 'Transport', clues: ['Draw a long pointed body.', 'Add fins near the bottom and a round window.', 'Use flames below to show launch or motion.'], avoid: 'A pointed shape without fins or flames may look like a pencil.' },
  { word: 'Cactus', category: 'Plant', clues: ['Draw a thick upright stem.', 'Add one or two curved arms.', 'Use short marks for spines and a small flower if time remains.'], avoid: 'Keep the arms attached to the main stem.' },
  { word: 'Sailboat', category: 'Transport', clues: ['Draw a shallow hull on a horizontal water line.', 'Add a mast and one or two triangular sails.', 'Use a few waves to establish the setting.'], avoid: 'A triangle by itself will not communicate a boat.' },
  { word: 'Crown', category: 'Wearable object', clues: ['Start with a curved band.', 'Add three or five pointed peaks.', 'Place a few circles or jewels along the band.'], avoid: 'Do not draw only spikes; the band makes it a wearable crown.' },
  { word: 'Kangaroo', category: 'Animal', clues: ['Use a large body and a small head.', 'Add long powerful back legs and a thick tail.', 'Draw a pouch on the belly for a distinctive clue.'], avoid: 'Long ears alone could suggest a rabbit; show the tail and strong legs.' },
  { word: 'Campfire', category: 'Outdoor scene', clues: ['Place a few logs crossing at the bottom.', 'Draw tall, uneven flame shapes above them.', 'Add small sparks to suggest heat.'], avoid: 'Flames without logs can look like a candle or a torch.' }
];

function pickChallenge(currentWord) {
  const choices = CHALLENGES.filter((item) => item.word !== currentWord);
  return choices[Math.floor(Math.random() * choices.length)];
}

export default function DrawingLabPage() {
  useEffect(() => {
    document.title = 'Interactive Drawing Practice Lab | DoodleRush';
    const description = 'Practise draw-and-guess skills with timed drawing prompts, step-by-step visual clues and practical sketching tips in the DoodleRush drawing lab.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/drawing-lab';
  }, []);
  const [challenge, setChallenge] = useState(() => CHALLENGES[0]);
  const [revealed, setRevealed] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    if (!running || seconds <= 0) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running, seconds]);

  useEffect(() => {
    if (seconds === 0) setRunning(false);
  }, [seconds]);

  const progress = useMemo(() => Math.round(((60 - seconds) / 60) * 100), [seconds]);

  const nextChallenge = () => {
    setChallenge((current) => pickChallenge(current.word));
    setRevealed(false);
    setSeconds(60);
    setRunning(false);
  };

  const markComplete = () => {
    setCompleted((items) => items.includes(challenge.word) ? items : [...items, challenge.word]);
    nextChallenge();
  };

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-4xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">INTERACTIVE DRAWING PRACTICE</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">The DoodleRush drawing lab</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">Practise turning a word into a picture before you play. Each challenge gives you one minute to plan and sketch a recognisable clue. The answer stays hidden until you choose to reveal it, so you can also use this as a guessing exercise with a friend.</p>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-3xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-200">Drawing challenge</span>
              <span className="text-sm text-slate-400">{challenge.category}</span>
            </div>
            <p className="mt-8 text-sm font-bold uppercase tracking-widest text-slate-400">Your secret word</p>
            <div className="mt-2 flex min-h-20 items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-slate-950/70 px-4 text-center">
              {revealed ? <span className="text-3xl font-black text-white">{challenge.word}</span> : <span className="text-lg font-bold tracking-[.35em] text-slate-500">HIDDEN WORD</span>}
            </div>
            <button type="button" onClick={() => setRevealed((value) => !value)} className="mt-3 text-sm font-bold text-cyan-300 underline underline-offset-4 hover:text-cyan-200">{revealed ? 'Hide the answer' : 'Reveal the answer'}</button>

            <div className="mt-8 flex items-end justify-between">
              <div><p className="text-sm font-bold uppercase tracking-widest text-slate-400">Practice timer</p><p className="mt-1 text-5xl font-black tabular-nums">{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</p></div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setRunning((value) => !value)} disabled={seconds === 0} className="rounded-xl bg-cyan-300 px-4 py-2.5 font-extrabold text-slate-950 disabled:opacity-40">{running ? 'Pause' : 'Start'}</button>
                <button type="button" onClick={() => { setSeconds(60); setRunning(false); }} className="rounded-xl border border-slate-600 px-4 py-2.5 font-bold text-slate-200 hover:bg-slate-800">Reset</button>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: `${progress}%` }} /></div>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={nextChallenge} className="rounded-xl border border-slate-600 px-4 py-3 font-bold hover:bg-slate-800">Skip challenge</button>
              <button type="button" onClick={markComplete} className="rounded-xl bg-cyan-300 px-4 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">I finished this sketch ✓</button>
            </div>
            <p className="mt-4 text-xs text-slate-500">Progress is kept only while this page remains open. Completed challenges: {completed.length}</p>
          </div>

          <aside className="rounded-3xl border border-slate-700 bg-slate-900 p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[.2em] text-cyan-300">A useful drawing order</p>
            <h2 className="mt-3 text-2xl font-extrabold">Build the clue in layers</h2>
            <ol className="mt-6 space-y-5">
              {challenge.clues.map((clue, index) => <li key={clue} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-black text-cyan-200">{index + 1}</span><span className="leading-7 text-slate-300">{clue}</span></li>)}
            </ol>
            <div className="mt-7 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4"><p className="text-xs font-black uppercase tracking-wider text-amber-200">Common trap</p><p className="mt-2 text-sm leading-6 text-slate-300">{challenge.avoid}</p></div>
          </aside>
        </section>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"><h2 className="text-xl font-extrabold">Why draw the big shapes first?</h2><p className="mt-3 leading-7 text-slate-300">Players see the whole canvas at once, often on a small phone screen. A clear silhouette communicates the subject before tiny details can be noticed. Draw the outline, add one feature that separates the subject from similar objects, then spend any remaining time on decoration.</p></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"><h2 className="text-xl font-extrabold">How to guess without random typing</h2><p className="mt-3 leading-7 text-slate-300">First decide whether the sketch is an animal, object, place, food or action. Next, name the largest visible shapes. Finally, look for the detail that makes one answer more likely than another. Update your guess when a new clue appears.</p></div>
        </section>

        <section className="mt-12 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold">Ready for a real multiplayer round?</h2>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">Take the same approach into a DoodleRush room: make the main shape clear, add one distinctive detail and keep an eye on the clock. Invite friends and see how quickly they recognise your sketch.</p>
          <Link to="/#play" className="mt-5 inline-flex rounded-xl bg-cyan-300 px-6 py-3 font-extrabold text-slate-950 hover:bg-cyan-200">Create a game room →</Link>
        </section>
      </article>
    </main>
  );
}
