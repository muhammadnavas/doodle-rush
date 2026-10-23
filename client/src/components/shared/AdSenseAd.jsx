import { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_ADSENSE_CLIENT || 'ca-pub-3178890004220108';
const SLOT_ID = import.meta.env.VITE_ADSENSE_LANDING_SLOT || '2428558995';
const VALID_CLIENT_ID = /^ca-pub-\d{16}$/.test(CLIENT_ID);
const ADSENSE_SCRIPT_ID = 'doodlerush-adsense-script';

function loadAdSense() {
  if (!VALID_CLIENT_ID || typeof document === 'undefined') return false;
  if (!document.getElementById(ADSENSE_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT_ID}`;
    document.head.appendChild(script);
  }
  return true;
}

/**
 * A reserved ad placement for the landing page only.
 * Set VITE_ADSENSE_CLIENT and VITE_ADSENSE_LANDING_SLOT in the Vercel project
 * Publisher ID is public and prefilled; set VITE_ADSENSE_LANDING_SLOT after creating
 * a display ad unit. The component remains invisible until a valid slot is configured.
 */
export default function AdSenseAd() {
  const adRef = useRef(null);
  const configured = VALID_CLIENT_ID && /^\d+$/.test(SLOT_ID);

  useEffect(() => {
    // The publisher script also serves as AdSense site-connection verification,
    // so load it as soon as a real publisher ID exists, even before a slot is made.
    if (!VALID_CLIENT_ID) return;
    loadAdSense();
    if (!configured || !adRef.current || adRef.current.dataset.requested === 'true') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      adRef.current.dataset.requested = 'true';
    } catch (error) {
      // AdSense may not initialize until the account/site is approved or the
      // script finishes loading. Avoid breaking the game UI if it is blocked.
      if (import.meta.env.DEV) console.info('AdSense is not available yet.', error);
    }
  }, [configured]);

  if (!configured) return null;

  return (
    <aside className="mx-auto my-8 w-full max-w-4xl px-4" aria-label="Advertisement">
      <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Advertisement</p>
      <div className="min-h-[100px] overflow-hidden rounded-xl border border-slate-200/10 bg-slate-900/30 sm:min-h-[120px]">
        <ins
          ref={adRef}
          className="adsbygoogle"
          style={{ display: 'block', minHeight: 100 }}
          data-ad-client={CLIENT_ID}
          data-ad-slot={SLOT_ID}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
