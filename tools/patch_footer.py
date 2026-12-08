import sys; sys.path.insert(0, 'tools')
from jsonfile import load, save
p = 'theme/sections/footer-group.json'; head, d = load(p)
f = d['sections']['footer_m9NzUG']
f['settings'].update({"section_width": "page-width", "gap": 32, "background_color": "#1c1b18", "padding-block-start": 72, "padding-block-end": 24})
f['blocks'] = {
  "about": {"type": "text", "settings": {"text": "<p>// Kain Studio</p><p>Linen, denim and plain good basics from our workroom in Bandung. Made in small runs, mended for life.</p>", "width": "100%", "max_width": "narrow", "alignment": "left", "type_preset": "rte", "font": "var(--font-body--family)", "font_size": "0.875rem", "color": "#f5f2eb", "padding-block-start": 0, "padding-block-end": 0, "padding-inline-start": 0, "padding-inline-end": 0}},
  "menu_shop": {"type": "menu", "settings": {"menu": "footer-shop", "heading": "Shop", "menu_spacing": 10, "show_as_accordion": True, "accordion_icon": "plus", "accordion_dividers": True, "heading_preset": "h6", "link_preset": "paragraph", "text_color": "#f5f2eb"}},
  "menu_help": {"type": "menu", "settings": {"menu": "footer", "heading": "Help", "menu_spacing": 10, "show_as_accordion": True, "accordion_icon": "plus", "accordion_dividers": True, "heading_preset": "h6", "link_preset": "paragraph", "text_color": "#f5f2eb"}},
  "wordmark": {"type": "jumbo-text", "settings": {"text": "KAIN", "text_color": "#f5f2eb"}}
}
f['block_order'] = ["about", "menu_shop", "menu_help", "wordmark"]
u = d['sections']['footer_utilities_jLGE8U']
u['settings'].update({"background_color": "#1c1b18", "divider_color": "#3a3833", "padding-block-start": 20, "padding-block-end": 28})
for k, b in u['blocks'].items():
    if b['type'] == 'footer-copyright': b['settings']['show_powered_by'] = False
save(p, head, d)
