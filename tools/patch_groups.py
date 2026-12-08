import sys; sys.path.insert(0, 'tools')
from jsonfile import load, save
p = 'theme/sections/header-group.json'; head, d = load(p)
ann = d['sections']['header_announcements_9jGBFp']
msgs = ["Free shipping on orders over $150", "Free repairs for the life of every piece", "Season 04 linen is in, in six earth colours"]
ann['blocks'] = {}; ann['block_order'] = []
for i, m in enumerate(msgs):
    k = f"announcement_{i+1}"
    ann['blocks'][k] = {"type": "_announcement", "settings": {"text": m, "font": "var(--font-accent--family)", "font_size": "0.75rem", "letter_spacing": "normal", "case": "uppercase"}, "blocks": {}}
    ann['block_order'].append(k)
ann['settings'].update({"speed": 5, "section_width": "full-width", "background_color": "#1c1b18", "text_color": "#f5f2eb", "divider_width": 0, "padding-block-start": 8, "padding-block-end": 8})
h = d['sections']['header_section']
h['settings'].update({"logo_position": "center", "menu_position": "center", "menu_row": "bottom", "search_position": "left", "search_row": "top",
    "show_country": False, "show_language": False, "section_width": "full-width", "section_height": "compact", "enable_sticky_header": "always",
    "divider_width": 0, "border_width": 1, "bottom_border_color": "#dcd5c6",
    "enable_transparent_header_home": True, "home_inverse_logo": False, "text_color_transparent_home": "#fbf9f4"})
h['blocks']['header-menu']['settings'].update({"type_font_primary_size": "0.8125rem", "menu_font_style": "regular", "menu_style": "featured_collections", "featured_collections_aspect_ratio": "1 / 1", "drawer_accordion": True, "drawer_dividers": True})
save(p, head, d)
p = 'theme/sections/footer-group.json'; head, d = load(p)
print(d['order'], [ (k, v['type']) for k, v in d['sections'].items()])
if 'kain_newsletter' not in d['sections']:
    d['sections']['kain_newsletter'] = {"type": "kain-newsletter", "blocks": {
        "usp_1": {"type": "usp", "settings": {"title": "Free shipping over $150", "text": "Tracked and carbon offset, two to four days."}},
        "usp_2": {"type": "usp", "settings": {"title": "30 day returns", "text": "Unworn and unwashed, we refund in full."}},
        "usp_3": {"type": "usp", "settings": {"title": "Repairs for life", "text": "Send it back worn through and we mend it free."}},
        "usp_4": {"type": "usp", "settings": {"title": "Small runs", "text": "A few hundred of each style, then we stop."}}},
        "block_order": ["usp_1", "usp_2", "usp_3", "usp_4"], "settings": {}}
    d['order'].insert(0, 'kain_newsletter')
save(p, head, d)
