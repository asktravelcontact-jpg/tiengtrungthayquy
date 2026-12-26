"""Dựng dữ liệu cho mục Từ điển Hán Việt (2026-12-26).
Dùng: python3 build_dict.py <CVDICT.u8> <jieba dict.txt> <hanviet.csv> <thư mục ra, ví dụ ../web/dict>
Nguồn:
  CVDICT (Phong Phan, CC BY-SA 4.0) https://github.com/ph0ngp/CVDICT  - chữ phồn thể, giản thể, pinyin, nghĩa tiếng Việt
  hanviet-pinyin-wordlist (Phong Phan, MIT) https://github.com/ph0ngp/hanviet-pinyin-wordlist  - âm Hán Việt theo pinyin
  jieba dict.txt (MIT) https://github.com/fxsjy/jieba  - tần suất từ, chỉ để xếp từ thông dụng lên trước
Ra: dict.v1.txt (đổi số khi dữ liệu đổi) (mỗi dòng: phồn thể TAB giản thể nếu khác TAB pinyin TAB nghĩa, xếp theo độ thông dụng), hv.json."""
import sys, re, json, csv, os, ast
cv, jb, hvf, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
HAN = re.compile(r'^[\u3400-\u9fff\uf900-\ufaff\U00020000-\U0002ffff，·]+$')
MARK = {'a':'āáǎà','e':'ēéěè','i':'īíǐì','o':'ōóǒò','u':'ūúǔù','ü':'ǖǘǚǜ'}
def syl(s):
    m = re.match(r'^([A-Za-zü:]+)([1-5])$', s)
    if not m: return None
    b, t = m.group(1).replace('u:', 'ü').replace('U:', 'Ü'), int(m.group(2))
    if b.lower() == 'r' and t == 5: b = 'er'
    if t == 5: return b
    low = b.lower()
    i = low.find('a')
    if i < 0: i = low.find('e')
    if i < 0: i = low.find('ou')
    if i < 0:
        for k in range(len(low) - 1, -1, -1):
            if low[k] in 'iuoü': i = k; break
    if i < 0: return b
    ch = MARK[low[i]][t - 1]
    if b[i].isupper(): ch = ch.upper()
    return b[:i] + ch + b[i + 1:]
def word_py(p):
    res, cur = [], ''
    for tok in p.split():
        if tok in (',', '，'): res.append(cur + ','); cur = ''; continue
        if tok in ('·', '•'): res.append(cur); cur = ''; continue
        s = syl(tok)
        if s is None: return None
        if cur and re.match(r'[aoeāáǎàōóǒòēéěèAOEĀÁǍÀŌÓǑÒĒÉĚÈ]', s): cur += "'"
        cur += s
    if cur: res.append(cur)
    return ' '.join(x for x in res if x)
def fix_def(d):     # [xing4] -> [xìng], 克羅埃西亞|克罗埃西亚 -> 克羅埃西亞
    d = re.sub(r'\[([A-Za-z:]+[1-5](?: [A-Za-z:]+[1-5])*)\]', lambda m: '[' + (word_py(m.group(1)) or m.group(1)) + ']', d)
    d = re.sub(r'([\u3400-\u9fff]+)\|[\u3400-\u9fff]+', r'\1', d)
    return d
freq = {}
for ln in open(jb, encoding='utf-8'):
    a = ln.split()
    if len(a) >= 2 and a[1].isdigit(): freq[a[0]] = max(freq.get(a[0], 0), int(a[1]))
rows, skip = [], 0
for ln in open(cv, encoding='utf-8'):
    if ln.startswith('#'): continue
    m = re.match(r'^(\S+) (\S+) \[([^\]]*)\] /(.*)/\s*$', ln)
    if not m: skip += 1; continue
    tr, si, p, d = m.groups()
    if not HAN.match(tr): skip += 1; continue
    py = word_py(p)
    if not py: skip += 1; continue
    defs = [fix_def(x) for x in d.split('/') if x.strip()]
    rows.append((tr, si if si != tr else '', py, '/'.join(defs).replace('\t', ' ')))
VAR = re.compile(r'^(biến thể|dạng (cổ|cũ|khác)|cách viết (cổ|cũ|khác))')
def key(r):
    f = freq.get(r[1] or r[0], 0)
    if all(VAR.match(x) for x in r[3].split('/')): f = f / 10000   # mục chỉ ghi "biến thể của ..." xuống cuối
    return (-f, r[2][:1].isupper(), len(r[0]), r[0])
rows.sort(key=key)
with open(os.path.join(out, 'dict.v1.txt'), 'w', encoding='utf-8') as f:
    for r in rows: f.write('\t'.join(r) + '\n')
hv = {}
for r in csv.DictReader(open(hvf, encoding='utf-8')):
    c, p = r['char'], r['pinyin']
    reads = ast.literal_eval(r['hanviet'])
    hv.setdefault(c, {})[p] = reads
# gọn: "行": "hang2:hàng,hạng|xing2:hành,hạnh", "*:điện" cho chữ chỉ một âm
hvc = {c: '|'.join(f'{p}:{",".join(v)}' for p, v in d.items()) for c, d in hv.items()}
json.dump(hvc, open(os.path.join(out, 'hv.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('entries', len(rows), 'skipped', skip, 'hv chars', len(hvc))
