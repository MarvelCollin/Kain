# Kain Studio

**Linen and denim, cut plain and made to last.**

[![Kain Studio demo, click for the full video](docs/demo/kain-demo.gif)](docs/demo/kain-demo.mp4)

Click the loop for the full 1080p tour (`docs/demo/kain-demo.mp4`).

Kain Studio is a Shopify storefront for a small linen and denim label. It is a full redesign of Shopify's Horizon theme: an editorial home page that moves like a magazine, a collection page that filters without reloading, a product page that answers "will it fit", and a cart that shows how far the shopper is from free shipping. Everything a merchant would want to change lives in the theme editor as sections, blocks and settings, and every number in this README was measured on the running store.

Preview (store password on request): https://kain-studio-ej9q0361.myshopify.com/?preview_theme_id=191331303496

## Features

### Storefront UX
- Mega menu on desktop and a drawer menu on phones, with predictive search that also lists recently viewed products.
- Collection filters for type, colour, size, price and availability, plus sort, all updated in place. A colour filter takes the grid from 15 products to 4.
- Product cards with colour swatches, a second image on hover and a quick add bar that opens a compact product form.
- Product page with a breadcrumb, colour swatches that switch the gallery, size buttons with a one line fit hint, a size guide drawer (measurements, how to measure, a fit scale), a cloth spec panel and a sticky add to cart bar on phones.
- Cart drawer with a free shipping progress bar and a one tap upsell row. Adding the upsell flips "You are $54 away from free shipping" to "Free shipping unlocked".
- A recently viewed rail that only appears for returning visitors, one screen below the hero.
- Real empty and error states: an empty cart that points back to the collections, a search with no results that suggests cloths and colours, and a 404 that sends people back to the shop.

### Motion
- Full screen hero with sticky copy that stays put while the photo scrolls away.
- A pinned feature image with numbered facts, a hover list that swaps the image beside it, and stacked story cards that slide over each other.
- Rolling-letter buttons, `//` mono kickers and soft reveal on scroll.
- Every animation has a reduced motion fallback.
- Scroll layout shift is 0 on the home, collection and product pages at 1440, 768 and 390 wide, and stays 0 on home and product with the CPU slowed 4x.

### Shopify features
- Built on Horizon 4.5 and Online Store 2.0 JSON templates.
- Section rendering for filters, quick add and the cart drawer, so nothing reloads the page.
- Shopify's product JSON-LD (ProductGroup with a Product and Offer per variant) on every product page; the schema.org validator reports 0 errors and 0 warnings.
- Native checkout, tested up to the payment step.
- Newsletter on Shopify's customer form, with inline validation, a sending state and a success state.

### Merchant editing
- Custom sections, each with a preset: hero, split tiles, sticky feature, highlights, stacked cards, quote, recently viewed and newsletter.
- Product page blocks: size guide, cloth spec and breadcrumb.
- The free shipping threshold, the upsell collection and the empty cart links are theme settings under Theme settings, Kain.

### Performance and SEO
Measured with Lighthouse 12.8 on the preview theme, five mobile runs per page:

| Page | Mobile median | Mobile range | Desktop |
| --- | --- | --- | --- |
| Home | 90 | 88 to 93 | 100 |
| Collection | 89 | 67 to 97 | 100 |
| Product | 87 | 85 to 93 | 100 |

- Accessibility 100 and SEO 100 on every run.
- The hero heading paints at first frame and the hero photo is the only image with `fetchpriority="high"` and a preload; median home LCP on mobile is 1.4 s.
- Horizon modules that a page does not use are not loaded, and product rail images below the hero load lazily.
- What is left in mobile blocking time is Shopify's own platform scripts (web pixels, the Shop account component, shop-js), which the theme cannot remove. Best practices sits at 75 to 79 because that account component sets a third party cookie.

### Tests
`tools/e2e` drives real shopper flows in headless Chrome at 1440, 768 and 390. All 13 steps pass at all three widths with no page errors: mega menu or drawer menu, predictive search, colour filter, sort, quick add, variant swatch, size guide (including Escape), the sticky add to cart bar on phones, the cart drawer with free shipping bar and upsell, checkout to the payment step (no order is placed), recently viewed, the returning visitor rail and the newsletter states. The full review with before and after screenshots is in [docs/review-2026-12-09.md](docs/review-2026-12-09.md).

## Screenshots

