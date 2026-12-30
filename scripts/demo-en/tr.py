# Origen: traductor de las demos estáticas (ALIVE, dic 2026). Recorre HTML y JavaScript y cambia solo los textos
# visibles (nodos de texto, atributos de lectura y cadenas de JS) según un diccionario; el código queda intacto.
import re
ATTRS = ('alt', 'aria-label', 'title', 'placeholder', 'content', 'data-label', 'aria-description')
LETTER = re.compile(r'[A-Za-zÁÉÍÓÚáéíóúÑñ¿¡]')
SENT = '\x00'

def unit_sub(text, fn):
    """Aplica fn a la parte con letras de un texto, conservando espacios de los extremos."""
    if not LETTER.search(text): return text
    m = re.match(r'^(\s*)(.*?)(\s*)$', text, re.S)
    core = ' '.join(m.group(2).split())
    if not core: return text
    new = fn(core)
    return text if new is None else m.group(1) + new + m.group(3)

def html_sub(s, fn, js=False):
    """Textos entre etiquetas y atributos de lectura. Con js=True también recorre <script>."""
    out, i = [], 0
    for m in re.finditer(r'<!--.*?-->|<(script|style)\b[^>]*>.*?</\1\s*>|<[^>]*>', s, re.S):
        out.append(text_sub(s[i:m.start()], fn)); tag = m.group(0); i = m.end()
        if m.group(1) == 'style' or tag.startswith('<!--'): out.append(tag); continue
        if m.group(1) == 'script':
            op = re.match(r'<script\b[^>]*>', tag).group(0); body = tag[len(op):-len('</script>')]
            if js: body = js_sub(body, fn, json='ld+json' in op)
            out.append(op + body + '</script>'); continue
        out.append(attr_sub(tag, fn))
    out.append(text_sub(s[i:], fn))
    return ''.join(out)

def text_sub(t, fn):
    # un SENT (interpolación ${...}) corta la frase
    return SENT.join(unit_sub(p, fn) for p in t.split(SENT))

def attr_sub(tag, fn):
    def r(m):
        name, q, val = m.group(1), m.group(2), m.group(3)
        if name.lower() not in ATTRS or val.startswith(('http', '/', '#', 'width=')): return m.group(0)
        return f'{name}={q}{SENT.join(unit_sub(p, fn) for p in val.split(SENT))}{q}'
    return re.sub(r'([\w:-]+)=(["\'])(.*?)\2', r, tag, flags=re.S)

def scan_js(code):
    """Devuelve trozos: ('code', s) | ('str', quote, s) | ('tpl', [partes, interpolaciones])."""
    out, i, n, buf = [], 0, len(code), []
    def flush():
        if buf: out.append(('code', ''.join(buf))); buf.clear()
    while i < n:
        c = code[i]
        if code.startswith('//', i) and (i == 0 or code[i-1] != ':' ):
            j = code.find('\n', i); j = n if j < 0 else j; buf.append(code[i:j]); i = j; continue
        if code.startswith('/*', i):
            j = code.find('*/', i) + 2; buf.append(code[i:j]); i = j; continue
        if c == '/' and regex_start(code, i):
            j = skip_regex(code, i); buf.append(code[i:j]); i = j; continue
        if c in '\'"':
            j = i + 1
            while code[j] != c:
                j += 2 if code[j] == '\\' else 1
            flush(); out.append(('str', c, code[i+1:j])); i = j + 1; continue
        if c == '`':
            parts, inter, j, cur = [], [], i + 1, []
            while True:
                ch = code[j]
                if ch == '\\': cur.append(code[j:j+2]); j += 2; continue
                if ch == '`': break
                if code.startswith('${', j):
                    parts.append(''.join(cur)); cur = []
                    k, depth = j + 2, 1
                    sub_start = k
                    # avanzar respetando cadenas y plantillas anidadas
                    while depth:
                        ck = code[k]
                        if ck == '/' and regex_start(code, k): k = skip_regex(code, k); continue
                        if ck in '\'"`':
                            sub = scan_js_until_string(code, k); k = sub; continue
                        if ck == '{': depth += 1
                        elif ck == '}': depth -= 1
                        k += 1
                    inter.append(code[sub_start:k-1]); j = k; continue
                cur.append(ch); j += 1
            parts.append(''.join(cur))
            flush(); out.append(('tpl', parts, inter)); i = j + 1; continue
        buf.append(c); i += 1
    flush(); return out

def scan_js_until_string(code, k):
    q = code[k]
    if q != '`':
        j = k + 1
        while code[j] != q: j += 2 if code[j] == '\\' else 1
        return j + 1
    j = k + 1
    while code[j] != '`':
        if code[j] == '\\': j += 2; continue
        if code.startswith('${', j):
            d, j = 1, j + 2
            while d:
                if code[j] == '/' and regex_start(code, j): j = skip_regex(code, j); continue
                if code[j] in '\'"`': j = scan_js_until_string(code, j); continue
                if code[j] == '{': d += 1
                elif code[j] == '}': d -= 1
                j += 1
            continue
        j += 1
    return j + 1

def js_sub(code, fn, json=False):
    res = []
    for t in scan_js(code):
        if t[0] == 'code': res.append(t[1])
        elif t[0] == 'str':
            q, s = t[1], t[2]
            if '<' in s and '>' in s: s = html_sub(s, lambda c, q=q: esc(fn(c), q), js=False)
            elif is_code_like(s) and getattr(fn, 'word', None) and fn.word(s): s = esc(fn.word(s), q)
            elif LETTER.search(s) and not is_code_like(s): s = unit_sub(s, lambda c, q=q: esc(fn(c), q))
            res.append(q + s + q)
        else:
            parts, inter = t[1], t[2]
            joined = SENT.join(parts)
            joined = html_sub(joined, fn, js=False) if '<' in joined else text_sub(joined, fn)
            newparts = joined.split(SENT)
            assert len(newparts) == len(parts), 'interpolaciones alteradas'
            inner = [js_sub(x, fn) for x in inter]
            s = newparts[0] + ''.join('${' + inner[k] + '}' + newparts[k+1] for k in range(len(inter)))
            res.append('`' + s + '`')
    return ''.join(res)

def esc(s, q): return None if s is None else re.sub(r'(?<!\\)' + re.escape(q), '\\' + q, s)

def is_code_like(s):
    return bool(re.fullmatch(r'[\w$.#:\[\]=\-\s>~+*()^|,/"]+', s)) and not re.search(r'\s', s.strip()) or s.startswith(('http', '/', '#', '.', 'M', 'data-')) and not re.search('[áéíóúñ ]', s[:12])

def regex_start(code, i):
    if code.startswith(('//', '/*'), i): return False
    k = i - 1
    while k >= 0 and code[k] in ' \t\n': k -= 1
    return k < 0 or code[k] in '(,=:[!&|?{};+-*%<>~^' or code[max(0, k-5):k+1].endswith('return')

def skip_regex(code, i):
    j, cls = i + 1, False
    while True:
        c = code[j]
        if c == '\\': j += 2; continue
        if c == '[': cls = True
        elif c == ']': cls = False
        elif c == '/' and not cls: break
        j += 1
    j += 1
    while j < len(code) and code[j].isalpha(): j += 1
    return j
