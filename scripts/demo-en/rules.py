# Origen: reglas para frases repetidas de las demos de ATP y Group RL (ALIVE, dic 2026)
import re, json
FAM = {f['name']: f['nameEn'] for f in json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'familias.json')))}
FAM.update({k.lower(): v.lower() for k, v in list(FAM.items())})
def fam(x): return FAM.get(x) or FAM.get(x.lower())
def rules(s, D):
    def t(x): return D.get(x) or fam(x) or x
    pats = [
        (r'(.+) \| ATP Solutions', lambda m: f'{t(m[1])} | ATP Solutions' if t(m[1]) != m[1] else None),
        (r'Familia · código (\w+)', lambda m: f'Family · code {m[1]}'),
        (r'Subfamilia · código ([\w-]+)', lambda m: f'Subfamily · code {m[1]}'),
        (r'(ATP \w+) · código ([\w-]+)', lambda m: f'{m[1]} · code {m[2]}'),
        (r'(\d+) subfamilias', lambda m: f'{m[1]} subfamil{"y" if m[1]=="1" else "ies"}'),
        (r'(\d+) subfamilias · (\d+) familias', lambda m: f'{m[1]} subfamilies · {m[2]} famil{"y" if m[2]=="1" else "ies"}'),
        (r'(\d+) subfamilias · (.+)', lambda m: f'{m[1]} subfamil{"y" if m[1]=="1" else "ies"} · {m[2]}'),
        (r'Familia · (\d+) subfamilias', lambda m: f'Family · {m[1]} subfamil{"y" if m[1]=="1" else "ies"}'),
        (r'Ver (\d+) subfamilias', lambda m: f'See {m[1]} subfamilies'),
        (r'Cotizar (.+)', lambda m: f'Request a quote for {lower_first(t(m[1]))}' if t(m[1]) != m[1] else None),
        (r'(.+) · (ATP \w+)', lambda m: f'{t(m[1])} · {m[2]}' if t(m[1]) != m[1] else None),
    ]
    for p, f in pats:
        m = re.fullmatch(p, s)
        if m:
            r = f(m)
            if r: return r
    return None
def lower_first(x): return x[0].lower() + x[1:] if x and not x.startswith(('ATP', 'S&')) else x
