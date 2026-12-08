# Kain Studio, a Shopify Horizon redesign

Kain Studio is a fictional linen and denim label from Bandung. This repo is a full redesign of Shopify's Horizon theme for it, built as a portfolio piece: an editorial home page, a shoppable collection and product page, and a cart that pushes toward free shipping.

Preview (store password on request): https://kain-studio-ej9q0361.myshopify.com/?preview_theme_id=191331303496

![Home hero at 1440](docs/review-shots/after-home-hero-1440.jpg)

## What is in it

- Home: full screen hero with sticky copy, split image tiles, product rails, a pinned feature image with numbered facts, a hover list that swaps the image, stacked sticky story cards, a quote and a recently viewed rail that only appears for returning visitors.
- Navigation: transparent header that turns solid on scroll, mega menu on desktop, drawer on mobile, predictive search that also shows recently viewed products.
- Collection: horizontal filters with a drawer on mobile, sort, colour swatches on cards, a quick add bar on hover and a full width card every few rows on mobile.
- Product: breadcrumb, colour swatches, size buttons with a fit hint, a size guide drawer with measurements, how to measure and a fit scale, a cloth spec block, a sticky add to cart bar on mobile, recommendations and recently viewed.
- Cart: drawer with a free shipping progress bar and an upsell row, and an empty state that links back to the collections.
- Details: rolling-letter buttons, `//` mono kickers, newsletter with inline validation, sending and success states, a 404 that sends people back to the cloth, and reduced motion overrides for every animation.

## For merchants

Every Kain section ships with a preset and editable copy, images and blocks: hero, split tiles, sticky feature, highlights, stacked cards, quote, recently viewed and newsletter, plus size guide, cloth spec and breadcrumb blocks for the product page. The free shipping threshold, upsell collection and empty cart suggestions live under Theme settings, Kain.

## Repo layout

- `theme/` the Shopify theme (Horizon 4.5 base, Kain sections, snippets, `assets/kain.css` and `assets/kain.js`).
- `tools/e2e/` headless Chrome checks: real user flows at 1440, 768 and 390, cold load and scroll layout shift runs, and Lighthouse on the preview theme behind the storefront password.
- `docs/` design reference notes, the image manifest with photo credits, and the latest review with before and after screenshots.

## Running the checks

```
cd tools/e2e
npm install
KAIN_STORE_PASSWORD=... node flows.js 1440
KAIN_STORE_PASSWORD=... node flows.js 390
KAIN_STORE_PASSWORD=... node lh.js
```

## Credits

Photography comes from Unsplash, Pexels and Creative Commons or public domain sources under their licences. Every file, author, source and licence is listed in `docs/image-manifest.json`, and the store has a photo credits page.
