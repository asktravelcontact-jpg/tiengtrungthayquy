import json, re, hashlib, os, subprocess, unicodedata
from concurrent.futures import ThreadPoolExecutor
S = '/private/tmp/claude-501/-Users-m2/41d50762-8507-4602-92b1-fa32c5587813/scratchpad'
OUT = f'{S}/site/audio'; TMP = f'{S}/audtmp'; os.makedirs(TMP, exist_ok=True)
D = json.load(open(f'{S}/build/data.json'))
dic = {}
for l in open(f'{S}/dl/dict.txt'):
    j = json.loads(l); dic[j['character']] = j.get('pinyin') or []
HAN = re.compile(r'[㐀-鿿]')
key = lambda t: ''.join(HAN.findall(t))
TM = {}
for g in 'āáǎà|a ēéěè|e īíǐì|i ōóǒò|o ūúǔù|u ǖǘǚǜ|ü'.split():
    m, b = g.split('|')
    for i, ch in enumerate(m): TM[ch] = (b, i + 1); TM[ch.upper()] = (b, i + 1)
def plain(s): return ''.join(TM[c][0] if c in TM else c.lower() for c in s)
def tone(s):
    for c in s:
        if c in TM: return TM[c][1]
    return 5
BASES = set(k[:-1] for k in D['syl']) | set('me ne ma de le ba zi men ge a li fu si qi mo ya la yi shi zhe jie mei hou xi qing kan yu dei'.split())
def seg(w):
    p = plain(w); n = len(p)
    if len(p) != len(w): return None
    memo = {}
    def go(i):
        if i == n: return []
        if i in memo: return memo[i]
        for L in range(min(6, n - i), 0, -1):
            if p[i:i + L] in BASES:
                r = go(i + L)
                if r is not None: memo[i] = [(i, i + L)] + r; return memo[i]
        memo[i] = None; return None
    r = go(0)
    return [w[a:b] for a, b in r] if r else None
def sylls(py):
    out = []
    for tok in re.split(r"[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒŪÚǓÙ]+", py or ''):
        if not tok or re.fullmatch(r'[A-Z]{2,}', tok): continue
        s = seg(tok)
        if not s: return None
        out += s
    return out
POLY = set('和得行相便空樂還要為長覺種分教少好看中都地了著差載重傳數調假只量處正發參角冒乾藏降給宿呢說漂片號應當興背薄似朝吐喝曾盛會大哪那什麼仔奇率省結喂累更露血強轉干几') | {c for c, ps in dic.items() if len(ps) > 1}
# chữ thay thế: chỉ một cách đọc, ưu tiên chữ trong khóa học
single = {}
course = set(D['order'])
for c, ps in dic.items():
    if len(ps) != 1 or c in POLY or not re.fullmatch(r'[一-鿿]', c): continue
    b, t = plain(ps[0]), tone(ps[0])
    if t == 5: continue
    k = (b.replace('v', 'ü'), t)
    score = (0 if c in course else 1, len(c.encode()))
    if k not in single or score < single[k][1]: single[k] = (c, score)
# ưu tiên tay cho vài âm hay gặp
MANUAL = {('he', 2): '河', ('de', 2): '德', ('xing', 2): '型', ('hang', 2): '航', ('xiang', 4): '向', ('pian', 2): '駢', ('kong', 4): '控', ('yue', 4): '月', ('le', 4): '勒', ('hai', 2): '孩', ('huan', 2): '環', ('chang', 2): '常', ('zhang', 3): '掌', ('jue', 2): '絕', ('jiao', 4): '叫', ('jiao', 1): '交', ('zhong', 3): '腫', ('zhong', 4): '眾', ('fen', 1): '芬', ('shao', 3): '燒', ('cha', 4): '岔', ('tu', 4): '兔', ('tu', 3): '土', ('dei', 3): '得', ('dou', 1): '兜', ('di', 4): '弟', ('wei', 4): '位', ('wei', 2): '圍', ('yao', 4): '藥', ('kan', 4): '看', ('hao', 3): '好', ('hao', 4): '浩', ('zhong', 1): '終', ('zai', 4): '在', ('ying', 1): '英', ('dang', 1): '當', ('shuo', 1): '說', ('piao', 4): '票', ('hui', 4): '會', ('da', 4): '大', ('na', 3): '哪', ('na', 4): '那', ('shen', 2): '神', ('me', 5): '麼', ('jia', 4): '架', ('jia', 3): '甲', ('zhi', 3): '紙', ('fa', 1): '發', ('can', 1): '餐', ('mao', 4): '帽', ('gan', 1): '甘', ('gei', 3): '給', ('su', 4): '速', ('ne', 5): '呢', ('pian', 4): '騙', ('hao', 4): '號', ('he', 1): '喝', ('xie', 1): '些', ('lei', 4): '類', ('geng', 4): '更', ('qi', 2): '騎', ('lu', 4): '路'}
def rep_char(c, s):
    b, t = plain(s).replace('v', 'ü'), tone(s)
    m = MANUAL.get((b, t))
    if m and m != c: return m
    if m == c: return c
    x = single.get((b, t))
    return x[0] if x else c
def tts_text(t, py):
    hs = [i for i, ch in enumerate(t) if HAN.match(ch)]
    sy = sylls(py) if py else None
    if not sy or len(sy) != len(hs): return t
    out = list(t)
    for k, i in enumerate(hs):
        c = t[i]; s = sy[k]
        if c in POLY and tone(s) != 5: out[i] = rep_char(c, s)
    return ''.join(out)
# gom văn bản + pinyin
pairs = {}
def add(t, py):
    k = key(t)
    if not k or len(k) > 60: return
    if k not in pairs or (py and not pairs[k][1]): pairs[k] = (t, py)
for L, ws in D['vocab'].items():
    for w in ws: add(w['h'], w['p'])
for L, x in D.get('extra', {}).items():
    for w in x['w']: add(w[0], w[1])
for L, ls in D['dial'].items():
    for l in ls: add(l['zh'], l['py'])
for L, gs in D['grammar'].items():
    for g in gs:
        for e in g['ex']: add(e[0], e[1])
for c in D['order']: add(c, D['chars'][c]['p'])
for r in D.get('rad214', []): add(r['c'], r['py'])
for k, c in D['syl'].items(): add(c, k[:-1] if k[-1] == '5' else None)
aud = json.load(open(f'{S}/build/aud.json'))
jobs = []; changed = []
for k, (t, py) in pairs.items():
    if k not in aud: continue
    nt = tts_text(t, py)
    if nt != t: jobs.append((aud[k], nt)); changed.append(f'{t} -> {nt}')
print('texts with substitutions:', len(jobs))
for x in changed[:40]: print('  ', x)
def gen(it):
    i, t = it
    out = f'{OUT}/{i}.m4a'; a = f'{TMP}/{i}.aiff'
    r = subprocess.run(['say', '-v', 'Meijia', '-o', a, t], capture_output=True)
    if r.returncode: return 1
    r = subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '24000', '-c', '1', a, out], capture_output=True)
    try: os.remove(a)
    except OSError: pass
    return r.returncode != 0
with ThreadPoolExecutor(8) as ex: fails = sum(ex.map(gen, jobs))
print('regenerated', len(jobs), 'fails', fails)
json.dump(changed, open(f'{S}/build/audio_fixes.json', 'w'), ensure_ascii=False, indent=0)
