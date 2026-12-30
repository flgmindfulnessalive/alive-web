# Origen: genera la versión en inglés de las demos estáticas de ATP y Group RL (ALIVE, dic 2026).
# Uso: cd public && python3 ../scripts/demo-en/build.py . Vuelve a correrse cada vez que cambie la demo en castellano.
import sys, os, re, json, glob, shutil
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from tr import html_sub, js_sub
from rules import rules, fam
PUB = sys.argv[1]
SKIP = re.compile(r"[A-Z0-9&;\-/ ·.]+|ATP \w+|S&(amp;)?W[\w ]*|Monarch \d+|Ctrl K|noindex, nofollow|API \d+|[\w ]*Valves")
EXTRA = {
 '1 línea escrita': '1 line written',
 'Agregar a la lista': 'Add to list',
 'Agregar más marcas': 'Add more brands',
 'Tu lista de cotización': 'Your quote list',
 'Tu lista de cotización:': 'Your quote list:',
 'Tu lista de cotización: 1 ítem': 'Your quote list: 1 item',
 'Ver lista': 'View list',
 'se agregó a tu lista.': 'was added to your list.',
 '✓ En tu lista · Quitar': '✓ In your list · Remove',
 'Qué incluir en tu lista': 'What to include in your list',
 '4 pasos': '4 steps',
 'ATP Critical: servicios críticos y manejo de fluidos corrosivos | ATP Solutions': 'ATP Critical: critical service and corrosive fluid handling | ATP Solutions',
 'ATP Exact: medición e instrumentación para monitoreo y control de procesos | ATP Solutions': 'ATP Exact: measurement and instrumentation for process monitoring and control | ATP Solutions',
 'ATP Ignis: materiales y componentes para redes contra incendio | ATP Solutions': 'ATP Ignis: materials and components for fire protection networks | ATP Solutions',
 'ATP Purity: componentes sanitarios para procesos alimenticios y farmacéuticos | ATP Solutions': 'ATP Purity: sanitary components for food and pharmaceutical processes | ATP Solutions',
 'Nosotros: importación, distribución y acompañamiento técnico | ATP Solutions': 'About us: import, distribution and technical support | ATP Solutions',
 'Productos: válvulas, instrumentación y conducción de fluidos | ATP Solutions': 'Products: valves, instrumentation and fluid conveyance | ATP Solutions',
 'Servicios: ingeniería, consultoría y abastecimiento de proyectos | ATP Solutions': 'Services: engineering, consulting and project supply | ATP Solutions',
 'Válvulas e instrumentación para oil &amp; gas y petroquímica | ATP Solutions': 'Valves and instrumentation for oil &amp; gas and petrochemicals | ATP Solutions',
 'Válvulas industriales y control de fluidos | ATP Solutions': 'Industrial valves and fluid control | ATP Solutions',
 'Válvulas mariposa concéntricas, doble y triple excéntricas | ATP Solutions': 'Concentric, double and triple offset butterfly valves | ATP Solutions',
'… y': '… and', 'ítem': 'item', 'ítems': 'items', 'Paso': 'Step', 'es_AR': 'en_US', 'Zona': 'Zone'}

def load(n):
    u = json.load(open(f'{H}/k-{n}.json')); D = dict(EXTRA)
    for l in open(f'{H}/{n}-a.txt', encoding='utf-8'):
        if l.strip(): i, t = l.rstrip('\n').split('|', 1); D[u[int(i)]] = t
    return D

def translator(D, miss):
    def fn(c):
        if c in D: return D[c]
        r = fam(c) or rules(c, D)
        if r: return r
        if not SKIP.fullmatch(c): miss.add(c)
        return None
    fn.word = lambda w: (lambda r: r and w[:len(w)-len(w.lstrip())] + r + w[len(w.rstrip()):])(WORDS.get(w.strip()) or EXTRA.get(w.strip()))
    return fn

