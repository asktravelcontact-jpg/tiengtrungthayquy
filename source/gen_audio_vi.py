import json, re, hashlib, os, subprocess
from concurrent.futures import ThreadPoolExecutor
S = '/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
OUT = f'{S}/site/audio'; TMP = f'{S}/audtmp'; os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
D = json.load(open(f'{S}/build/data.json'))
def vikey(t): return re.sub(r'[^0-9a-zà-ỹđ]', '', (t or '').lower())
def spoken(t):
    t = re.sub(r'\([^)]*\)', '', t or ''); t = t.replace('...', ' ').replace('…', ' ')
    return re.sub(r'\s+', ' ', t).strip(' ,;')
texts = {}
def add(t):
    k = vikey(t); sp = spoken(t)
    if k and sp and k not in texts: texts[k] = sp
strip = lambda s: re.sub(r'[.!?]$', '', s or '')
for L, ws in D['vocab'].items():
    for w in ws: add(w['m'])
for L, gs in D['grammar'].items():
    for g in gs:
        for e in g['ex']: add(e[2]); add(strip(e[2]))
for L, ls in D['dial'].items():
    for l in ls: add(l['vi']); add(strip(l['vi']))
audvi = {}; jobs = []
for k, sp in texts.items():
    i = 'vi_' + hashlib.md5(k.encode()).hexdigest()[:10]; audvi[k] = i
    if not os.path.exists(f'{OUT}/{i}.m4a'): jobs.append((i, sp))
print('vi clips', len(texts), 'to generate', len(jobs))
def gen(it):
    i, t = it; a = f'{TMP}/{i}.aiff'
    r = subprocess.run(['say', '-v', 'Linh', '-o', a, t], capture_output=True)
    if r.returncode: return 1
    r = subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '24000', '-c', '1', a, f'{OUT}/{i}.m4a'], capture_output=True)
    try: os.remove(a)
    except OSError: pass
    return r.returncode != 0
with ThreadPoolExecutor(8) as ex: fails = sum(ex.map(gen, jobs))
json.dump(audvi, open(f'{S}/build/audvi.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('fails', fails, 'total audio MB', round(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) / 1e6, 1))
