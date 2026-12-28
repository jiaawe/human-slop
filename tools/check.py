"""Checks the question bank. Run this after every edit.
  python tools/check.py            quick check, no internet
  python tools/check.py --sources  also opens every source page and looks for the words that prove the answer"""
import json, pathlib, re, sys
sys.stdout.reconfigure(encoding='utf-8')
root = pathlib.Path(__file__).resolve().parent.parent
FILES = 'easy trick pin thisorthat short squint letter hard rare shorthard'.split()
bad = []
def block(path, name):
    text = path.read_text(encoding='utf-8'); at = re.search(r'HS\.%s\s*=\s*' % re.escape(name), text).end()
    try: return json.JSONDecoder().raw_decode(text[at:])[0]
    except json.JSONDecodeError as e:
        line = text[:at + e.pos].count('\n') + 1; sys.exit(f'{path.name} line {line}: {e.msg}. Look for a missing comma or quote near here.')
bank = {k: block(root/f'data/bank/{k}.js', f'bank.{k}') for k in FILES}
lists, alias = block(root/'data/names.js', 'lists'), block(root/'data/names.js', 'alias')
pics = set(re.findall(r'^\s*(\w+):\{', (root/'data/pictures.js').read_text(encoding='utf-8'), re.M))
flat = {k: [n for t in v.values() for n in t] for k, v in lists.items()}
NEED = dict(easy='q opts why', hard='q opts why', thisorthat='q opts a why', trick='q say trick why', pin='c why', short='q ok hint why', shorthard='q ok hint why', squint='pic ok guess why', letter='q a why', rare='q list nope')
seen = {}
def valid(r):
    f = flat[r['list']]
    return [n for n in f if (n in r['only'] if 'only' in r else bool(re.search(r['rule'], n, re.I)) != bool(r.get('not')) if 'rule' in r else True)]
for k, rows in bank.items():
    for i, r in enumerate(rows, 1):
        at = f'{k}.js, question {i}'
        bad += [f'{at}: "{f}" is missing' for f in NEED[k].split() if f not in r]
        if any(f not in r for f in NEED[k].split()): continue
        key = r.get('q') or r.get('c') or r.get('pic')
        if key in seen: bad.append(f'{at}: same as {seen[key]}')
        seen[key] = at
        if not r.get('src'): bad.append(f'{at}: no source')
        if k in ('easy', 'hard') and len(set(r['opts'])) != 4: bad.append(f'{at}: needs 4 different options')
        if k == 'thisorthat' and (len(set(r['opts'])) != 3 or r['a'] not in r['opts']): bad.append(f'{at}: needs 3 options, and "a" must be one of them')
        if k == 'pin' and r['c'] not in flat['countries']: bad.append(f'{at}: {r["c"]} is not in names.js')
        if k == 'letter' and not re.fullmatch('[A-Z]', r['a']): bad.append(f'{at}: answer must be one capital letter')
        if k == 'squint' and (r['pic'] not in pics or len(r['guess']) != 5): bad.append(f'{at}: no picture called {r["pic"]}, or not 5 robot guesses')
        if k == 'rare':
            if r['list'] not in flat: bad.append(f'{at}: no list called {r["list"]}'); continue
            bad += [f'{at}: {n} is not in names.js' for n in r.get('only', []) if n not in flat[r['list']]]
            if len(valid(r)) < 5: bad.append(f'{at}: only {len(valid(r))} answers')
for i in range(0, len(bank['trick']) - 4, 5):
    if len({c.get('trick') for c in bank['trick'][i:i+5]}) != 2: bad.append(f'trick.js, day {i//5+1}: needs both tricks and treats')
for k, f in flat.items():
    if len(f) != len(set(f)): bad.append(f'names.js: something is in {k} twice')
    bad += [f'names.js: {a} points to unknown {n}' for a, n in alias.get(k, {}).items() if n not in f]
days = {k: len(v) // (5 if k == 'trick' else 1) for k, v in bank.items()}
print(f'{min(days.values())} full days.', *(f'{k}: {d}' for k, d in days.items() if d != min(days.values())))
if '--sources' in sys.argv:
    import html, tempfile, time, urllib.parse, urllib.request
    after = sys.argv[sys.argv.index('--sources')+1:]
    cache = pathlib.Path(after[0] if after else tempfile.mkdtemp()); cache.mkdir(exist_ok=True)
    spot = lambda name: cache/(re.sub(r'\W+', '_', name)[:80] + '.txt')
    def get(url):
        for wait in (5, 20, 0):
            try: return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'trivia-source-check/1.0'}), timeout=30).read().decode('utf-8', 'replace')
            except Exception as e:
                if not wait: print('Could not fetch:', e); return ''
                time.sleep(wait)
    def plain(t):
        t = re.sub(r'(?s)<ref[^>/]*/>|<ref.*?</ref>|<!--.*?-->', '', t); t = re.sub(r"\[\[(?:[^\[\]|]*\|)?([^\[\]]*)\]\]", r'\1', t); t = re.sub(r"'{2,}", '', t)
        t = re.sub(r'\{\{(?:convert|cvt)\|([\d.,]+)\|([^|}]+)[^}]*\}\}', r'\1 \2', t); t = re.sub(r'\{\{(?:lang|nihongo|transl|transliteration|em|langx?)\|(?:[a-z-]{2,8}\|)?([^|}]+)[^}]*\}\}', r'\1', t)
        return re.sub(r'[ \t\xa0]+', ' ', html.unescape(re.sub(r'<[^>]+>|&nbsp;', ' ', t)))
    jobs = [(f'{k}.js, question {i}', r) for k, v in bank.items() for i, r in enumerate(v, 1) if r.get('src')]
    want = [n for n in sorted({r['src'][0] for _, r in jobs}) if not spot(n).exists()]
    wiki = [n for n in want if not n.startswith('https:')]
    for i in range(0, len(wiki), 50):                       # 50 pages per request, to be polite
        got = json.loads(get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', prop='revisions', rvprop='content', rvslots='main', titles='|'.join(wiki[i:i+50]), redirects=1, format='json', formatversion=2))) or '{}').get('query', {})
        move = {m['from']: m['to'] for key in ('normalized', 'redirects') for m in got.get(key, [])}
        text = {p['title']: p['revisions'][0]['slots']['main']['content'] for p in got.get('pages', []) if 'revisions' in p}
        for n in wiki[i:i+50]:
            t = n
            while t in move: t = move[t]
            if t in text: spot(n).write_text(plain(text[t]), encoding='utf-8')
        time.sleep(1)
    for n in want:
        if n.startswith('https:') and (t := get(n)): spot(n).write_text(plain(t), encoding='utf-8')
    page = lambda n: spot(n).read_text(encoding='utf-8') if spot(n).exists() else ''
    for at, r in jobs:
        t = page(r['src'][0])
        if len(t) < 300: bad.append(f'{at}: could not open {r["src"][0]}')
        elif len(r['src']) > 1 and r['src'][1].lower() not in t.lower(): bad.append(f'{at}: "{r["src"][1]}" is not on the page {r["src"][0]}')
print('\n'.join(bad) or 'All good.'); sys.exit(bool(bad))