WORDS = {'Accesorios': 'Fittings', 'Adjunto': 'Attachment', 'Alemania': 'Germany', 'Automatización': 'Automation', 'Bombas': 'Pumps',
 'Bombeo': 'Pumping', 'Bridas': 'Flanges', 'Calidad': 'Quality', 'Canalización': 'Raceways', 'Caribe': 'Caribbean', 'Caudalímetros': 'Flow meters',
 'Centroamérica': 'Central America', 'Compra': 'Purchasing', 'Concentrados': 'Concentrates', 'Condiciones': 'Conditions', 'Conducir': 'Convey',
 'Conexión': 'Connection', 'Contacto': 'Contact', 'Controlar': 'Control', 'Correo': 'Email', 'Densímetros': 'Densitometers', 'Detalle': 'Details',
 'Detectar': 'Detect', 'Dosificadoras': 'Metering pumps', 'Empresa': 'Company', 'Entrega': 'Delivery', 'Equipo': 'Team', 'Espuma': 'Foam',
 'Extinguir': 'Suppress', 'Filtros': 'Strainers', 'Historia': 'History', 'Industria': 'Industry', 'Inicio': 'Home', 'Interés': 'Interest',
 'Logística': 'Logistics', 'Luminarias': 'Luminaires', 'Línea': 'Line', 'Marca': 'Brand', 'Marcas': 'Brands', 'Mariposa': 'Butterfly',
 'Materiales': 'Materials', 'Minería': 'Mining', 'México': 'Mexico', 'Nombre': 'Name', 'Normas': 'Standards', 'Nosotros': 'About us',
 'Paneles': 'Panels', 'Perú': 'Peru', 'Posicionadores': 'Positioners', 'Prensaestopas': 'Cable glands', 'Producto': 'Product',
 'Página': 'Page', 'Requerimiento': 'Requirement', 'Revisar': 'Review', 'Rociadores': 'Sprinklers', 'Servicios': 'Services',
 'Silenciadores': 'Silencers', 'Soportería': 'Supports', 'Sudamérica': 'South America', 'Teléfono': 'Phone', 'Tubería': 'Piping',
 'Uniones': 'Unions', 'acción': 'action', 'línea': 'line', 'página': 'page', 'ítem': 'item', 'ítems': 'items', 'familia': 'family',
 'subfamilia': 'subfamily', 'serie': 'series', 'industria': 'industry'}

LANG_CSS = '\n/* Botón de idioma (demo bilingüe) */\n.site-header .lang-sw,.drawer .lang-sw,#hdr .lang-sw,.lang-sw{display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px;padding:0 .6rem;border:1px solid currentColor;border-radius:6px;font-weight:600;font-size:.85rem;letter-spacing:.04em;text-decoration:none;color:inherit}\n.site-header .lang-sw:hover,.lang-sw:hover{background:rgba(127,127,127,.12)}\n.lang-sw:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n'

# ---------- ATP ----------
def atp():
    D = load('atp'); miss = set(); fn = translator(D, miss)
    root = f'{PUB}/demo-atp'; en = f'{root}/en'
    if os.path.isdir(en): shutil.rmtree(en)
    css = f'{root}/css/site.css'; s = strip_lang(open(css).read()).rstrip('\n') + '\n'
    open(css, 'w').write(s + LANG_CSS)
    for f in ('search', 'site'):
        js = open(f'{root}/js/{f}.js').read()
        js = js_sub(js, fn).replace("var BASE = '/demo-atp/';", "var BASE = '/demo-atp/en/';")
        open(f'{root}/js/{f}.en.js', 'w').write(js.replace('Origen: ', 'Origen (versión en inglés, generada por build.py): ', 1))
    pages = [p for p in glob.glob(f'{root}/**/index.html', recursive=True) if '/en/' not in p]
    for p in pages:
        rel = os.path.relpath(os.path.dirname(p), root); rel = '' if rel == '.' else rel + '/'
        es = open(p).read()
        es = strip_lang(es)
        if '<link rel="stylesheet" href="/demo-atp/css/site.css">' not in es:
            es = es.replace('</style>', LANG_CSS + '</style>', 1)
        es = add_atp_lang(es, f'/demo-atp/en/{rel}', 'EN', 'English version', 'en')
        open(p, 'w').write(es)
        out = html_sub(es, fn, js=True)
        out = re.sub(r'(href|src|action)="/demo-atp/(?!(css|js|img|fonts|en)/)', r'\1="/demo-atp/en/', out)
        if rel == '':
            out = re.sub(r'(["\'( ,])(img|fonts|js|css|video)/', r'\1../\2/', out)
            out = out.replace('../js/search.js', '../js/search.en.js').replace('../js/site.js', '../js/site.en.js')
        out = out.replace('/demo-atp/js/search.js', '/demo-atp/js/search.en.js').replace('/demo-atp/js/site.js', '/demo-atp/js/site.en.js')
        out = re.sub(r'\?interes=([^"#&]+)', lambda m: '?interes=' + iq(m.group(1), fn), out)
        out = out.replace('<html lang="es-AR">', '<html lang="en">')
        out = re.sub(r'<link rel="canonical" href="https://atpsolutions\.com\.ar/', '<link rel="canonical" href="https://atpsolutions.com.ar/en/', out)
        out = out.replace(f'<a class="lang-sw" href="/demo-atp/en/{rel}" hreflang="en" lang="en" aria-label="English version">EN</a>',
                          f'<a class="lang-sw" href="/demo-atp/{rel}" hreflang="es" lang="es" aria-label="Versión en castellano">ES</a>')
        dst = f'{en}/{rel}index.html'; os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w').write(out)
    return len(pages), miss

