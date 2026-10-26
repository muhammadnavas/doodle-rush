import { useEffect, useRef } from 'react';

const CLIENT_ID = import.meta.env.VITE_ADSENSE_CLIENT || 'ca-pub-3178890004220108';
const SLOT_ID = import.meta.env.VITE_ADSENSE_LANDING_SLOT || '2428558995';
const VALID_CLIENT_ID = /^ca-pub-\d{16}$/.test(CLIENT_ID);
const ADSENSE_SCRIPT_ID = 'doodlerush-adsense-script';

function loadAdSense() {
  if (!VALID_CLIENT_ID || typeof document === 'undefined') return Promise.reject(new Error('Invalid AdSense client ID'));
  if (window.adsbygoogle) return Promise.resolve();

  const existing = document.getElementById(ADSENSE_SCRIPT_ID);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', reject, { once: true });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT_ID}`;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

/**
 * Landing-page ad slot. AdSense is only requested shortly before this reserved
 * placement scrolls into view, keeping third-party work off the initial render.
 */
export default function AdSenseAd() {
  const containerRef = useRef(null);
  const adRef = useRef(null);
  const configured = VALID_CLIENT_ID && /^\d+$/.test(SLOT_ID);

  useEffect(() => {
    if (!configured || !containerRef.current || !adRef.current) return undefined;

    let cancelled = false;
    const requestAd = async () => {
      if (adRef.current?.dataset.requested === 'true') return;
      try {
        await loadAdSense();
        if (cancelled || !adRef.current || adRef.current.dataset.requested === 'true') return;
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        adRef.current.dataset.requested = 'true';
      } catch (error) {
        // Ad blocking or a not-yet-approved AdSense account must not affect gameplay.
        if (import.meta.env.DEV) console.info('AdSense is not available yet.', error);
      }
    };

    const element = containerRef.current;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          requestAd();
        }
      }, { rootMargin: '300px 0px' });
      observer.observe(element);
      return () => {
        cancelled = true;
        observer.disconnect();
      };
    }

    requestAd();
    return () => { cancelled = true; };
  }, [configured]);

  if (!configured) return null;

  return (
    <aside ref={containerRef} className="mx-auto my-8 w-full max-w-4xl px-4" aria-label="Advertisement">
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
