import json, re
def load(p):
    raw = open(p, encoding='utf-8', newline='').read()
    m = re.match(r'\s*/\*.*?\*/\s*', raw, re.S)
    head = m.group(0) if m else ''
    return head, json.loads(raw[len(head):])
def save(p, head, data):
    open(p, 'w', encoding='utf-8', newline='\n').write(head + json.dumps(data, indent=2, ensure_ascii=False) + '\n')
