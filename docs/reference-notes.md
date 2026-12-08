# Reference notes: shackleton.com/en-id

Studied 2026-12-08 in an isolated Brave page through chrome-devtools: the home page, one collection (`/collections/men`) and one product page (Knox jacket), at 1440 and 390. No crawling. Nothing below is copied into Kain Studio as text, photos, logo or name; these are notes on structure, feel and technique.

## Platform and build
- Custom Shopify OS 2.0 theme, BEM-ish prefixed classes (`hd-` header, `sec-` sections, `blk-` blocks, `prd-` product, `clc-` collection, `drw-` drawers, `psh-` push cart, `fz-` type scale).
- No GSAP, Lenis, Barba or Swiper. Motion is plain CSS transitions plus small custom elements (`lazy-video`, `product-card-media`, `css-carousel`, `sticky-header`, `push-cart`). Sliders use keen-slider on the PDP only.
- Many separate small JS files, each deferred. Third-party apps (Klaviyo, Rebuy, Swym, consent) add most of the weight.

## Tokens
- Colour: near-black `#131313` brand, white background, `#e4e4e4` borders, `#666` secondary text, an off-white panel (`~#f3f2ee`) for split sections, and a single warm accent (burnt orange) for kickers and tech bars.
- Spacing: `--Site_Margin` 30px, `--Grid_Gutter` 30px, `--Section_Margin` 90px. 12 column grid on desktop.
- Radius 2px on buttons, inputs and swatches. Almost no shadows.

## Type
- One grotesk (ABC Monument Grotesk) at weight 400 for everything, headings never bold. Sizes step 11, 12, 13, 14, 16, 18, 24, 30 and big display (~48 to 64) with line-height 120% and +1% tracking.
- A monospace (Apercu Mono) at 11px uppercase for kickers, breadcrumbs, locations and labels, often prefixed with `//`.
- Display headings in uppercase only for big statements; product names and body in sentence case.

## Header and navigation
- Fixed header, transparent over the hero with white text, three rows: announcement bar (rotating messages, fade 1s), utility row (search field left, wordmark centre, wishlist, account and bag icons right), and a centred nav row.
- On scroll the announcement bar slides up (`translateY(-30px)`, 0.3s) and the wordmark collapses to the symbol only. Header gets `backdrop-filter: blur(10px)` with a gradient so the blur fades out downward; on light pages it turns solid white.
- The search field is a real input with an animated placeholder that types category names ("Search for... Jackets", "Sweater", "T-Shirts").
- Mega menu: hovering a nav item opens a full-width dropdown revealed by `clip-path` (0.2s, 0.1s delay), links fade in (opacity 0.4s), with promo image cards that scale on hover (0.4s). A page backdrop fades in behind it.
- Mobile: hamburger and wishlist left, symbol centre, account and bag right; drawer navigation.

## Home page sections (top to bottom)
1. Full-bleed hero, 100vh, autoplay muted video with a poster image, 20% overlay. Content centred, `position: sticky; top: 40vh` so the copy stays put while the media scrolls. Mono kicker, uppercase display heading, one line, one button.
2. Double CTA: two 50/50 full-height image tiles, copy bottom-left (kicker, 30px heading, line, button). Image scales from 1.03 to 1 on hover.
3. Product carousel: heading left, "Shop all" link plus arrows right, 4 cards across.
4. Parallax feature: media is `position: sticky; height: 100vh` behind the section, copy and four cards scroll over it, a gradient overlay darkens the lower half.
5. Highlights: split, left full-height image with a caption, right off-white panel with a list of category names at ~30px; hovering a name swaps the left image and dims the others to 50%, an arrow marks the active one.
6. Image and text pairs: dark panel with centred copy next to a full-height photo, alternating sides.
7. Stacked CTA cards: full-viewport cards that stack with `position: sticky; top: 0` as you scroll; copy slides up 64px and buttons reveal with `clip-path` on hover.
8. Scroll chapters: a pinned area where chapter titles (50% opacity, active 100%) switch the media, which slides up with `translate3d`.
9. UGC row, then a full-bleed photo with a quote and the mark, then the footer (trust points, newsletter, accordion columns on mobile using `grid-template-rows` 0fr to 1fr).

