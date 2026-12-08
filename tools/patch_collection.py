import sys; sys.path.insert(0, 'tools')
from jsonfile import load, save
p = 'theme/templates/collection.json'; head, d = load(p)
s = d['sections']['section']
s['blocks']['text_tqQTNE']['settings'].update({"text": "<p>// Shop by collection</p><h1>{{ closest.collection.title }}</h1>", "type_preset": "h2"})
s['blocks']['text_twGGkJ']['settings'].update({"max_width": "narrow"})
s['settings'].update({"padding-block-start": 56, "padding-block-end": 24})
m = d['sections']['main']
m['settings'].update({"columns_gap_horizontal": 32, "columns_gap_vertical": 40, "mobile_product_card_size": "small"})
m['blocks']['filters']['settings'].update({"text_label_case": "default", "show_swatch_label": True})
c = m['blocks']['product-card']
c['blocks']['card-gallery']['settings']['image_ratio'] = 'portrait'
c['blocks']['product_title_4nY4eT']['settings'].update({"font_size": "0.8125rem", "padding-block-start": 6})
c['blocks']['price_EzJzMm']['settings'].update({"type_preset": "paragraph", "font_size": "0.8125rem"})
c['blocks']['swatches_kn'] = {"type": "swatches", "settings": {"product_swatches_alignment": "flex-start", "product_swatches_alignment_mobile": "flex-start", "product_swatches_padding_top": 2}}
if 'swatches_kn' not in c['block_order']: c['block_order'].append('swatches_kn')
save(p, head, d)
