# Genera img/mapa-mundo.svg y img/mapa-espana.svg a partir de Natural Earth (dominio público).
# Uso: python tools/mapas.py   (descarga los GeoJSON de GitHub la primera vez)
# Si cambias la proyección de España, actualiza MPES en index.html (k, L0, A1, W, H, IX, IY).
import json, math, os, urllib.request
BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
def get(name):
    p = os.path.join(os.path.dirname(__file__), name)
    if not os.path.exists(p):
        urllib.request.urlretrieve(BASE + name, p)
    return json.load(open(p, encoding='utf8'))['features']
def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
def path(rings, pr):
    out = []
    for ring in rings:
        q, last = [], None
        for p in ring:
            x, y = pr(*p[:2]); r = (round(x, 1), round(y, 1))
            if r != last: q.append(r); last = r
        if len(q) >= 3: out.append('M' + ' '.join(f'{x:g},{y:g}' for x, y in q) + 'Z')
    return ''.join(out)
root = os.path.join(os.path.dirname(__file__), '..', 'img')
# Mundo (equirectangular, lat 84..-60)
W, H = 1000, 400
pw = lambda lon, lat: ((lon + 180) / 360 * W, (84 - lat) / 144 * H)
land = ''.join(path(poly, pw) for f in get('ne_110m_admin_0_countries.geojson') for poly in polys(f['geometry']) if f['properties'].get('CONTINENT') != 'Antarctica')
open(os.path.join(root, 'mapa-mundo.svg'), 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#8fd3f4"/><path d="{land}" fill="#f4e7c5" stroke="#b49a6a" stroke-width=".6" stroke-linejoin="round"/></svg>')
# España con recuadro de Canarias
k = 60; c = math.cos(math.radians(40)); L0, L1, A0, A1 = -9.8, 4.6, 34.0, 44.0
WE, HE = round((L1 - L0) * c * k), round((A1 - A0) * k)
pe = lambda lon, lat: ((lon - L0) * c * k, (A1 - lat) * k)
CL0, CL1, CA0, CA1 = -18.3, -13.3, 27.5, 29.5; cc = math.cos(math.radians(28.5)); IX, IY = WE - 270, HE - 128
pc = lambda lon, lat: (IX + (lon - CL0) * cc * k, IY + (CA1 - lat) * k)
fs = get('ne_50m_admin_0_countries.geojson'); es = [f for f in fs if f['properties']['ADM0_A3'] == 'ESP'][0]
near = [f for f in fs if f['properties']['ADM0_A3'] in ('PRT', 'FRA', 'AND', 'MAR', 'DZA', 'ITA', 'CHE', 'MCO', 'TUN', 'GIB')]
def inbox(poly, a, b, c_, d):
    xs = [p[0] for p in poly[0]]; ys = [p[1] for p in poly[0]]
    return max(xs) > a and min(xs) < b and max(ys) > c_ and min(ys) < d
oth = ''.join(path(poly, pe) for f in near for poly in polys(f['geometry']) if inbox(poly, L0 - 2, L1 + 2, A0 - 2, A1 + 2))
esm = ''.join(path(poly, pe) for poly in polys(es['geometry']) if inbox(poly, L0, L1, A0, A1))
esc = ''.join(path(poly, pc) for poly in polys(es['geometry']) if inbox(poly, CL0, CL1, CA0, CA1))
open(os.path.join(root, 'mapa-espana.svg'), 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WE} {HE}"><rect width="{WE}" height="{HE}" fill="#8fd3f4"/><path d="{oth}" fill="#e3e0d4" stroke="#b8b3a0" stroke-width=".8"/><path d="{esm}" fill="#f9e3a8" stroke="#b98a3c" stroke-width="1"/><rect x="{IX-6}" y="{IY-8}" width="{WE-IX+2}" height="{HE-IY+4}" rx="10" fill="#8fd3f4" stroke="#fff" stroke-width="3"/><path d="{esc}" fill="#f9e3a8" stroke="#b98a3c" stroke-width="1"/></svg>')
print('Mapas generados', WE, HE, IX, IY)
