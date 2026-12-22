import json, re, hashlib, sys
sys.path.insert(0, '/private/tmp/claude-501/s/718763277893/scratchpad/gr')
from parse import sylls, plain, isHan, HERE
D = json.load(open(HERE + 'D.json'))
G = json.load(open(HERE + 'grammar_old.json'))
P = json.load(open(HERE + 'plus.json'))
PYM = json.load(open('/Users/m2/Downloads/Tiếng Trung Thầy Quý web/web/pinyin.json'))

# ---- merge
for L, gs in G.items():
    pl = P.get(L, {'mod': {}, 'new': []})
    for i, g in enumerate(gs):
        m = pl['mod'].get(str(i))
        if not m: continue
        for k in ('u', 'n', 'f', 't', 'k'):
            if m.get(k): g[k] = m[k]
        if m['nt']: g['nt'] = m['nt']
        if m['qa']: g['qa'] = m['qa']
        seen = {e[0] for e in g['ex']}
        for e in m['ex']:
            if e[0] not in seen: g['ex'].append(e); seen.add(e[0])
    for nw in pl['new']:
        g = {'t': nw['t'], 'f': nw.get('f', ''), 'n': nw.get('n', ''), 'k': nw.get('k', ''), 'ex': nw['ex'], 'u': nw.get('u', ''), 'new': 1}
        if nw['nt']: g['nt'] = nw['nt']
        if nw['qa']: g['qa'] = nw['qa']
        gs.append(g)

def dei(t):
    return re.sub(r'(?<![\u3400-\u9fff])得(?![\u3400-\u9fff\[])', '得[děi]', t)
for L, i in (('13', 3), ('22', 4)):
    g = G[L][i]
    for k in ('t', 'f', 'n', 'u'):
        if g.get(k): g[k] = dei(g[k])
    if g.get('nt'): g['nt'] = [dei(x) for x in g['nt']]
G['13'][3]['t'] = '得[děi]: phải'
G['22'][4]['t'] = '不過 (có điều) ／ 得[děi] (phải)'
# ---- word pinyin knowledge: from vocab, extras, and aligned sentences
TONE = {}
for g in 'āáǎà|a ēéěè|e īíǐì|i ōóǒò|o ūúǔù|u ǖǘǚǜ|ü'.split():
    m, b = g.split('|')
    for i, ch in enumerate(m): TONE[ch] = i + 1; TONE[ch.upper()] = i + 1
def tone(s):
    for c in s:
        if c in TONE: return TONE[c]
    return 5
WPY = {}
allw = [w for ws in D['vocab'].values() for w in ws]
for w in allw:
    if w['h'] and w['p'] and all(isHan(c) for c in w['h']): WPY.setdefault(w['h'], w['p'])
for x in D.get('extra', {}).values():
    for row in x['w']:
        h, p = row[0], row[1]
        if all(isHan(c) for c in h): WPY.setdefault(h, p)
DICT = {h for h in WPY if len(h) >= 2}
for w in '一個 兩個 什麼時候 要不要 好不好 有沒有 喜不喜歡 是不是 這個 那個 一杯 一支 一家 很多 不是 不要 不喜歡 哪裡 可以 一點 怎麼樣 為什麼 臺灣人 日本人 美國人 越南菜 牛肉麵 有一點 一定要 的時候 有時候 快要 一樣 不一樣 沒有 這麼 那麼 得多 多了 以後 怎麼 已經 一直 多久 左右 差不多 比較 因為 所以 要是 先生 小姐 老師'.split():
    DICT.add(w)

def segtext(s):
    """split a Han run into tokens by longest match"""
    out = []; i = 0
    while i < len(s):
        L = min(5, len(s) - i)
        while L > 1 and s[i:i+L] not in DICT: L -= 1
        out.append(s[i:i+L]); i += L
    return out

