import { useEffect } from 'react';

const clientId = (import.meta.env.VITE_ADSENSE_CLIENT || '').trim();
const slotId = (import.meta.env.VITE_ADSENSE_LANDING_SLOT || '').trim();
const validConfig = /^ca-pub-\\d+$/.test(clientId) && /^\\d+$/.test(slotId);

/** One responsive ad unit below the landing-page guide content only. */
export default function LandingPageAd() {
  useEffect(() => {
    if (!validConfig) return;

    const scriptId = 'doodlerush-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      if (import.meta.env.DEV) console.info('AdSense is not available yet.', error);
    }
  }, []);

  if (!validConfig) return null;

  return (
    <aside className="mx-auto my-8 w-full max-w-4xl px-4" aria-label="Advertisement">
      <p className="mb-2 text-center text-xs uppercase tracking-widest text-slate-400">Advertisement</p>
      <ins className="adsbygoogle" style={{ display: 'block', minHeight: '100px' }} data-ad-client={clientId} data-ad-slot={slotId} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
