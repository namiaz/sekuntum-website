# Sekuntum Snap landing page

Lives at `site/snap/` and is served at `/snap/` (e.g. https://sekuntum.my/snap/).
Plain HTML, CSS and JS like the rest of the site: no build step, no libraries.

```
site/snap/index.html   page markup + SNAP_CONFIG (CTA link and prices)
site/snap/snap.css     styles, design tokens at the top
site/snap/snap.js      interactions (camera demo, film scroll, envelope, live wall)
site/snap/img/         web-sized WebP crops of real Sekuntum event photos, QR, share image
```

## Before launch

1. **Purchase link.** In `index.html`, set `SNAP_CONFIG.createEventUrl` to the Snap
   app's package / checkout page. Until it is set, every "Create your event" button
   opens WhatsApp with a pre-filled message.
2. **Prices.** Set `SNAP_CONFIG.prices.digital` (and `print` if there is a fixed
   price). Empty values show "Price coming soon" / "Quoted per event".
3. **FAQ answers marked `data-verify`** describe app behaviour. Check them against
   the live app: iPhone/Android, private browsing, roll size, weak internet.
4. **Domain.** Canonical, Open Graph URLs and the QR code (`img/qr-demo.svg`) point to
   `https://sekuntum.my/snap/`. If Snap lives elsewhere, update those and regenerate
   the QR (`segno` in Python).

## What is sample content
Everything in the demos is sample content, labelled as such on the page: the couple
"Sarah & Adam", guest names, wishes, gallery counts and times. The camera demo never
asks for camera access and uploads nothing. The live wall is a local simulation.
The photos are real Sekuntum event photos that already appear on the main site.

> **Moved (10 Dec 2026).** The Snap landing page now lives in the `sekuntum-polaroid` repo (`guest-camera/public/`) and is served at https://snap.sekuntum.my/. `site/snap/` here is only a forwarding stub, and the homepage links go to snap.sekuntum.my. This note is kept for history.
