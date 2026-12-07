import json, re, os, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
from content_vocab import LESSONS, VOCAB, CHARS, RADICALS
from content_grammar import G, DIAL_1, DIAL_2
from content_b import LESSONS_B, VOCAB_B, DIAL_B
from content_gb import G_B, EXTRA
from content_cb import CHARS_B
from content_rb import RADICALS_B
from content_w import RAD214, EXTRA_STROKE_CHARS
from content_mn import MNEMO
LESSONS = LESSONS + LESSONS_B
VOCAB = dict(VOCAB); VOCAB.update(VOCAB_B)
G = dict(G); G.update(G_B)
CHARS = CHARS.strip() + '\n' + CHARS_B.strip()
RADICALS = RADICALS.strip() + '\n' + RADICALS_B.strip()

S = '/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
raw = json.load(open(f'{S}/ppt/raw.json'))
DL = f'{S}/dl'

dic = {}
for l in open(f'{DL}/dict.txt'):
    j = json.loads(l); dic[j['character']] = j

# ---------- dialogues ----------
VI_FIX = [("Tiền Trung", "Điền Trung"), ("Dị Quân", "Di Quân")]
def fixvi(s):
    for a, b in VI_FIX: s = s.replace(a, b)
    return s.strip()

def parse_line(line):
    parts = re.split(r'\s*[:：]\s*', line)
    if len(parts) != 4: return None
    spzh, a, b, vi = parts
    m = re.search(r'[A-ZĀÁǍÀĒÉĚÈŌÓǑÒ]', a.replace('KTV', '###'))
    zh, sppy = a[:m.start()], a[m.start():]
    # tách tên tiếng Việt ở cuối phần pinyin
    m2 = re.search(r'([.!?…。)）])\s*([A-ZĐÔƠ][^.!?]*?)$', b)
    py, spvi = b[:m2.start()+1], m2.group(2)
    return (spzh.strip(), fixvi(spvi), zh.strip().replace('－','一'), py.strip(), fixvi(vi))

dialogues = {1: DIAL_1, 2: DIAL_2}
for L in range(3, 15):
    lines = []
    for s in raw[str(L)]['dial']:
        for ln in s:
            if ln.startswith('對話'): continue
            p = parse_line(ln)
            if p: lines.append(p)
            else: print('SKIP', L, ln[:60])
    dialogues[L] = lines
for L in DIAL_B: dialogues[L] = DIAL_B[L]

# ---------- chars ----------
TONE = {'ā':('a',1),'á':('a',2),'ǎ':('a',3),'à':('a',4),'ē':('e',1),'é':('e',2),'ě':('e',3),'è':('e',4),
        'ī':('i',1),'í':('i',2),'ǐ':('i',3),'ì':('i',4),'ō':('o',1),'ó':('o',2),'ǒ':('o',3),'ò':('o',4),
        'ū':('u',1),'ú':('u',2),'ǔ':('u',3),'ù':('u',4),'ǖ':('ü',1),'ǘ':('ü',2),'ǚ':('ü',3),'ǜ':('ü',4)}
def split_tone(p):
    t = 5; out = ''
    for ch in p:
        if ch in TONE: out += TONE[ch][0]; t = TONE[ch][1]
        else: out += ch
    return out, t

def nstrokes(c):
    f = f'{DL}/package/{c}.json'
    if os.path.exists(f): return len(json.load(open(f))['strokes'])
    return 99

chars = {}
order = []
for line in CHARS.strip().split('\n'):
    c, hv, m, s, py = line.split('|')
    d = dic[c]
    chars[c] = dict(hv=hv, m=m, p=py, r=d['radical'], dc=d.get('decomposition', ''), n=nstrokes(c))
    order.append(c)

# lesson where each char first appears
first = {}
vocab = {}
for L in range(1, 31):
    items = []
    for ln in VOCAB[L].strip().split('\n'):
        h, p, pos, m = ln.split('|')
        items.append(dict(h=h, p=p, pos=pos, m=m))
        for c in h:
            if c in chars and c not in first: first[c] = L
    vocab[L] = items
for c in chars: chars[c]['L'] = first.get(c, 4)  # số đếm: bài 4

missing = [c for L in vocab for v in vocab[L] for c in v['h'] if '一' <= c <= '鿿' and c not in chars]
print('chars missing meta:', missing)

