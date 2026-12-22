import json, re, glob, sys, unicodedata
HERE = '/private/tmp/claude-501/s/718763277893/scratchpad/gr/'
D = json.load(open(HERE + 'D.json'))
TM = {}
for g in 'āáǎà|a ēéěè|e īíǐì|i ōóǒò|o ūúǔù|u ǖǘǚǜ|ü'.split():
    m, b = g.split('|')
    for i, ch in enumerate(m):
        TM[ch] = b; TM[ch.upper()] = b
plain = lambda s: ''.join(TM.get(c, c.lower()) for c in s)
BASES = set(k[:-1] for k in D['syl'])
BASES |= set('me ne ma de le ba zi men ge a li fu si qi mo ya la yi shi zhe jie mei hou xi qing kan yu dei'.split())
# full standard syllable list as extra safety
INI = ['', 'b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s','y','w']
FIN = 'a o e ai ei ao ou an en ang eng ong i u ü ia ie iao iu ian in iang ing iong ua uo uai ui uan un uang ueng üe üan ün er ue uan'.split()
for i in INI:
    for f in FIN:
        BASES.add(i + f)
isHan = lambda c: '\u3400' <= c <= '\u9fff'

def seg(w):
    p = plain(w)
    if len(p) != len(w): return None
    n = len(p); memo = {}
    def go(i):
        if i == n: return []
        if i in memo: return memo[i]
        for L in range(min(6, n - i), 0, -1):
            if p[i:i+L] in BASES:
                r = go(i + L)
                if r is not None:
                    memo[i] = [p[i:i+L]] + r; return memo[i]
        memo[i] = None; return None
    return go(0)

def sylls(py):
    out = []
    for tok in re.split(r"[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒŪÚǓÙ]+", py):
        if not tok: continue
        if re.fullmatch(r'[A-Z]{2,}', tok): continue
        s = seg(tok)
        if s is None: return None
        out += s
    return out

def check(zh, py, where):
    n = sum(1 for c in zh if isHan(c))
    s = sylls(py)
    if s is None or len(s) != n:
        print('MISMATCH', where, zh, '|', py, '|', n, s and len(s))
        return False
    return True

def trip(s):
    p = [x.strip() for x in s.split('|')]
    return p

def parse_file(fn, out):
    L = None; cur = None
    for ln, raw in enumerate(open(fn, encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.strip(): continue
        where = f'{fn.split("/")[-1]}:{ln}'
        if line.startswith('@L'):
            L = line.split()[1]; out.setdefault(L, {'mod': {}, 'new': []}); continue
        if line.startswith('#+'):
            cur = {'t': line[2:].strip(), 'ex': [], 'qa': [], 'nt': []}; out[L]['new'].append(cur); continue
        if line.startswith('#'):
            idx = int(line[1:].strip()); cur = out[L]['mod'].setdefault(idx, {'ex': [], 'qa': [], 'nt': []}); continue
        m = re.match(r'^(\s*)(\w+):\s?(.*)$', line)
        if not m: print('BAD', where, line); continue
        key, val = m.group(2), m.group(3)
        if key in ('f', 'k', 'n', 'u', 't'):
            cur[key] = val
        elif key == 'nt':
            cur['nt'].append(val)
        elif key == 'ex':
            p = trip(val)
            if len(p) < 3: print('BADEX', where); continue
            check(p[0], p[1], where)
            cur['ex'].append(p[:4] if len(p) >= 4 else p[:3])
        elif key == 'qa':
            p = trip(val); check(p[0], p[1], where)
            cur['qa'].append({'q': p[:3], 'a': []})
        elif key == 'a':
            p = trip(val); check(p[0], p[1], where)
            cur['qa'][-1]['a'].append(p[:3])
        else:
            print('UNKNOWN', where, key)
    return out

if __name__ == '__main__':
    out = {}
    for fn in sorted(glob.glob(HERE + 'c*.txt')):
        parse_file(fn, out)
    json.dump(out, open(HERE + 'plus.json', 'w'), ensure_ascii=False, indent=1)
    nm = sum(len(v['mod']) for v in out.values()); nn = sum(len(v['new']) for v in out.values())
    print('lessons', len(out), 'mod', nm, 'new', nn)
