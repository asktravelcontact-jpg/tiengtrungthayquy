"""Thêm mục Shadowing (2026-12-22). Idempotent.
Dùng: python3 shadow_patch.py   (đọc src/tone.js, src/shadow.js, src/shadow.css -> web/index.html)
Sau đó chạy lại menu_patch.py web/index.html để menu có mục Shadowing."""
import os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
idx = os.path.join(ROOT, 'web', 'index.html')
s = open(idx, encoding='utf-8').read()
rd = lambda p: open(os.path.join(ROOT, 'src', p), encoding='utf-8').read()

def put(s, begin, end, content, anchor, before=True):
    pat = re.compile(re.escape(begin) + r'.*?' + re.escape(end), re.S)
    block = begin + content + end
    if pat.search(s):
        return pat.sub(lambda m: block, s, count=1)
    assert s.count(anchor) >= 1, anchor
    i = s.index(anchor)
    return s[:i] + block + s[i:] if before else s[:i + len(anchor)] + block + s[i + len(anchor):]

s = put(s, '<style id="sh-css">', '</style>\n', rd('shadow.css'), '</head>')
s = put(s, '<script id="tone-js">', '</script>\n', rd('tone.js'), '<script src="https://cdn.jsdelivr.net/npm/hanzi-writer')
SHJ = rd('shadow.js') + "\nTAB_ICON['shadowing'] = '<path d=\"M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h0\"/>';\n"
s = put(s, '/* SH-BEGIN */\n', '/* SH-END */\n', SHJ, 'function render(){')

def rep(s, old, new, done_mark):
    if done_mark in s: return s
    assert old in s, old
    return s.replace(old, new, 1)
s = rep(s, "['bai-hoc','Bài học'],", "['bai-hoc','Bài học'], ['shadowing','Shadowing'],", "['shadowing','Shadowing']")
s = rep(s, "const LESSON_TABS = new Set(['bai-hoc','luyen-tap']);", "const LESSON_TABS = new Set(['bai-hoc','luyen-tap','shadowing']);", "'luyen-tap','shadowing'])")
s = rep(s, "'dich':vTranslate})[t](app);", "'dich':vTranslate, 'shadowing':vShadow})[t](app);", "'shadowing':vShadow}")
s = rep(s, "['bk','7. Bài khóa'],['ln','8. Luyện nói'],['kt','9. Kiểm tra bài']", "['bk','7. Bài khóa'],['sh','8. Shadowing'],['ln','9. Luyện nói'],['kt','10. Kiểm tra bài']", "['sh','8. Shadowing']")
s = rep(s, "  else if (sub === 'ln') body = speakLessonBody();", "  else if (sub === 'sh') body = shadowBody();\n  else if (sub === 'ln') body = speakLessonBody();", "sub === 'sh') body = shadowBody()")
open(idx, 'w', encoding='utf-8').write(s)
print('ok', len(s))