## Product card
- Portrait image, aspect 2100/3000 (~0.7), plain light grey studio background, no border or radius.
- Hover: second image fades in (opacity and `scale(1.02)` to 1, 0.2s); a "Quick Add" bar reveals from the bottom with `clip-path: inset(100% 0 0)` to `inset(0)` (0.3s); wishlist icon fades in.
- Below: name (13px), price on the left, small square colour swatches on the right with "+N" overflow; hovering one swatch dims the rest to 0.4.
- Touch: images are a horizontal scroller with dots; the first card "peeks" once (keyframe -32px and back) to hint swiping.
- Cards use CSS subgrid so names and prices line up across a row.

## Collection page
- Banner: mono breadcrumb, mono kicker, 30px title, one line of copy, on white.
- Grid: 3 columns on desktop (toggle 3 or 4), 2 on mobile with every third card spanning both columns (`nth-child(3n)`), 30px gutter, promo tiles can span 2.
- Filter bar: a dark bar fixed to the bottom of the viewport inset by the site margin (2px radius) holding filter groups, the column toggle and sort. It hides with `clip-path` when the footer arrives.
- Filters open a 500px drawer from the left with accordions, colour chips with counts, a sort group and a full-width "Apply" button; the page behind is blurred heavily.

## Product page
- Split 50/50 under the header. Left: gallery slider, each slide `100vh - header`, vertical 40px thumbnails on the left edge (desktop only), small arrow controls bottom-right, a progress bar on mobile.
- Right: narrow centred column (~440px). Mono breadcrumb of collections, 24px name, price and review stars, a tag chip, colour as image swatches, size as boxed buttons (2px radius) with "Size Guide" and "Fit Guide" links, delivery and warranty line, full-width black "Add To Bag" with an icon cell divided by a hairline.
- Below: USP strip, long description, feature rows with line icons on an off-white panel, technical specification with segmented rating bars in the accent colour, key features numbered `// 01`, size guide tabs (measurements, how to measure, fit), shop the look, reviews, recommendations.
- Mobile: no sticky add to cart (we add one in Kain).

## Buttons and micro motion
- Button = text cell plus an arrow cell separated by a vertical hairline. On hover each character rolls up: every letter is a span with `::after` holding the same letter at `translateY(100%)`, the span moves to `-100%` with `cubic-bezier(.19,1,.22,1)` 0.6s and a per-character delay. The arrow slides out and back in (0.4s, 0.1s delay).
- Drawers: opacity 0.2s with delayed visibility, backdrop 0.5s. Cart is a "push cart" drawer from the right.
- Every transition has a `prefers-reduced-motion: reduce` override setting it to none.

## Imagery treatment
- Two families: editorial landscape photography (cold, desaturated, low sun, people working outdoors) for hero and feature tiles, and studio product shots on a flat warm grey for cards and the PDP. Overlays only where text sits on photos.

## What Kain takes and how it adapts
- Take: the type system (one grotesk at 400 plus a mono for labels), the 30px margin and gutter grid, transparent header that collapses on scroll, clip-path mega menu, sticky hero copy, sticky parallax feature, highlights list that swaps the image, stacked sticky cards, card hover (second image plus clip-path quick add), floating filter bar plus left filter drawer, 50/50 PDP with a tall gallery, rolling-letter buttons, reduced motion overrides.
- Adapt: Kain is linen, denim and basics from a warm climate, so the cold teal and snow palette becomes warm sand, unbleached linen, indigo and charcoal; landscape photography becomes fabric close-ups, workrooms and sunlit interiors; the accent becomes an indigo or rust thread colour. No video hero (still image keeps LCP fast). Fonts are free Shopify font-library faces, not Monument or Apercu.
