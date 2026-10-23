# Google AdSense setup for DoodleRush

Ad serving is disabled until real AdSense IDs are configured. No publisher or ad-slot IDs are hard-coded.

## After creating your AdSense account

1. Add `https://doodle-rush.vercel.app/` in the Sites section of Google AdSense and complete the application/review steps.
2. Create a display ad unit and configure these variables in the Vercel **frontend/client** project:
   - `VITE_ADSENSE_CLIENT=ca-pub-<your-publisher-number>`
   - `VITE_ADSENSE_LANDING_SLOT=<your-display-ad-unit-slot-number>`
3. Redeploy the frontend after setting the variables.
4. Complete any verification and account/site approval steps shown in AdSense. Ads will not serve before approval.

## Placement choice

The integration renders one responsive, manually placed ad below the landing-page informational content. It is not placed over room creation/join controls and is not mounted in lobby or gameplay routes. Keep Auto ads and overlay formats disabled in AdSense if you want this strict placement control.

## Before ads go live

- Do not create `ads.txt` until AdSense provides the exact publisher record. Then publish Google's exact line at `client/public/ads.txt` if instructed.
- Publish a privacy policy explaining advertising cookies and personalized ads, and implement any consent requirements that apply to your visitors.
- Validate the site and follow the AdSense review instructions in your account.
