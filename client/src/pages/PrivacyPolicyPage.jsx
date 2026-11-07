import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function PrivacyPolicyPage() {
  useEffect(() => {
    document.title = 'Privacy Policy | DoodleRush';
    const description = 'Read how DoodleRush handles nickname preferences, multiplayer game data and third-party advertising services.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://doodle-rush.vercel.app/privacy-policy';
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm font-bold text-cyan-300 hover:text-cyan-200">← DoodleRush home</Link>
        <p className="mt-10 text-xs font-black tracking-[.22em] text-cyan-300">SITE INFORMATION</p>
        <h1 className="mt-3 text-4xl font-black sm:text-5xl">Privacy Policy</h1>
        <p className="mt-4 text-sm text-slate-400">Last updated: 7 November 2026</p>
        <p className="mt-5 text-lg leading-8 text-slate-300">This policy explains the information used when you visit DoodleRush and play a multiplayer game. DoodleRush is an independent browser-based game. Please avoid entering personal or sensitive information in public nicknames, drawings or game chat.</p>
        <section className="mt-10 space-y-8">
          <div><h2 className="text-2xl font-extrabold">Information stored in your browser</h2><p className="mt-3 leading-7 text-slate-300">DoodleRush uses browser local storage to remember the nickname and character selection you choose, including character preferences associated with a nickname. This helps keep your preferences between visits on the same browser. You can clear this information through your browser's site-data settings; doing so may remove your saved preferences.</p></div>
          <div><h2 className="text-2xl font-extrabold">Information used during multiplayer games</h2><p className="mt-3 leading-7 text-slate-300">When you create or join a room, the game processes information needed to run the session, such as your chosen nickname, room membership, player actions, guesses, drawing events and scores. This information is sent to the DoodleRush game server so that the other players in your room can participate. Active room and session state is managed by the game server and may be lost when a server process restarts or a room ends.</p></div>
          <div><h2 className="text-2xl font-extrabold">Advertising and third-party services</h2><p className="mt-3 leading-7 text-slate-300">DoodleRush may use Google AdSense to display advertisements. When ads are enabled, Google and its partners may use cookies or similar technologies and process information such as browser identifiers, device information and ad interactions to provide, measure and personalise advertising where permitted by your settings and applicable law. Google's use of information is governed by <a className="text-cyan-300 underline" href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">Google's Advertising Policies and technologies information</a> and <a className="text-cyan-300 underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google's Privacy Policy</a>.</p></div>
          <div><h2 className="text-2xl font-extrabold">How information is used</h2><p className="mt-3 leading-7 text-slate-300">Game information is used to create rooms, synchronise drawing and chat, validate guesses, calculate scores, support reconnection and help protect the game from misuse. Browser preferences are used to restore your selected nickname and character. Third-party advertising services operate under their own policies.</p></div>
          <div><h2 className="text-2xl font-extrabold">Data retention and security</h2><p className="mt-3 leading-7 text-slate-300">Game-session information is retained as needed to operate active rooms and is subject to the server's in-memory session lifecycle. Browser preferences remain on your device until you clear them. No internet service can guarantee absolute security, so do not share confidential information in the game.</p></div>
          <div><h2 className="text-2xl font-extrabold">Children's privacy</h2><p className="mt-3 leading-7 text-slate-300">DoodleRush is a general-audience game and is not designed to request personal information from children. If you are a parent or guardian with a privacy concern, please contact the project through the <Link className="text-cyan-300 underline" to="/contact">contact page</Link>.</p></div>
          <div><h2 className="text-2xl font-extrabold">Your choices</h2><p className="mt-3 leading-7 text-slate-300">You can clear local storage and cookies using your browser settings, stop using the service, and review Google's advertising and privacy controls. Some browser features, saved preferences or advertising functionality may not work as expected after storage or cookies are disabled.</p></div>
          <div><h2 className="text-2xl font-extrabold">Changes to this policy</h2><p className="mt-3 leading-7 text-slate-300">This policy may be updated when the game or its services change. The latest version and its update date will be published on this page.</p></div>
        </section>
        <p className="mt-10 border-t border-slate-800 pt-6 text-sm leading-6 text-slate-400">Questions? Visit the <Link className="text-cyan-300 underline" to="/contact">DoodleRush contact page</Link>.</p>
      </article>
    </main>
  );
}
