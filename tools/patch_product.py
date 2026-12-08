import sys; sys.path.insert(0, 'tools')
from jsonfile import load, save
p = 'theme/templates/product.json'; head, d = load(p)
m = d['sections']['main']
m['settings'].update({"equal_columns": True, "gap": 32, "enable_sticky_add_to_cart": True})
m['blocks']['media-gallery']['settings'].update({"media_presentation": "grid", "media_columns": "one", "image_gap": 4, "aspect_ratio": "adapt", "media_fit": "cover", "constrain_to_viewport": False, "slideshow_mobile_controls_style": "counter"})
pd = m['blocks']['product-details']
pd["settings"].update({"gap": 24, "sticky_details_desktop": True, "padding-block-start": 40, "padding-block-end": 40, "padding-inline-start": 0, "padding-inline-end": 0})
b = pd['blocks']
b['variant_picker_R3rGDr']['settings'].update({"show_swatches": True})
b['kain_breadcrumb'] = {"type": "kain-breadcrumb", "settings": {}}
b['kain_size_guide'] = {"type": "kain-size-guide", "settings": {"size_label": "Size guide", "fit_label": "Fit guide", "measure_note": "Still unsure? Write to us with your height and usual size and we reply within a day."}}
b['kain_delivery'] = {"type": "text", "settings": {"text": "<p>Ships in 2 to 4 days. Free shipping over $150, free returns within 30 days and free repairs for life.</p>", "width": "100%", "alignment": "left", "type_preset": "rte", "font": "var(--font-body--family)", "font_size": "0.8125rem", "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}}
b['kain_cloth_spec'] = {"type": "kain-cloth-spec", "settings": {"kicker": "// Cloth:", "labels": "Weight, Breathability, Structure, Stretch"}}
order = ['kain_breadcrumb', 'group_icgrde', 'divider_VJhene', 'variant_picker_R3rGDr', 'kain_size_guide', 'buy_buttons_eYQEYi', 'kain_delivery', 'text_aEtTtq', 'kain_cloth_spec']
pd['block_order'] = order
r = d['sections']['product_recommendations_qggXJq']
r['settings'].update({"layout_type": "carousel", "carousel_on_mobile": True, "columns": 4, "columns_gap": 30, "rows_gap": 40, "section_width": "page-width", "icons_shape": "square", "padding-block-start": 90, "padding-block-end": 40})
r['blocks']['text_cbcgyb']['settings'].update({"text": "<p>// You may also like</p><h3>Worn with it</h3>", "type_preset": "h3"})
card = r['blocks']['static-product-card']
card['blocks']['product_card_gallery_DNizbJ']['settings']['image_ratio'] = 'portrait'
for k in ('product_title_M7MJkb',):
    card['blocks'][k]['settings'].update({"font_size": "0.8125rem", "padding-block-start": 6})
card['blocks']['price_gLWgA6']['settings'].update({"type_preset": "paragraph", "font_size": "0.8125rem"})
card['blocks']['swatches_kn'] = {"type": "swatches", "settings": {"product_swatches_alignment": "flex-start", "product_swatches_alignment_mobile": "flex-start", "product_swatches_padding_top": 2}}
card['block_order'] = card.get('block_order', []) + ['swatches_kn'] if 'swatches_kn' not in card.get('block_order', []) else card['block_order']
d['sections']['kain_recent'] = {"type": "kain-recently-viewed", "settings": {"heading": "Recently viewed", "kicker": "// Pick up where you left off"}}
if 'kain_recent' not in d['order']: d['order'].append('kain_recent')
save(p, head, d)
p = 'theme/config/settings_data.json'; head, s = load(p)
s['current'].update({"kn_free_shipping_threshold": 150, "kn_upsell_collection": "jersey-and-knits", "kn_upsell_heading": "// Goes well with", "kn_reveals": True, "show_variant_image": False, "variant_swatch_width": 22, "variant_swatch_height": 22, "variant_swatch_radius": 0})
save(p, head, s)