# aligned char syllables from every sentence we have (for polyphone handling)
def align(zh, py):
    sy = sylls(py)
    hz = [c for c in zh if isHan(c)]
    if sy is None or len(sy) != len(hz): return None
    # raw syllables with tone marks: re-split keeping marks
    toks = []
    for tok in re.split(r"[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒŪÚǓÙ]+", py):
        if not tok or re.fullmatch(r'[A-Z]{2,}', tok): continue
        # split tok into pieces with same lengths as plain segmentation
        from parse import seg
        pieces = seg(tok); pos = 0
        for pc in pieces:
            toks.append(tok[pos:pos+len(pc)]); pos += len(pc)
    return list(zip(hz, toks))

# ---- inline Han runs in text fields -> pinyin
from collections import Counter, defaultdict
CHARF = defaultdict(Counter); TOKP = {}
def feed(zh, py):
    al = align(zh, py)
    if not al: return
    k = 0
    for run in re.findall(r'[\u3400-\u9fff]+', zh):
        for t in segtext(run):
            sy = [al[k + j][1] for j in range(len(t))]
            for j, c in enumerate(t): CHARF[c][sy[j].lower()] += 1
            TOKP.setdefault(t, ''.join(sy).lower() if len(t) > 1 else sy[0].lower())
            k += len(t)
for gs in G.values():
    for g in gs:
        for e in g['ex']: feed(e[0], e[1])
        for q in g.get('qa', []):
            feed(q['q'][0], q['q'][1])
            for a in q['a']: feed(a[0], a[1])
for ws in D['dial'].values():
    for l in ws: feed(l['zh'], l['py'])
def cdef(c):
    if c in CHARF:
        r = CHARF[c].most_common(1)[0][0]
        return r
    return PYM.get(c, '')
def sandhi(chars, sys_):
    out = list(sys_)
    for i, c in enumerate(chars):
        nxt = sys_[i + 1] if i + 1 < len(sys_) else None
        if c == '不' and len(sys_[i]) and plain(sys_[i]) == 'bu':
            if 0 < i < len(chars) - 1 and chars[i - 1] == chars[i + 1]: out[i] = 'bu'
            elif nxt and tone(nxt) == 4: out[i] = 'bú'
            else: out[i] = 'bù'
        if c == '一' and plain(sys_[i]) == 'yi':
            prev = chars[i - 1] if i else ''
            if not nxt or (prev and prev in '十第'): out[i] = 'yī'
            elif 0 < i < len(chars) - 1 and chars[i - 1] == chars[i + 1]: out[i] = 'yí' if tone(nxt) == 4 else 'yì'
            elif nxt and (tone(nxt) == 4 or chars[i + 1] == '個'): out[i] = 'yí'
            else: out[i] = 'yì'
    return out
def run_py(run, ctx_pairs=None):
    toks = segtext(run); chars = []; sy = []; bounds = []
    for t in toks:
        if t in WPY and len(t) > 1:
            s2 = sylls(WPY[t]); raw = WPY[t]
            # keep word as unit
            from parse import seg
            pieces = []
            for tok in re.split(r"[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒŪÚǓÙ]+", raw):
                if not tok: continue
                p = seg(tok); pos = 0
                for pc in p or [tok]:
                    pieces.append(tok[pos:pos + len(pc)]); pos += len(pc)
            if len(pieces) == len(t):
                chars += list(t); sy += pieces; bounds.append(len(t)); continue
        if t in TOKP and len(t) > 1:
            from parse import seg
            p = seg(TOKP[t]) or []
            if len(p) == len(t):
                pos = 0; pieces = []
                for pc in p: pieces.append(TOKP[t][pos:pos + len(pc)]); pos += len(pc)
                chars += list(t); sy += pieces; bounds.append(len(t)); continue
        for c in t:
            chars.append(c); sy.append(cdef(c))
        bounds.append(len(t))
    sy = sandhi(chars, sy)
    out = []; k = 0
    for b in bounds:
        out.append(''.join(sy[k:k + b])); k += b
    return ' '.join(out)

