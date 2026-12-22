"""Bổ sung ngữ pháp (2026-12-20): ghi D.grammar mới + D.gpy + D.gtok + clip âm thanh, thay grammarBody, thêm CSS.
Chạy lại được nhiều lần (idempotent). Nguồn nội dung: grammar_src/c01-c06.txt -> parse.py/build.py (scratchpad) -> grammar_new.json.
"""
import json, re, shutil, os, sys, glob
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'web')
SRC = sys.argv[1]  # folder with grammar_new.json, gpy.json, aud_new.json, need.json, audio/
idx = os.path.join(WEB, 'index.html')
s = open(idx, encoding='utf-8').read()

# ---------- data
TAG = '<script id="dd-data" type="application/json">'
i = s.index(TAG) + len(TAG); j = s.index('</script>', i)
D = json.loads(s[i:j])
G = json.load(open(os.path.join(SRC, 'grammar_new.json')))
GPY = json.load(open(os.path.join(SRC, 'gpy.json')))
AUD = json.load(open(os.path.join(SRC, 'aud_new.json')))
D['grammar'] = G
D['gpy'] = GPY
# token list used by the Python segmenter (multi-char tokens only)
HAN = re.compile(r'[\u3400-\u9fff]+')
need = json.load(open(os.path.join(SRC, 'need.json')))
toks = set()
sys.path.insert(0, SRC)
from build import segtext  # noqa: E402  (same segmentation as the clips)
def feed(t):
    for run in HAN.findall(t):
        for tk in segtext(run):
            if len(tk) > 1: toks.add(tk)
for gs in G.values():
    for g in gs:
        for e in g['ex']: feed(e[0])
        for q in g.get('qa', []):
            feed(q['q'][0]); [feed(a[0]) for a in q['a']]
D['gtok'] = sorted(toks)
for k, v in AUD.items(): D['aud'].setdefault(k, v)
data = json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
s = s[:i] + data + s[j:]

# ---------- audio files
os.makedirs(os.path.join(WEB, 'audio'), exist_ok=True)
n = 0
for f in glob.glob(os.path.join(SRC, 'audio', '*.m4a')):
    dst = os.path.join(WEB, 'audio', os.path.basename(f))
    if not os.path.exists(dst): shutil.copy2(f, dst); n += 1

# ---------- JS: grammarBody
JS = r'''function grammarBody(){
  const gs = D.grammar[S.lesson];
  const nNew = gs.filter(g => g.new).length;
  return `<p class="lead" style="margin-bottom:10px">${gs.length} điểm ngữ pháp${nNew ? ` (${nNew} điểm bổ sung từ bài giảng)` : ''}. Mỗi điểm có công thức, giải thích, khi nào dùng, lưu ý, ví dụ khẳng định / phủ định / câu hỏi và gợi ý trả lời. Bấm vào bất kỳ chữ Hán nào để nghe, bấm nút ▶ để nghe cả câu.</p>` + dispToggles() +
  `<div class="stack gram ${S.py ? '' : 'hide-py'} ${S.vi ? '' : 'hide-vi'} ${S.ab ? '' : 'hide-ab'}">${gs.map((g, gi) => gCard(g, gi)).join('')}</div>`;
}
const GTOK = new Set(D.gtok || []);
function gToks(run){
  const out = []; let i = 0; const a = [...run];
  while (i < a.length) { let L = Math.min(5, a.length - i); while (L > 1 && !GTOK.has(a.slice(i, i + L).join(''))) L--; out.push(a.slice(i, i + L).join('')); i += L; }
  return out;
}
/* câu ví dụ: từng từ bấm để nghe, tô màu thanh */
function gSent(zh, py){
  const tones = tonesFor(zh, py); let k = 0;
  return `<span class="zh gsent">` + (zh.match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g) || []).map(p => {
    if (!isHan(p[0])) return esc(p);
    return gToks(p).map(t => `<span class="gw2" data-act="say" data-text="${esc(t)}">${[...t].map(ch => { const c = tones ? 't' + tones[k] : ''; k++; return `<span class="${c}">${ch}</span>`; }).join('')}</span>`).join('');
  }).join('') + `</span>`;
}
/* chữ Hán trong lời giải thích: bấm để nghe, kèm pinyin nhỏ */
function gzt(text){
  return esc(text).replace(/([\u3400-\u9fff]+)(?:\[([^\]]+)\])?/g, (m, h, p) => { const py = p || (D.gpy && D.gpy[h]) || ''; return `<span class="gw" data-act="say" data-text="${h}"><span class="zh">${h}</span>${py ? `<small class="gwpy py">${esc(py)}</small>` : ''}</span>`; });
}
function gFormula(f){
  return `<div class="formula">${f.split(/\s*([+／＋]|\/)\s*/).filter(Boolean).map(p => p === '+' || p === '＋' ? '<i>+</i>' : (p === '／' || p === '/') ? '<i>hoặc</i>' : `<span class="${/[\u3400-\u9fff]/.test(p) && !/[a-zA-ZÀ-ỹ]/.test(p.replace(/\[[^\]]*\]/g, '')) ? 'k' : ''}">${gzt(p)}</span>`).join('')}</div>`;
}
function gEx(e){
  const [zh, py, vi] = e;
  return `<div class="ex">${playBtn(zh)}<div><div class="zhs">${gSent(zh, py)}</div><div class="py">${pyHTML(py)}</div><div class="small ab">${abHTML(py)}</div><div class="vi">${esc(vi)}</div></div></div>`;
}
function gCard(g, gi){
  const grp = {k: [], p: [], h: []};
  g.ex.forEach(e => (grp[e[3] === 'p' ? 'p' : e[3] === 'h' ? 'h' : 'k']).push(e));
  const sec = (title, cls, html) => html ? `<div class="gsec ${cls}"><div class="gsh">${title}</div>${html}</div>` : '';
  return `<section class="card gcard"><div class="row" style="justify-content:space-between;align-items:flex-start"><div class="row" style="gap:8px"><span class="chip acc">Mẫu ${gi + 1}</span>${g.new ? '<span class="chip gnew">Bổ sung</span>' : ''}<h3>${gzt(g.t)}</h3></div><button class="btn sm" data-act="gPrac" data-g="${gi}">Luyện mẫu này</button></div>
    ${g.f ? gFormula(g.f) : ''}
    ${sec('Giải thích', 'gexp', g.n ? `<p>${gzt(g.n)}</p>` : '')}
    ${sec('Khi nào dùng', 'guse', g.u ? `<p>${gzt(g.u)}</p>` : '')}
    ${sec('Lưu ý', 'gnote', g.nt && g.nt.length ? `<ul>${g.nt.map(x => `<li>${gzt(x)}</li>`).join('')}</ul>` : '')}
    ${sec('Ví dụ', 'gk', grp.k.map(gEx).join(''))}
    ${sec('Câu phủ định', 'gp', grp.p.map(gEx).join(''))}
    ${sec('Câu hỏi', 'gh', grp.h.map(gEx).join(''))}
    ${sec('Hỏi - đáp gợi ý', 'gqa', (g.qa || []).map(q => `<div class="qa"><div class="qrow"><span class="qlab">Hỏi</span>${gEx(q.q)}</div>${q.a.map(a => `<div class="arow"><span class="qlab a">Đáp</span>${gEx(a)}</div>`).join('')}</div>`).join(''))}
    <div id="gp${gi}"></div></section>`;
}
document.addEventListener('click', e => { const w = e.target.closest && e.target.closest('.gw, .gw2'); if (w) { w.classList.add('zhflash'); setTimeout(() => w.classList.remove('zhflash'), 600); } }, true);
'''
a = s.index('function grammarBody(){')
b = s.index('/* ================= DIALOGUE ================= */', a)
assert b > a
s = s[:a] + JS + '\n' + s[b:]