| | | |
| --- | --- | --- |
| ![Home hero](docs/demo/shots/01-home-hero.jpg) | ![Pinned feature](docs/demo/shots/02-home-feature.jpg) | ![Mega menu](docs/demo/shots/03-mega-menu.jpg) |
| Home hero | Pinned feature | Mega menu |
| ![Collection filters](docs/demo/shots/04-collection-filters.jpg) | ![Quick add](docs/demo/shots/05-quick-add.jpg) | ![Cart drawer](docs/demo/shots/06-cart-drawer.jpg) |
| Collection with a colour filter | Quick add | Cart drawer and free shipping bar |
| ![Product page](docs/demo/shots/07-product.jpg) | ![Size guide](docs/demo/shots/08-size-guide.jpg) | ![Empty cart](docs/demo/shots/09-empty-cart.jpg) |
| Product page | Size guide drawer | Empty cart |
| ![404](docs/demo/shots/10-not-found.jpg) | ![Theme editor](docs/demo/shots/15-theme-editor.jpg) | ![Schema validator](docs/demo/shots/16-product-schema.jpg) |
| 404 page | Theme editor, sticky feature settings | Product JSON-LD, 0 errors |

| | | |
| --- | --- | --- |
| ![Phone home](docs/demo/shots/11-phone-home.jpg) | ![Phone menu](docs/demo/shots/12-phone-menu.jpg) | ![Phone sticky cart](docs/demo/shots/13-phone-sticky-cart.jpg) |
| Phone home | Phone drawer menu | Phone sticky add to cart |

![Lighthouse, home on mobile, median run](docs/demo/shots/14-lighthouse-mobile.jpg)

Lighthouse report for the median mobile run on the home page.

## Stack

- Shopify Online Store 2.0, Liquid, JSON templates, Horizon 4.5 as the base theme.
- Plain CSS (`theme/assets/kain.css`) and small ES modules (`theme/assets/kain.js`), no build step and no framework.
- Shopify CLI for development and deploys.
- Node.js with Playwright and Lighthouse for the test harness.

## Running it

You need a Shopify store (a free development store works), Node.js 20 or newer and [Shopify CLI](https://shopify.dev/docs/storefronts/themes/tools/cli).

```
cd theme
shopify theme dev --store your-store.myshopify.com
```

`theme dev` serves the theme against the store's products and opens a local preview with hot reload. To upload it as a new unpublished theme instead:

```
shopify theme push --store your-store.myshopify.com --unpublished
```

The demo content (products, collections, menus) was created in the store admin; `tools/store_content.js` and the `tools/patch_*.py` scripts show how it was set up.

### The e2e harness

```
cd tools/e2e
npm install
KAIN_STORE_PASSWORD=... node flows.js 1440
KAIN_STORE_PASSWORD=... node flows.js 768
KAIN_STORE_PASSWORD=... node flows.js 390
KAIN_STORE_PASSWORD=... node lh.js
KAIN_STORE_PASSWORD=... node coldload.js
```

The scripts expect Chrome at its default Windows path; change `executablePath` in `lib.js` on other systems. They log in through the storefront password page, open the preview theme and write screenshots and reports to `tools/e2e/out/` (ignored by git). `lh.js` prints whether `kain.css` was loaded, so a report can never quietly measure the password page.

## Structure

```
theme/
  assets/      kain.css, kain.js and Horizon's assets
  sections/    kain-*.liquid sections plus Horizon's sections
  blocks/      kain-size-guide, kain-cloth-spec, kain-breadcrumb and Horizon's blocks
  snippets/    kn-*.liquid (cards, buttons, shipping bar, upsell, empty cart)
  templates/   JSON templates for home, collection, product, cart, search and 404
  config/      theme settings, including the Kain group
tools/
  e2e/         flows, cold load, Lighthouse
  *.py, *.js   store content setup scripts
assets-src/    product and editorial photos as uploaded
docs/
  demo/        demo video, GIF and screenshots
  review-2026-12-09.md, review-shots/, shots/
  image-manifest.json, reference-notes.md
```

## Credits

- Photography comes from Unsplash, Pexels and Wikimedia Commons, used under the Unsplash License, the Pexels License and Creative Commons or public domain terms. Every file, its author, source and licence is listed in `docs/image-manifest.json`, and the store has a photo credits page.
- The base theme is [Horizon](https://github.com/Shopify/horizon) by Shopify. Kain's sections, blocks, snippets, styles and scripts are added on top of it.
- Kain Studio is a fictional brand made for this portfolio piece. The products, prices and copy are invented, and no orders are fulfilled.
