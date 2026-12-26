"""Thêm mục Từ điển Hán Việt (2026-12-26). Idempotent.
Dùng: python3 dict_patch.py   (đọc src/dict.js, src/dict.css -> web/index.html)
Dữ liệu web/dict/ dựng bằng dict_src/build_dict.py. Sau đó chạy: python3 menu_patch.py web/index.html"""
import os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
idx = os.path.join(ROOT, 'web', 'index.html')
s = open(idx, encoding='utf-8').read()
rd = lambda p: open(os.path.join(ROOT, 'src', p), encoding='utf-8').read()
def put(s, begin, end, content, anchor):
    pat = re.compile(re.escape(begin) + r'.*?' + re.escape(end), re.S)
    block = begin + content + end
    if pat.search(s): return pat.sub(lambda m: block, s, count=1)
    i = s.index(anchor); return s[:i] + block + s[i:]
def rep(s, old, new, done):
    if done in s: return s
    assert old in s, old
    return s.replace(old, new, 1)
s = put(s, '<style id="dt-css">', '</style>\n', rd('dict.css'), '</head>')
s = put(s, '/* DT-BEGIN */\n', '/* DT-END */\n', rd('dict.js'), 'function render(){')
s = rep(s, "['dich','Dịch Trung - Việt']]", "['dich','Dịch Trung - Việt'], ['tu-dien','Từ điển Hán Việt']]", "['tu-dien','Từ điển Hán Việt']")
s = rep(s, "'dich':vTranslate, 'shadowing':vShadow}", "'dich':vTranslate, 'shadowing':vShadow, 'tu-dien':vDict}", "'tu-dien':vDict}")
open(idx, 'w', encoding='utf-8').write(s)
print('ok', len(s))