# ---------- CSS
CSS_START, CSS_END = '/* gram-v2 start */', '/* gram-v2 end */'
CSS = CSS_START + r'''
.gcard h3 .gwpy{font-weight:500}
.gram .gsec{margin-top:10px}
.gram .gsh{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--accent);margin:2px 0 4px}
.gram .gsec p{margin:0 0 4px;line-height:1.6}
.gram .gsec ul{margin:0;padding-left:20px;line-height:1.6}
.gram .guse{background:var(--accent-soft);border-radius:10px;padding:8px 12px}
.gram .gnote{border-left:3px solid #F59E0B;padding:2px 0 2px 10px}
.gram .gnote .gsh{color:#B45309}
.gram .gp .gsh{color:var(--seal)}
.gram .gh .gsh,.gram .gqa .gsh{color:#047857}
.gram .gw{cursor:pointer;border-bottom:1px dotted var(--accent);border-radius:4px;padding:0 1px;white-space:nowrap}
.gram .gw .zh{font-size:1.08em}
.gram .gwpy{font-size:11.5px;color:var(--muted);margin-left:3px;font-style:normal;font-weight:400}
.gram .gw2{cursor:pointer;border-radius:5px;padding:0 1px}
.gram .gw2:hover{background:var(--accent-soft)}
.gram .formula span .gw{border-bottom:0}
.gram .qa{border:1px solid var(--line);border-radius:12px;padding:4px 10px;margin:6px 0;background:var(--surface)}
.gram .qa .ex{border-top:0;padding:4px 0}
.gram .qrow,.gram .arow{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:start}
.gram .arow{border-top:1px dashed var(--line);padding-left:14px}
.gram .qlab{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;margin-top:12px;background:var(--accent-soft);color:var(--accent)}
.gram .qlab.a{background:#D1FAE5;color:#047857}
.chip.gnew{background:#FEF3C7;color:#92400E}
@media (max-width:600px){.gram .arow{padding-left:4px}.gram .gwpy{font-size:11px}.gram .qlab{padding:2px 6px}}
''' + CSS_END
if CSS_START in s:
    s = re.sub(re.escape(CSS_START) + r'.*?' + re.escape(CSS_END), lambda m: CSS, s, flags=re.S)
else:
    k = s.index('</style>'); s = s[:k] + CSS + '\n' + s[k:]

open(idx, 'w', encoding='utf-8').write(s)
# bump service worker version
sw = os.path.join(WEB, 'sw.js'); t = open(sw).read()
t = re.sub(r"(const V\s*=\s*['\"])([^'\"]+)(['\"])", lambda m: m.group(1) + 'dd-a1-' + str(int(__import__('time').time())) + m.group(3), t, 1)
open(sw, 'w').write(t)
print('ok: points', sum(len(v) for v in G.values()), 'tokens', len(toks), 'new audio files', n)
