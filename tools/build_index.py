import json, sys
IMG = lambda n: f"shopify://shop_images/kain-editorial-{n}.jpg"

def product_list(title, kicker, collection, button, layout='carousel', maxp=8):
    return {
      "type": "product-list",
      "blocks": {
        "static-header": {
          "type": "_product-list-content", "static": True,
          "settings": {"content_direction": "row", "vertical_on_mobile": False, "horizontal_alignment": "space-between",
                       "vertical_alignment": "flex-end", "align_baseline": True, "gap": 12, "width": "fill", "width_mobile": "fill",
                       "height": "fit", "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0},
          "blocks": {
            "heading": {"type": "_product-list-text", "settings": {"text": f"<p>{kicker}</p><h3>{title}</h3>", "width": "fit-content", "alignment": "left", "type_preset": "h3", "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}},
            "button": {"type": "_product-list-button", "settings": {"label": button, "style_class": "link", "width": "fit-content", "width_mobile": "fit-content"}}
          },
          "block_order": ["heading", "button"]
        },
        "static-product-card": {
          "type": "_product-card", "static": True,
          "settings": {"product_card_gap": 6, "border": "none", "border_radius": 0, "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0},
          "blocks": {
            "gallery": {"type": "_product-card-gallery", "settings": {"image_ratio": "portrait", "border": "none", "border_radius": 0, "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}},
            "title": {"type": "product-title", "settings": {"width": "100%", "alignment": "left", "type_preset": "rte", "font": "var(--font-body--family)", "font_size": "0.8125rem", "padding-block-start": 6, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}},
            "price": {"type": "price", "settings": {"show_sale_price_first": True, "type_preset": "paragraph", "width": "100%", "alignment": "left", "font": "var(--font-body--family)", "font_size": "0.8125rem", "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}},
            "swatches": {"type": "swatches", "settings": {"product_swatches_alignment": "flex-start", "product_swatches_alignment_mobile": "flex-start", "product_swatches_padding_top": 2}}
          },
          "block_order": ["gallery", "title", "price", "swatches"]
        }
      },
      "settings": {"collection": collection, "layout_type": layout, "carousel_on_mobile": True, "max_products": maxp, "columns": 4,
                   "mobile_columns": "2", "mobile_card_size": "60cqw", "columns_gap": 30, "rows_gap": 40, "icons_style": "arrow", "icons_shape": "square",
                   "section_width": "page-width", "horizontal_alignment": "flex-start", "gap": 24,
                   "background_color": "{{ settings.color_palette.background }}", "padding-block-start": 90, "padding-block-end": 90}
    }

def blocks(kind, items):
    out = {}; order = []
    for i, it in enumerate(items):
        k = f"{kind}_{i+1}"; out[k] = {"type": kind, "settings": it}; order.append(k)
    return out, order

sections = {}
order = []

def add(key, sec):
    sections[key] = sec; order.append(key)

add("hero", {"type": "kain-hero", "settings": {
    "image": IMG("coast-dunes"), "height": "full", "overlay": 20,
    "kicker": "// Season 04 · Linen and indigo",
    "heading": "Cloth for long, warm days",
    "text": "Linen, denim and plain good basics, cut in small runs and made to be worn hard.",
    "button_label": "Shop new in", "button_link": "shopify://collections/new-in"}})

b, o = blocks("tile", [
  {"image": IMG("linen-folded-stack"), "kicker": "// The linen room", "heading": "Linen, washed until it gives", "text": "Lithuanian flax, garment dyed in six earth colours.", "button_label": "Shop linen", "link": "shopify://collections/linen"},
  {"image": IMG("denim-stack"), "kicker": "// The denim shelf", "heading": "Denim that keeps the record", "text": "Okayama selvedge, rinsed once and left for you to fade.", "button_label": "Shop denim", "link": "shopify://collections/denim"},
])
add("tiles", {"type": "kain-split-tiles", "blocks": b, "block_order": o, "settings": {}})

add("new_in", product_list("New this season", "// 01 The season", "all", "Shop everything"))

b, o = blocks("fact", [
  {"title": "Woven slowly", "text": "Our linen runs on narrow looms at a third of modern speed, so the yarn keeps its slub and the cloth keeps its weight."},
  {"title": "Dyed as a garment", "text": "We sew first and dye after. Seams take the colour a shade deeper and nothing shrinks after it reaches you."},
  {"title": "Rope-dyed indigo", "text": "The denim yarn is dipped in indigo again and again, leaving a white core that shows through as it wears."},
  {"title": "Mended for free", "text": "Split a seam or wear through a knee and we will repair it, for as long as you own the piece."},
])
add("feature", {"type": "kain-sticky-feature", "blocks": b, "block_order": o, "settings": {
    "image": IMG("loom"), "kicker": "// How it is made", "heading": "Slow cloth, short runs",
    "text": "<p>Every Kain piece starts as a bolt of cloth we chose by hand. We make each style in runs of a few hundred, then we stop.</p>",
    "button_label": "Read about our cloth", "button_link": "shopify://pages/about"}})

b, o = blocks("item", [
  {"collection": "linen", "image": IMG("linen-closeup"), "caption": "// 230 gsm Lithuanian linen"},
  {"collection": "denim", "image": IMG("denim-selvedge"), "caption": "// 13.5 oz Okayama selvedge"},
  {"collection": "tops", "image": IMG("shirt-rail"), "caption": "// Shirts, tees and polos"},
  {"collection": "bottoms", "image": IMG("rolled-cuff"), "caption": "// Trousers, chinos and shorts"},
  {"collection": "outerwear", "image": IMG("pattern-table"), "caption": "// Cut on our own patterns"},
  {"collection": "jersey-and-knits", "image": IMG("jersey-texture"), "caption": "// Loopback and jersey"},
])
add("highlights", {"type": "kain-highlights", "blocks": b, "block_order": o, "settings": {
    "kicker": "// Shop by cloth", "text": "Six families of cloth, chosen for how they wear in heat and how they look in five years."}})

add("denim_rail", product_list("The denim edit", "// 02 Denim", "denim", "Shop all denim"))

b, o = blocks("card", [
  {"image": IMG("indigo-yarn"), "media_side": "right", "panel_color": "#1f2b47", "kicker": "// 01 The mill", "heading": "Where the colour starts",
   "text": "<p>Our denim mill in Okayama still rope-dyes its yarn. It takes longer and costs more, and it is the reason the fades come out sharp instead of muddy.</p>",
   "button_label": "Shop denim", "link": "shopify://collections/denim"},
  {"image": IMG("sunlit-workroom"), "media_side": "left", "panel_color": "#1c1b18", "kicker": "// 02 The workroom", "heading": "Cut and sewn in small runs",
   "text": "<p>Patterns are drafted in our studio and graded by hand. Each run is a few hundred pieces, sewn by a workshop we visit every season.</p>",
   "button_label": "Our cloth", "link": "shopify://pages/about"},
  {"image": IMG("sunlit-bedroom"), "media_side": "right", "panel_color": "#4a3d30", "kicker": "// 03 The long wear", "heading": "Better in the fifth summer",
   "text": "<p>Linen softens, denim fades, loopback relaxes. We design for the version you will have in five years, then we fix it if it breaks.</p>",
   "button_label": "Shop linen", "link": "shopify://collections/linen"},
])
add("stack", {"type": "kain-stacked-cards", "blocks": b, "block_order": o, "settings": {}})

add("quote", {"type": "kain-quote", "settings": {"image": IMG("dry-grass"), "overlay": 35,
    "quote": "We would rather make one shirt you wear for ten summers than ten you forget by autumn.", "cite": "// The Kain workroom"}})

add("recent", {"type": "kain-recently-viewed", "settings": {"heading": "Recently viewed", "kicker": "// Pick up where you left off"}})

json.dump({"sections": sections, "order": order}, open(sys.argv[1], "w", newline="\n", encoding="utf-8"), indent=2, ensure_ascii=False)