GPY = {}
OVR = {'對不起': 'duìbuqǐ', '開文': 'Kāiwén', '王開文': 'Wáng Kāiwén', '我叫王開文': 'wǒ jiào Wáng Kāiwén', '我叫開文': 'wǒ jiào Kāiwén', '我姓王': 'wǒ xìng Wáng', '我貴姓王': 'wǒ guì xìng Wáng', '叫開文': 'jiào Kāiwén', '你好': 'nǐ hǎo', '太好了': 'tài hǎo le', '有一點': 'yǒu yìdiǎn', '好啊': 'hǎo a', '的時候': 'de shíhou', '多了': 'duō le', '得多': 'de duō', '得': 'de', '得 (děi)': 'děi', '得多': 'de duō', '多了': 'duō le', '了': 'le', '的': 'de', '地': 'de', '著': 'zhe', '過': 'guò', '還': 'hái', '還是': 'háishì', '還有': 'hái yǒu', '還沒': 'hái méi', '還不': 'hái bù', '都': 'dōu', '和': 'hé', '一': 'yī', '不': 'bù', '好': 'hǎo', '覺': 'jiào', '睡覺': 'shuìjiào', '長': 'cháng', '行': 'xíng', '把': 'bǎ', '為': 'wèi', '為什麼': 'wèishénme', '要': 'yào', '會': 'huì', '得到': 'dédào'}
def collect_runs(text):
    for run in re.findall(r'[\u3400-\u9fff]+(?!\[)', text or ''):
        if run not in GPY: GPY[run] = OVR.get(run) or run_py(run)

for L, gs in G.items():
    for g in gs:
        for k in ('t', 'f', 'n', 'u'): collect_runs(g.get(k, ''))
        for s in g.get('nt', []): collect_runs(s)
# 得 in L13 note context means děi; "做得很好" etc. handled per run
json.dump(GPY, open(HERE + 'gpy.json', 'w'), ensure_ascii=False, indent=0)

# ---- clip list
need = {}  # audKey -> (text_for_display, synth_text)
FIX = {('和', 'he2'): '河', ('還', 'hai2'): '孩', ('覺', 'jiao4'): '叫', ('都', 'du1'): '督', ('行', 'hang2'): '航',
       ('長', 'zhang3'): '掌', ('好', 'hao4'): '號', ('重', 'chong2'): '蟲', ('得', 'dei3'): '得', ('為', 'wei4'): '位',
       ('了', 'liao3'): '瞭', ('數', 'shu3'): '屬', ('樂', 'yue4'): '月', ('地', 'de5'): '的', ('乾', 'gan1'): '甘', ('便', 'pian2'): '便'}
def plainnum(sy):
    return plain(sy) + str(tone(sy))
def synth(zh, py):
    al = align(zh, py)
    if not al: return zh
    res = []; k = 0
    for c in zh:
        if isHan(c):
            ch, sy = al[k]; k += 1
            res.append(FIX.get((ch, plainnum(sy)), ch))
        else:
            res.append(c)
    return ''.join(res)
key = lambda t: ''.join(c for c in t if '\u3400' <= c <= '\u9fff')
def add(text, synth_text=None):
    k = key(text)
    if not k or k in D['aud'] or k in need: return
    need[k] = synth_text or text
def add_sent(zh, py):
    add(zh, synth(zh, py))
    al = align(zh, py)
    ctx = dict(al) if al else {}
    for run in re.findall(r'[\u3400-\u9fff]+', zh):
        for t in segtext(run):
            add(t)
for L, gs in G.items():
    for g in gs:
        for e in g['ex']: add_sent(e[0], e[1])
        for q in g.get('qa', []):
            add_sent(q['q'][0], q['q'][1])
            for a in q['a']: add_sent(a[0], a[1])
        for k2 in ('f', 'n', 'u', 't'):
            for run in re.findall(r'[\u3400-\u9fff]+', g.get(k2, '')): add(run)
        for s in g.get('nt', []):
            for run in re.findall(r'[\u3400-\u9fff]+', s): add(run)
json.dump(need, open(HERE + 'need.json', 'w'), ensure_ascii=False, indent=0)
json.dump(G, open(HERE + 'grammar_new.json', 'w'), ensure_ascii=False)
print('points', sum(len(v) for v in G.values()), 'gpy', len(GPY), 'clips needed', len(need))
print('subs', sum(1 for k, v in need.items() if key(v) != k))