IDC = set('⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？')
def comps(c, depth=0, seen=None):
    out = []
    dc = dic.get(c, {}).get('decomposition', '')
    for x in dc:
        if x in IDC or x == c: continue
        if x not in out: out.append(x)
        if depth < 2:
            for y in comps(x, depth+1):
                if y not in out: out.append(y)
    return out
for c in chars:
    dc = chars[c]['dc']
    chars[c]['cp'] = [x for x in dc if x not in IDC]
    chars[c]['ca'] = comps(c)
radicals = {}
for line in RADICALS.strip().split('\n'):
    r, name, m, full, simp = line.split('|')
    radicals[r] = dict(name=name, m=m, f=full)
rad_missing = sorted({chars[c]['r'] for c in chars} - set(radicals))
print('radicals missing:', rad_missing)

# ---------- syllable index for pronunciation grid ----------
syl = {}
a1 = set(chars)
for c, d in dic.items():
    pys = d.get('pinyin') or []
    if len(pys) != 1 and c not in a1: continue
    for p in pys[:1] if c not in a1 else [chars[c]['p']]:
        p = p.lower().strip()
        if not re.fullmatch(r"[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+", p): continue
        base, t = split_tone(p)
        if t == 5: continue
        key = f'{base}{t}'
        score = (0 if c in a1 else 1, nstrokes(c) if c in a1 else len(d.get('decomposition','')) + nstrokes(c))
        if key not in syl or score < syl[key][1]:
            syl[key] = (c, score)
syllables = {k: v[0] for k, v in syl.items()}
print('syllables', len(syllables))

# ---------- strokes subset ----------
strokes = {}
for c in chars:
    strokes[c] = json.load(open(f'{DL}/package/{c}.json'))
rad214 = []
for i, line in enumerate(RAD214.strip().split('\n')):
    c, py, hv, m, v = line.split('|')
    rad214.append(dict(k=i + 1, c=c, py=py, hv=hv, m=m, v=v, n=nstrokes(c), vn=nstrokes(v) if v else 0))
for c in list(RAD214_CHARS := ''.join(r['c'] + r['v'] for r in rad214)) + list(EXTRA_STROKE_CHARS):
    f = f'{DL}/package/{c}.json'
    if c not in strokes and os.path.exists(f): strokes[c] = json.load(open(f))
print('strokes total', len(strokes))
os.makedirs(f'{S}/site', exist_ok=True)
json.dump(strokes, open(f'{S}/site/strokes.json', 'w'), ensure_ascii=False, separators=(',', ':'))

pym = {}
for c, d in dic.items():
    pys = d.get('pinyin') or []
    if pys: pym[c] = chars[c]['p'] if c in chars else pys[0]
json.dump(pym, open(f'{S}/site/pinyin.json', 'w'), ensure_ascii=False, separators=(',', ':'))
lessons = [dict(n=n, zh=zh, vi=vi, part=part, c='A' if n <= 14 else 'B') for n, zh, vi, part in LESSONS]
grammar = {L: [dict(t=t, f=f, n=n, k=k, ex=[list(e) for e in ex]) for t, f, n, k, ex in G[L]] for L in G}
dial = {L: [dict(sp=a, spv=b, zh=c, py=d, vi=e) for a, b, c, d, e in dialogues[L]] for L in dialogues}

mn = {}
for line in MNEMO.strip().split('\n'):
    c, ic, tip = line.split('|', 2); mn[c] = [ic, tip]
aud = json.load(open(f'{S}/build/aud.json')) if os.path.exists(f'{S}/build/aud.json') else {}
audvi = json.load(open(f'{S}/build/audvi.json')) if os.path.exists(f'{S}/build/audvi.json') else {}
data = dict(audvi=audvi, aud=aud, mn=mn, rad214=rad214, lessons=lessons, vocab=vocab, grammar=grammar, dial=dial, chars=chars, order=order,
            radicals=radicals, syl=syllables, extra={L: dict(t=t, w=[x.split('|') for x in body.strip().split('\n')]) for L, (t, body) in EXTRA.items()})
json.dump(data, open(f'{S}/build/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('data bytes', os.path.getsize(f'{S}/build/data.json'), 'strokes bytes', os.path.getsize(f'{S}/site/strokes.json'))
for L in dial: print(L, len(dial[L]), dial[L][0]['sp'], dial[L][0]['spv'], '|', dial[L][-1]['py'][:40])
