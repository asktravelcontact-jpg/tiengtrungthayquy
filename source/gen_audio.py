import json, re, hashlib, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
S = '/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
OUT = f'{S}/site/audio'; TMP = f'{S}/audtmp'
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
D = json.load(open(f'{S}/build/data.json'))
HAN = re.compile(r'[㐀-鿿]')
key = lambda t: ''.join(HAN.findall(t))
texts = {}
def add(t):
    t = (t or '').strip()
    k = key(t)
    if not k or len(k) > 60: return
    if k not in texts or len(t) > len(texts[k]): texts[k] = t
for L, ws in D['vocab'].items():
    for w in ws: add(w['h'])
for L, x in D.get('extra', {}).items():
    for w in x['w']: add(w[0])
for L, ls in D['dial'].items():
    for l in ls: add(l['zh'])
for L, gs in D['grammar'].items():
    for g in gs:
        for e in g['ex']: add(e[0])
for c in D['order']: add(c)
for r in D.get('rad214', []):
    add(r['c']); add(r['v'])
for c in D['syl'].values(): add(c)
src = open(f'{S}/build/index.src.html').read()
for m in re.finditer(r"'([㐀-鿿]{1,12})'", src): add(m.group(1))
for m in re.finditer(r'data-text="([^"$]{1,40})"', src): add(m.group(1))
items = []
aud = {}
for k, t in texts.items():
    i = hashlib.md5(k.encode()).hexdigest()[:10]
    aud[k] = i; items.append((i, t))
print('clips', len(items))
def gen(it):
    i, t = it
    out = f'{OUT}/{i}.m4a'
    if os.path.exists(out): return 0
    a = f'{TMP}/{i}.aiff'
    r = subprocess.run(['say', '-v', 'Meijia', '-o', a, t], capture_output=True)
    if r.returncode: return 1
    r = subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '24000', '-c', '1', a, out], capture_output=True)
    try: os.remove(a)
    except OSError: pass
    return r.returncode != 0
with ThreadPoolExecutor(8) as ex:
    fails = sum(ex.map(gen, items))
json.dump(aud, open(f'{S}/build/aud.json', 'w'), ensure_ascii=False, separators=(',', ':'))
tot = sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))
print('fails', fails, 'files', len(os.listdir(OUT)), 'MB', round(tot / 1e6, 1))