from urllib.parse import unquote, quote
def iq(v, fn):
    raw = unquote(v.replace('&amp;', '&')); t = fn(raw.replace('&', '&amp;')) or fn(raw)
    return quote((t or raw).replace('&amp;', '&'), safe='').replace('%26', '%26') if t else v

def strip_lang(s):
    s = re.sub(r'\n/\* Botón de idioma \(demo bilingüe\) \*/\n(?:[^\n]*lang-sw[^\n]*\n)+', '', s)
    return re.sub(r'\s*<a class="lang-sw"[^>]*>[^<]*</a>', '', s)

def add_atp_lang(s, href, txt, label, hl):
    a = f'<a class="lang-sw" href="{href}" hreflang="{hl}" lang="{hl}" aria-label="{label}">{txt}</a>'
    s = re.sub(r'(<nav class="nav" aria-label="Principal">\s*<ul>.*?</ul>)', lambda m: m.group(1) + '\n      ' + a, s, count=1, flags=re.S)
    s = s.replace('<div class="drawer-actions">', '<div class="drawer-actions">\n        ' + a, 1)
    return s

# ---------- Group RL ----------
def rl():
    D = load('rl'); miss = set(); fn = translator(D, miss)
    root = f'{PUB}/demo-grouprl'; p = f'{root}/index.html'
    es = strip_lang(open(p).read())
    es = es.replace('</style>', LANG_CSS + '</style>', 1)
    btn = lambda href, txt, label, hl: f'<a class="lang-sw" href="{href}" hreflang="{hl}" lang="{hl}" aria-label="{label}" onclick="this.href=this.getAttribute(\'href\').split(\'#\')[0]+location.hash">{txt}</a>'
    es = es.replace('<div class="hdr-r" style="display:flex;gap:8px;align-items:center">',
                    '<div class="hdr-r" style="display:flex;gap:8px;align-items:center">\n        ' + btn('en/', 'EN', 'English version', 'en'), 1)
    open(p, 'w').write(es)
    out = html_sub(es, fn, js=True)
    out = out.replace('<html lang="es">', '<html lang="en">')
    out = re.sub(r'(src|srcset)="img/', r'\1="../img/', out).replace('srcset="img/', 'srcset="../img/')
    out = re.sub(r'(, )img/', r'\1../img/', out)
    out = out.replace(btn('en/', 'EN', 'English version', 'en'), btn('../', 'ES', 'Versión en castellano', 'es'))
    os.makedirs(f'{root}/en', exist_ok=True); open(f'{root}/en/index.html', 'w').write(out)
    return 1, miss

if __name__ == '__main__':
    for name, f in (('ATP', atp), ('Group RL', rl)):
        n, miss = f(); print(name, n, 'páginas; sin traducir:', len(miss))
        for m in sorted(miss): print('   ', m[:120])
