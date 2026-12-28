"""Turns Natural Earth's country borders into data/map.js. Only needed if the map itself changes.
Run: python tools/make_map.py path/to/ne_50m_admin_0_countries.geojson
Source: https://www.naturalearthdata.com (public domain)."""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
geo = json.load(open(sys.argv[1], encoding='utf-8'))
names = [n for t in json.JSONDecoder().raw_decode(re.split(r'HS\.lists\s*=\s*', (root/'data/names.js').read_text(encoding='utf-8'))[1])[0]['countries'].values() for n in t]
FIX = {'Côte d\'Ivoire':'Ivory Coast','Congo':'Republic of the Congo','Democratic Republic of the Congo':'DR Congo','Dem. Rep. Congo':'DR Congo','eSwatini':'Eswatini','Kingdom of eSwatini':'Eswatini','Vatican':'Vatican City','Czech Republic':'Czechia','São Tomé and Principe':'Sao Tome and Principe','São Tomé and Príncipe':'Sao Tome and Principe','The Gambia':'Gambia','The Bahamas':'Bahamas','Republic of Cabo Verde':'Cabo Verde','Cape Verde':'Cabo Verde','Federated States of Micronesia':'Micronesia','Lao PDR':'Laos','Republic of Korea':'South Korea','Dem. Rep. Korea':'North Korea','Russian Federation':'Russia','Brunei Darussalam':'Brunei','United States of America':'United States'}
TOL, S = 0.035, 100                       # simplify to about 4 km, keep hundredths of a degree
feats = []
for f in geo['features']:
    p = f['properties']; g = f['geometry']
    if p['NAME'] == 'Antarctica': continue
    cand = [p['NAME'], p['NAME_LONG'], p['ADMIN'], p.get('NAME_EN') or '']
    name = next((n for c in cand for n in (c, FIX.get(c)) if n in names), None)
    own = name is not None
    if own and any(x['n'] == name for x in feats): own, name = False, None
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = [[(round(x, 4), round(y, 4)) for x, y in r[:-1]] for poly in polys for r in poly]
    feats.append({'n': name or p['NAME_LONG'], 'own': own, 'rings': rings, 'lab': (p['LABEL_X'], p['LABEL_Y'])})
# Points where borders meet stay fixed, so neighbours still fit together after simplifying.
near = {}
for f in feats:
    for r in f['rings']:
        for i, q in enumerate(r): near.setdefault(q, set()).update((r[i-1], r[(i+1) % len(r)]))
joint = {q for q, s in near.items() if len(s) > 2}
def dp(a):
    if len(a) < 3: return a
    keep = {0, len(a)-1}; todo = [(0, len(a)-1)]
    while todo:
        i, j = todo.pop(); (x0, y0), (x1, y1) = a[i], a[j]; dx, dy = x1-x0, y1-y0; L = dx*dx+dy*dy; best, at = TOL*TOL, None
        for k in range(i+1, j):
            x, y = a[k]; t = max(0, min(1, ((x-x0)*dx+(y-y0)*dy)/L)) if L else 0; d = (x-x0-t*dx)**2+(y-y0-t*dy)**2
            if d > best: best, at = d, k
        if at: keep.add(at); todo += [(i, at), (at, j)]
    return [a[k] for k in sorted(keep)]
def arc(a): return dp(a) if a[0] <= a[-1] else dp(a[::-1])[::-1]
def simple(r):
    cuts = [i for i, q in enumerate(r) if q in joint]
    if len(cuts) < 2:
        c = cuts[0] if cuts else r.index(min(r)); r = r[c:]+r[:c]; far = max(range(len(r)), key=lambda i: (r[i][0]-r[0][0])**2+(r[i][1]-r[0][1])**2); return arc(r[:far+1])[:-1]+arc(r[far:]+r[:1])[:-1]
    r = r[cuts[0]:]+r[:cuts[0]]; cuts = [c-cuts[0] for c in cuts]+[len(r)]; r = r+r[:1]
    return [q for i, j in zip(cuts, cuts[1:]) for q in arc(r[i:j+1])[:-1]]
def area(r): return abs(sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r))))/2
out, pts = [], 0
for f in feats:
    big = max(area(r) for r in f['rings']); rs = []
    for r in f['rings']:
        if area(r) < min(0.02, big*0.9): continue
        s = simple(r); s = s if len(s) > 2 else r
        q = [(round(x*S), round(y*S)) for x, y in s]; q = [a for i, a in enumerate(q) if a != q[i-1]]
        if len(q) < 3: q = [(round(x*S), round(y*S)) for x, y in r]
        pts += len(q); flat = []; px = py = 0
        for x, y in q: flat += [x-px, y-py]; px, py = x, y
        rs.append(flat)
    out.append([f['n'], int(f['own']), [round(v, 1) for v in f['lab']], rs])
missing = [n for n in names if n not in {o[0] for o in out if o[1]}]
if missing: sys.exit(f'Not on the map: {missing}')
(root/'data/map.js').write_text('/* Country borders from Natural Earth (public domain), made by tools/make_map.py. [name, is a country, label spot, rings of steps in 1/100 degree] */\nwindow.HS=window.HS||{};HS.world='+json.dumps(out, ensure_ascii=False, separators=(',', ':'))+';\n', encoding='utf-8', newline='\n')
print(len(out), 'places,', sum(o[1] for o in out), 'countries,', pts, 'points,', (root/'data/map.js').stat().st_size//1024, 'KB'); print('territories:', [o[0] for o in out if not o[1]])
